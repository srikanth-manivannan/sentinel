#!/usr/bin/env node

import * as fs from "fs";
import * as path from "path";
import * as child_process from "child_process";
import { SecretDetector } from "./index.js";

const detector = new SecretDetector();

interface CLIOptions {
  command: string;
  args: string[];
}

function parseArgs(): CLIOptions {
  const args = process.argv.slice(2);
  const command = args[0] || "help";
  return { command, args: args.slice(1) };
}

function getGitStagedFiles(): string[] {
  try {
    const output = child_process.execSync("git diff --cached --name-only", { encoding: "utf-8" });
    return output.trim().split("\n").filter(f => f.length > 0);
  } catch (error) {
    console.error("Failed to get git staged files");
    return [];
  }
}

function getGitDiff(): string {
  try {
    return child_process.execSync("git diff --cached", { encoding: "utf-8" });
  } catch (error) {
    console.error("Failed to get git diff");
    return "";
  }
}

function excludePatterns(filePath: string, patterns: string[] = ["node_modules", ".git", "dist", "build"]): boolean {
  return patterns.some(pattern => filePath.includes(pattern));
}

async function scanDirectory(dirPath: string): Promise<Map<string, number>> {
  const results = new Map<string, number>();
  const walkDir = (dir: string) => {
    try {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          if (!excludePatterns(fullPath)) {
            walkDir(fullPath);
          }
        } else if (stat.isFile()) {
          if (!excludePatterns(fullPath)) {
            const findings = detector.scanFile(fullPath);
            if (findings.length > 0) {
              results.set(fullPath, findings.length);
            }
          }
        }
      }
    } catch (error) {
      console.error(`Error scanning directory ${dir}:`, error);
    }
  };
  walkDir(dirPath);
  return results;
}

async function commandScan(args: string[]): Promise<number> {
  const targetPath = args[0] || ".";
  console.log(`\n🔍 Scanning ${targetPath} for secrets...\n`);

  const results = await scanDirectory(targetPath);

  if (results.size === 0) {
    console.log("✅ No secrets detected");
    return 0;
  }

  console.log(`⚠️  Found secrets in ${results.size} file(s):\n`);

  let totalFindings = 0;
  Array.from(results.entries())
    .sort((a, b) => b[1] - a[1])
    .forEach(([file, count]) => {
      console.log(`  📄 ${file}: ${count} secret(s)`);
      totalFindings += count;
    });

  console.log(`\n❌ Total: ${totalFindings} potential secret(s) detected\n`);
  return 1;
}

async function commandCommitHook(args: string[]): Promise<number> {
  const force = args.includes("--force");
  const stagedFiles = getGitStagedFiles();

  if (stagedFiles.length === 0) {
    return 0;
  }

  console.log("🔍 Scanning staged files for secrets...");

  const diff = getGitDiff();
  const findings = detector.scan(diff);

  if (findings.length === 0) {
    console.log("✅ No secrets detected in staged changes");
    return 0;
  }

  const highSeverity = findings.filter(f => f.severity === "high");

  console.log(`\n⚠️  Found ${findings.length} potential secret(s):\n`);
  findings.forEach(finding => {
    const icon = finding.severity === "high" ? "❌" : "⚠️ ";
    console.log(`  ${icon} ${finding.type} [${finding.severity}] - ${finding.category}`);
  });

  if (highSeverity.length > 0) {
    console.log(`\n🛑 ${highSeverity.length} HIGH SEVERITY secret(s) detected!\n`);
    console.log("To bypass this check, use: git commit --no-verify\n");

    if (!force) {
      process.exit(1);
    }
  }

  return 0;
}

async function commandInit(args: string[]): Promise<number> {
  const hookPath = path.join(".git", "hooks", "pre-commit");

  try {
    // Create hooks directory if it doesn't exist
    const hooksDir = path.join(".git", "hooks");
    if (!fs.existsSync(hooksDir)) {
      fs.mkdirSync(hooksDir, { recursive: true });
    }

    const hookContent = `#!/bin/sh
# Sentinel security pre-commit hook
sentinel commit-hook
`;

    fs.writeFileSync(hookPath, hookContent);
    fs.chmodSync(hookPath, "755");

    console.log("✅ Sentinel pre-commit hook installed at .git/hooks/pre-commit");
    console.log("\nTo skip this hook, use: git commit --no-verify");
    return 0;
  } catch (error) {
    console.error("❌ Failed to install hook:", error);
    return 1;
  }
}

async function commandHelp(): Promise<number> {
  console.log(`
🔐 Sentinel CLI - Security Vulnerability Prevention

Usage: sentinel <command> [options]

Commands:
  scan [path]              Scan directory or file for secrets (default: current dir)
  commit-hook              Check staged git changes for secrets (for pre-commit hook)
  init                     Install Sentinel as a git pre-commit hook
  help                     Show this help message

Examples:
  sentinel scan .                 # Scan current directory
  sentinel scan ./src             # Scan specific directory
  sentinel commit-hook            # Check staged changes (for git hook)
  sentinel init                   # Install as git hook

Environment:
  SENTINEL_FORCE           Bypass secret detection with --force flag

More info: https://github.com/srikanth-manivannan/sentinel
`);
  return 0;
}

async function main(): Promise<void> {
  const { command, args } = parseArgs();

  let exitCode = 0;

  switch (command) {
    case "scan":
      exitCode = await commandScan(args);
      break;
    case "commit-hook":
      exitCode = await commandCommitHook(args);
      break;
    case "init":
      exitCode = await commandInit(args);
      break;
    case "help":
    case "--help":
    case "-h":
      exitCode = await commandHelp();
      break;
    default:
      console.error(`Unknown command: ${command}\n`);
      exitCode = await commandHelp();
      break;
  }

  process.exit(exitCode);
}

main().catch(error => {
  console.error("Fatal error:", error);
  process.exit(1);
});
