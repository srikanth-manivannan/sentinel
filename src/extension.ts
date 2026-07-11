import * as vscode from "vscode";
import { SecretDetector } from "./detector";
import { AuditLogger } from "./auditLogger";

let detector: SecretDetector;
let auditLogger: AuditLogger;
const diagnosticCollection = vscode.languages.createDiagnosticCollection("sentinel");

export function activate(context: vscode.ExtensionContext) {
  detector = new SecretDetector();
  auditLogger = new AuditLogger(context.globalStorageUri.fsPath);

  console.log("🔐 Sentinel extension activated");

  // Register commands
  const scanCommand = vscode.commands.registerCommand("sentinel.scanWorkspace", scanWorkspace);
  const scanFileCommand = vscode.commands.registerCommand("sentinel.scanCurrentFile", scanCurrentFile);
  const showSettingsCommand = vscode.commands.registerCommand("sentinel.showSettings", showSettings);
  const viewAuditCommand = vscode.commands.registerCommand("sentinel.viewAuditLog", viewAuditLog);
  const clearAuditCommand = vscode.commands.registerCommand("sentinel.clearAuditLog", clearAuditLog);

  context.subscriptions.push(
    scanCommand,
    scanFileCommand,
    showSettingsCommand,
    viewAuditCommand,
    clearAuditCommand,
    diagnosticCollection
  );

  // Event listeners for real-time scanning
  const changeListener = vscode.workspace.onDidChangeTextDocument(onDocumentChange);
  const openListener = vscode.workspace.onDidOpenTextDocument(onDocumentOpen);
  const closeListener = vscode.workspace.onDidCloseTextDocument(onDocumentClose);

  context.subscriptions.push(changeListener, openListener, closeListener);

  // Initial scan of open documents
  vscode.workspace.textDocuments.forEach(doc => scanDocument(doc));

  // Show activation message
  vscode.window.showInformationMessage("🔐 Sentinel: Security monitoring active");
}

async function onDocumentChange(event: vscode.TextDocumentChangeEvent) {
  if (shouldScanFile(event.document)) {
    scanDocument(event.document);
  }
}

async function onDocumentOpen(document: vscode.TextDocument) {
  if (shouldScanFile(document)) {
    scanDocument(document);
  }
}

async function onDocumentClose(document: vscode.TextDocument) {
  diagnosticCollection.delete(document.uri);
}

function shouldScanFile(document: vscode.TextDocument): boolean {
  const excludePatterns = [
    "node_modules",
    ".git",
    "dist",
    "build",
    ".vscode-test",
    "coverage"
  ];

  const filePath = document.uri.fsPath.toLowerCase();
  return !excludePatterns.some(pattern => filePath.includes(pattern));
}

async function scanDocument(document: vscode.TextDocument) {
  if (!shouldScanFile(document)) {
    diagnosticCollection.delete(document.uri);
    return;
  }

  const config = vscode.workspace.getConfiguration("sentinel");
  const enableAudit = config.get<boolean>("enableAuditLog", true);
  // const mode = config.get<string>("mode", "warn");

  const text = document.getText();
  const findings = detector.scan(text);

  const diagnostics: vscode.Diagnostic[] = [];

  findings.forEach(finding => {
    const startPos = document.positionAt(finding.start);
    const endPos = document.positionAt(finding.end);
    const range = new vscode.Range(startPos, endPos);

    const severity = finding.severity === "high"
      ? vscode.DiagnosticSeverity.Error
      : finding.severity === "medium"
        ? vscode.DiagnosticSeverity.Warning
        : vscode.DiagnosticSeverity.Information;

    const diagnostic = new vscode.Diagnostic(
      range,
      `🔐 ${finding.type} - ${finding.category}`,
      severity
    );

    diagnostic.code = "sentinel-secret";
    diagnostic.source = "Sentinel";

    // Add hover information
    const hoverMessage = new vscode.MarkdownString();
    hoverMessage.appendMarkdown(`**${finding.type}**\n\n`);
    hoverMessage.appendMarkdown(`${finding.message}\n\n`);
    hoverMessage.appendMarkdown(`**Severity:** ${finding.severity}\n\n`);
    hoverMessage.appendMarkdown(`**Category:** ${finding.category}`);

    diagnostic.relatedInformation = [
      new vscode.DiagnosticRelatedInformation(
        new vscode.Location(document.uri, range),
        "Do not commit this to version control"
      )
    ];

    diagnostics.push(diagnostic);

    // Log to audit
    if (enableAudit) {
      auditLogger.log({
        type: finding.type,
        severity: finding.severity,
        category: finding.category,
        file: document.fileName,
        line: startPos.line + 1,
        timestamp: new Date().toISOString()
      });
    }
  });

  diagnosticCollection.set(document.uri, diagnostics);

  // Show notification for high severity findings
  if (findings.some(f => f.severity === "high")) {
    const count = findings.filter(f => f.severity === "high").length;
    vscode.window.showWarningMessage(
      `⚠️ Sentinel detected ${count} high-severity secret(s) in ${document.fileName}`
    );
  }
}

