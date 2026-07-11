import * as fs from "fs";
import * as path from "path";

export interface AuditEntry {
  type: string;
  severity: string;
  category: string;
  file: string;
  line?: number;
  timestamp: string;
}

export class AuditLogger {
  private logFile: string;

  constructor(storagePath: string) {
    this.logFile = path.join(storagePath, "sentinel-audit.log");
    this.ensureLogFile();
  }

  private ensureLogFile(): void {
    try {
      const dir = path.dirname(this.logFile);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      if (!fs.existsSync(this.logFile)) {
        fs.writeFileSync(this.logFile, "");
      }
    } catch (error) {
      console.error("Failed to ensure audit log file:", error);
    }
  }

  log(entry: AuditEntry): void {
    const line = JSON.stringify(entry) + "\n";
    try {
      fs.appendFileSync(this.logFile, line);
    } catch (error) {
      console.error("Failed to write audit log:", error);
    }
  }

  getEntries(): AuditEntry[] {
    try {
      if (!fs.existsSync(this.logFile)) {
        return [];
      }
      const content = fs.readFileSync(this.logFile, "utf-8");
      return content
        .split("\n")
        .filter(line => line.trim())
        .map(line => {
          try {
            return JSON.parse(line);
          } catch {
            return null;
          }
        })
        .filter((entry): entry is AuditEntry => entry !== null);
    } catch (error) {
      console.error("Failed to read audit log:", error);
      return [];
    }
  }

  clear(): void {
    try {
      fs.writeFileSync(this.logFile, "");
    } catch (error) {
      console.error("Failed to clear audit log:", error);
    }
  }

  getEntriesBySeverity(severity: string): AuditEntry[] {
    return this.getEntries().filter(e => e.severity === severity);
  }

  getEntriesByCategory(category: string): AuditEntry[] {
    return this.getEntries().filter(e => e.category === category);
  }

  getSummary(): { total: number; byCategory: Record<string, number>; bySeverity: Record<string, number> } {
    const entries = this.getEntries();
    const byCategory: Record<string, number> = {};
    const bySeverity: Record<string, number> = {};

    entries.forEach(entry => {
      byCategory[entry.category] = (byCategory[entry.category] || 0) + 1;
      bySeverity[entry.severity] = (bySeverity[entry.severity] || 0) + 1;
    });

    return {
      total: entries.length,
      byCategory,
      bySeverity
    };
  }
}
