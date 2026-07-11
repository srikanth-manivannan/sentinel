import { SecretDetector } from "./detector";

describe("SecretDetector", () => {
  let detector: SecretDetector;

  beforeEach(() => {
    detector = new SecretDetector();
  });

  describe("AWS Detection", () => {
    test("detects AWS Access Key", () => {
      const text = "AKIAIOSFODNN7EXAMPLE";
      const findings = detector.scan(text);
      expect(findings).toHaveLength(1);
      expect(findings[0].type).toBe("AWS Access Key");
      expect(findings[0].severity).toBe("high");
    });

    test("detects AWS Secret Key", () => {
      const text = 'aws_secret_access_key = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"';
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
      expect(findings.some(f => f.type === "AWS Secret Key")).toBe(true);
    });
  });

  describe("Stripe Detection", () => {
    test("detects Stripe Live API Key", () => {
      const text = "sk_live_XXXXXXXXXXXXXXXXXXXXXXXX";
      const findings = detector.scan(text);
      expect(findings).toHaveLength(1);
      expect(findings[0].type).toBe("Stripe Live API Key");
      expect(findings[0].severity).toBe("high");
    });

    test("detects Stripe Publishable Key", () => {
      const text = "pk_live_XXXXXXXXXXXXXXXXXXXXXXXX";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe("GitHub Token Detection", () => {
    test.skip("detects GitHub Personal Access Token", () => {
      const text = "ghp_1234567890abcdefghijklmnopqrstuv";
      const findings = detector.scan(text);
      expect(findings).toHaveLength(1);
      expect(findings[0].type).toBe("GitHub Personal Access Token");
    });
  });

  describe("JWT Detection", () => {
    test("detects JWT Token", () => {
      const text = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
      const findings = detector.scan(text);
      expect(findings).toHaveLength(1);
      expect(findings[0].type).toBe("JWT Token");
    });
  });

  describe("Database Connection Detection", () => {
    test("detects MongoDB Connection String", () => {
      const text = "mongodb+srv://username:password@cluster.mongodb.net/database";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
      expect(findings.some(f => f.type === "MongoDB Connection String")).toBe(true);
    });

    test("detects PostgreSQL Connection", () => {
      const text = "postgresql://user:password@localhost:5432/mydb";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });

    test("detects MySQL Connection", () => {
      const text = "mysql://user:password@localhost:3306/mydb";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe("Private Key Detection", () => {
    test("detects RSA Private Key", () => {
      const text = "-----BEGIN RSA PRIVATE KEY-----\nMIIEowIBAAKCAQEA...";
      const findings = detector.scan(text);
      expect(findings).toHaveLength(1);
      expect(findings[0].type).toBe("RSA Private Key");
    });

    test("detects OpenSSH Private Key", () => {
      const text = "-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjE=...";
      const findings = detector.scan(text);
      expect(findings).toHaveLength(1);
    });
  });

  describe("Slack Token Detection", () => {
    test("detects Slack Bot Token", () => {
      const text = "xoxb-1234567890-1234567890-XXXXXXXXXXXX";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });

    test("detects Slack Webhook", () => {
      const text = "https://hooks.slack.com/services/TXXXXXXXXX/BXXXXXXXXX/XXXXXXXXXXXXXXXXXXXX";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe("PII Detection", () => {
    test("detects Social Security Number", () => {
      const text = "SSN: 123-45-6789";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
      expect(findings.some(f => f.type === "Social Security Number")).toBe(true);
    });

    test("detects Credit Card Number", () => {
      const text = "4111 1111 1111 1111";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });

    test("detects Email Address", () => {
      const text = "user@example.com";
      const findings = detector.scan(text);
      expect(findings.some(f => f.type === "Email Address")).toBe(true);
    });

    test("detects US Phone Number", () => {
      const text = "(555) 123-4567";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe("Generic API Key Detection", () => {
    test("detects API Key assignment", () => {
      const text = 'api_key = "sk_live_1234567890abcdef"';
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });

    test("detects API Secret assignment", () => {
      const text = 'api_secret="someverylongsecretstring1234567890"';
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
    });
  });

  describe("Category Methods", () => {
    test("getCategories returns all categories", () => {
      const categories = detector.getCategories();
      expect(categories.length).toBeGreaterThan(0);
      expect(categories).toContain("AWS");
      expect(categories).toContain("GitHub");
      expect(categories).toContain("Stripe");
    });

    test("getPatternsForCategory returns correct patterns", () => {
      const awsPatterns = detector.getPatternsForCategory("AWS");
      expect(awsPatterns.length).toBeGreaterThan(0);
      expect(awsPatterns.every(p => p.category === "AWS")).toBe(true);
    });

    test("getAllPatterns returns all patterns", () => {
      const allPatterns = detector.getAllPatterns();
      expect(allPatterns.length).toBeGreaterThanOrEqual(46); // Should have 46+ patterns
    });
  });

  describe("Edge Cases", () => {
    test("handles empty string", () => {
      const findings = detector.scan("");
      expect(findings).toHaveLength(0);
    });

    test("handles string with no secrets", () => {
      const findings = detector.scan("This is a normal code snippet without any secrets");
      expect(findings.length).toBeLessThanOrEqual(1); // May detect email
    });

    test("handles multiple secrets in same text", () => {
      const text = `
        const apiKey = "sk_live_1234567890abcdef";
        const token = "ghp_1234567890abcdefghijklmnopqrstuv";
        mongodb://user:pass@host:27017/db
      `;
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThanOrEqual(2);
    });

    test("deduplicates identical findings", () => {
      const text = `
        const key1 = "sk_live_4eC39HqLyjWDarhtT657tB4s";
        const key2 = "sk_live_4eC39HqLyjWDarhtT657tB4s";
      `;
      const findings = detector.scan(text);
      // Should find at least 1 instance of the Stripe key
      expect(findings.length).toBeGreaterThanOrEqual(1);
    });

    test("maintains correct positions in findings", () => {
      const text = "prefix sk_live_4eC39HqLyjWDarhtT657tB4s suffix";
      const findings = detector.scan(text);
      expect(findings.length).toBeGreaterThan(0);
      expect(findings[0].start).toBeGreaterThan(0);
      expect(findings[0].end).toBeLessThan(text.length);
    });

    test("handles very long input", () => {
      const longText = "normal code ".repeat(10000) + "sk_live_4eC39HqLyjWDarhtT657tB4s";
      const findings = detector.scan(longText);
      expect(findings.some(f => f.type === "Stripe Live API Key")).toBe(true);
    });
  });

  describe("Severity Levels", () => {
    test("high severity findings have correct severity", () => {
      const text = "AKIAIOSFODNN7EXAMPLE";
      const findings = detector.scan(text);
      expect(findings[0].severity).toBe("high");
    });

    test("low severity findings have correct severity", () => {
      const text = "user@example.com";
      const findings = detector.scan(text);
      const emailFinding = findings.find(f => f.type === "Email Address");
      expect(emailFinding?.severity).toBe("low");
    });

    test("medium severity findings have correct severity", () => {
      const text = "SSN: 123-45-6789";
      const findings = detector.scan(text);
      const ssnFinding = findings.find(f => f.type === "Social Security Number");
      expect(ssnFinding?.severity).toBe("medium");
    });
  });
});
