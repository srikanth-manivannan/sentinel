import * as fs from "fs";
import * as path from "path";

export interface SecretFinding {
  type: string;
  message: string;
  start: number;
  end: number;
  severity: "high" | "medium" | "low";
  category: string;
}

export interface DetectionPattern {
  name: string;
  regex: RegExp;
  severity: "high" | "medium" | "low";
  category: string;
}

export class SecretDetector {
  private patterns: DetectionPattern[] = [];

  constructor() {
    this.initializePatterns();
  }

  private initializePatterns(): void {
    // AWS Credentials
    this.patterns.push(
      { name: "AWS Access Key", regex: /AKIA[0-9A-Z]{16}/, severity: "high", category: "AWS" },
      { name: "AWS Secret Key", regex: /aws_secret_access_key\s*=\s*(?:['\"])([A-Za-z0-9/+=]{40})['\"]?/, severity: "high", category: "AWS" },
      { name: "AWS Session Token", regex: /aws_session_token\s*=\s*(?:['\"])([A-Za-z0-9/+=]+)['\"]?/, severity: "high", category: "AWS" }
    );

    // Stripe
    this.patterns.push(
      { name: "Stripe Live API Key", regex: /sk_live_[0-9a-zA-Z]{24,}/, severity: "high", category: "Stripe" },
      { name: "Stripe Publishable Key", regex: /pk_live_[0-9a-zA-Z]{24,}/, severity: "high", category: "Stripe" },
      { name: "Stripe Test Key", regex: /sk_test_[0-9a-zA-Z]{24,}/, severity: "high", category: "Stripe" }
    );

    // GitHub Tokens
    this.patterns.push(
      { name: "GitHub Personal Access Token", regex: /ghp_[0-9a-zA-Z]{36,255}/, severity: "high", category: "GitHub" },
      { name: "GitHub OAuth Token", regex: /gho_[0-9a-zA-Z]{36,255}/, severity: "high", category: "GitHub" },
      { name: "GitHub App Installation Token", regex: /ghu_[0-9a-zA-Z]{36,255}/, severity: "high", category: "GitHub" }
    );

    // JWT & Bearer Tokens
    this.patterns.push(
      { name: "JWT Token", regex: /eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[\w\-]*/, severity: "high", category: "Authentication" },
      { name: "Bearer Token", regex: /bearer[\s]+[A-Za-z0-9._\-]+/i, severity: "high", category: "Authentication" }
    );

    // Database Connection Strings
    this.patterns.push(
      { name: "MongoDB Connection String", regex: /mongodb(\+srv)?:\/\/[^\s'"]+/, severity: "high", category: "Database" },
      { name: "PostgreSQL Connection", regex: /postgres(?:ql)?:\/\/[^\s'"]+/, severity: "high", category: "Database" },
      { name: "MySQL Connection", regex: /mysql:\/\/[^\s'"]+/, severity: "high", category: "Database" },
      { name: "SQL Server Connection", regex: /Server=.*?;.*?Password=/, severity: "high", category: "Database" }
    );

    // Private Keys
    this.patterns.push(
      { name: "RSA Private Key", regex: /-----BEGIN RSA PRIVATE KEY-----/, severity: "high", category: "Cryptography" },
      { name: "DSA Private Key", regex: /-----BEGIN DSA PRIVATE KEY-----/, severity: "high", category: "Cryptography" },
      { name: "EC Private Key", regex: /-----BEGIN EC PRIVATE KEY-----/, severity: "high", category: "Cryptography" },
      { name: "OpenSSH Private Key", regex: /-----BEGIN OPENSSH PRIVATE KEY-----/, severity: "high", category: "Cryptography" },
      { name: "PGP Private Key Block", regex: /-----BEGIN PGP PRIVATE KEY BLOCK-----/, severity: "high", category: "Cryptography" }
    );

    // Slack Tokens
    this.patterns.push(
      { name: "Slack Bot Token", regex: /xoxb-[0-9]{10,13}-[0-9]{10,13}[a-zA-Z0-9_\-]*/, severity: "high", category: "Slack" },
      { name: "Slack Webhook", regex: /https:\/\/hooks\.slack\.com\/services\/[^\s'"]+/, severity: "high", category: "Slack" }
    );

    // More APIs
    this.patterns.push(
      { name: "Stripe API Key", regex: /sk_live_[0-9a-zA-Z]{24,}/, severity: "high", category: "Stripe" },
      { name: "Google Cloud API Key", regex: /AIza[0-9A-Za-z\-_]{35}/, severity: "high", category: "Google Cloud" },
      { name: "Twilio API Key", regex: /SK[0-9a-f]{32}/, severity: "high", category: "Twilio" },
      { name: "SendGrid API Key", regex: /SG\.[0-9a-zA-Z_\-]{66}/, severity: "high", category: "SendGrid" },
      { name: "NPM Token", regex: /npm_[A-Za-z0-9]{36,}/, severity: "high", category: "NPM" },
      { name: "Docker Registry Token", regex: /dckr_[a-zA-Z0-9_\-]{50,}/, severity: "high", category: "Docker" }
    );

    // PII
    this.patterns.push(
      { name: "Social Security Number", regex: /\b\d{3}-\d{2}-\d{4}\b/, severity: "medium", category: "PII" },
      { name: "Credit Card Number", regex: /\b(?:\d{4}[\s\-]?){3}\d{4}\b/, severity: "high", category: "PII" },
      { name: "Email Address", regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/, severity: "low", category: "PII" }
    );
  }

  scan(text: string): SecretFinding[] {
    const findings: SecretFinding[] = [];
    const seen = new Set<string>();

    for (const pattern of this.patterns) {
      try {
        const regex = new RegExp(pattern.regex.source, "gi");
        let match;
        while ((match = regex.exec(text)) !== null) {
          const key = `${match.index}-${match[0]}`;
          if (!seen.has(key)) {
            findings.push({
              type: pattern.name,
              message: `${pattern.name} detected - possible ${pattern.category} credential leak`,
              start: match.index,
              end: match.index + match[0].length,
              severity: pattern.severity,
              category: pattern.category
            });
            seen.add(key);
          }
        }
      } catch (error) {
        console.error(`Error in pattern ${pattern.name}:`, error);
      }
    }

    return findings.sort((a, b) => a.start - b.start);
  }

  scanFile(filePath: string): SecretFinding[] {
    try {
      const content = fs.readFileSync(filePath, "utf-8");
      return this.scan(content);
    } catch (error) {
      console.error(`Error reading file ${filePath}:`, error);
      return [];
    }
  }
}

export { SecretDetector as SentinelDetector };