async function scanCurrentFile() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showErrorMessage("No file is open");
    return;
  }

  const findings = detector.scan(editor.document.getText());

  if (findings.length === 0) {
    vscode.window.showInformationMessage("✓ No secrets detected in current file");
    return;
  }

  const message = `Found ${findings.length} potential secret(s):\n${
    findings.map(f => `- ${f.type} (${f.severity})`).join("\n")
  }`;

  vscode.window.showWarningMessage(message);
}

async function scanWorkspace() {
  const config = vscode.workspace.getConfiguration("sentinel");
  const enableAudit = config.get<boolean>("enableAuditLog", true);

  const files = await vscode.workspace.findFiles(
    "**/*",
    "**/node_modules/**,.git/**,dist/**,build/**"
  );

  let totalFindings = 0;
  const findingsByFile: Map<string, number> = new Map();

  vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: "Scanning workspace for secrets...",
      cancellable: false
    },
    async (progress) => {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const document = await vscode.workspace.openTextDocument(file);

        if (shouldScanFile(document)) {
          const findings = detector.scan(document.getText());
          totalFindings += findings.length;

          if (findings.length > 0) {
            findingsByFile.set(document.fileName, findings.length);

            if (enableAudit) {
              findings.forEach(finding => {
                auditLogger.log({
                  type: finding.type,
                  severity: finding.severity,
                  category: finding.category,
                  file: document.fileName,
                  timestamp: new Date().toISOString()
                });
              });
            }
          }
        }

        progress.report({
          increment: (1 / files.length) * 100,
          message: `Scanned ${i + 1}/${files.length} files`
        });
      }
    }
  );

  if (totalFindings === 0) {
    vscode.window.showInformationMessage(
      `✓ Workspace scan complete: No secrets detected in ${files.length} files`
    );
    return;
  }

  const fileList = Array.from(findingsByFile.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([file, count]) => `${file}: ${count}`)
    .join("\n");

  vscode.window.showWarningMessage(
    `Scan complete: ${totalFindings} secret(s) found in ${findingsByFile.size} file(s)\n\nTop files:\n${fileList}`
  );
}

async function showSettings() {
  vscode.commands.executeCommand("workbench.action.openSettings", "sentinel");
}

async function viewAuditLog() {
  const entries = auditLogger.getEntries();

  if (entries.length === 0) {
    vscode.window.showInformationMessage("No audit log entries");
    return;
  }

  const logContent = entries
    .map(e => `[${e.timestamp}] ${e.type} (${e.severity}) - ${e.file}`)
    .join("\n");

  const document = await vscode.workspace.openTextDocument({
    language: "text",
    content: `# Sentinel Audit Log\n\n${logContent}`
  });

  vscode.window.showTextDocument(document);
}

async function clearAuditLog() {
  const answer = await vscode.window.showWarningMessage(
    "Clear all audit log entries?",
    "Yes",
    "No"
  );

  if (answer === "Yes") {
    auditLogger.clear();
    vscode.window.showInformationMessage("Audit log cleared");
  }
}

export function deactivate() {
  diagnosticCollection.dispose();
}
