# 🔐 Sentinel

**Security vulnerability prevention for developers.** Sentinel detects and blocks secrets, API keys, credentials, and sensitive data before they leak into your codebase.

Keep your team secure with real-time scanning in VS Code, automatic pre-commit checks, and comprehensive audit logging.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://github.com/srikanth-manivannan/sentinel/actions/workflows/publish.yml/badge.svg)](https://github.com/srikanth-manivannan/sentinel/actions)

---

## ✨ Features

- **🔍 70+ Detection Patterns** — Detects API keys, JWTs, passwords, PII, database credentials, private keys, and more
- **⚡ Real-time Scanning** — Get warned as you type in VS Code with inline highlighting
- **🛑 Git Hook Integration** — Prevents commits with secrets before they hit your repository
- **📋 Team Policies** — Define custom detection patterns via `.sentinelrc.json`
- **📊 Audit Logging** — Track and export all detections for compliance and reporting
- **🔧 Zero Configuration** — Works out of the box, optional custom setup
- **🔐 100% Local Processing** — All detection runs on your machine, nothing sent to servers
- **⚙️ Configurable Severity Levels** — Fine-tune detection sensitivity for your team

---

## 🚀 Quick Start

### Installation (VS Code Extension)

1. Open VS Code
2. Go to **Extensions** (Ctrl+Shift+X / Cmd+Shift+X)
3. Search for **Sentinel**
4. Click **Install**

That's it! Sentinel will start scanning your workspace automatically.

### Git Hook Setup (Optional but Recommended)

To prevent accidental commits with secrets:

```bash
npm install --save-dev @srikanthmanivannan/sentinel-cli
npx sentinel init
```

This sets up a pre-commit hook that scans staged changes. Commits with high-severity secrets are blocked.

---

## 📖 Usage

### VS Code Extension

#### Real-time Scanning
Sentinel automatically scans as you type. Detected secrets are highlighted in red with a warning.

#### Commands

| Command | Shortcut | Description |
|---------|----------|-------------|
| **Scan Workspace** | - | Scan entire workspace for secrets |
| **Scan Current File** | - | Scan the active file |
| **View Audit Log** | - | View detected secrets history |
| **Clear Audit Log** | - | Clear audit log entries |
| **Open Settings** | - | Configure Sentinel |

Press `Ctrl+Shift+P` (Cmd+Shift+P on Mac) and type `Sentinel:` to access commands.

#### Settings

Configure Sentinel behavior in VS Code Settings:

```json
{
  "sentinel.mode": "warn",              // "warn" or "block"
  "sentinel.enableAuditLog": true,      // Enable audit logging
  "sentinel.customPatternsFile": ".sentinelrc.json"
}
```

### CLI Tool

```bash
# Scan a directory
sentinel scan .
sentinel scan ./src

# Check staged git changes (runs automatically via git hook)
sentinel commit-hook

# Install as git pre-commit hook
sentinel init

# Show help
sentinel help
```

`sentinel init` writes `.git/hooks/pre-commit` unconditionally — it does not detect or preserve a pre-existing hook. Once installed, only **high-severity** findings block a commit; lower-severity findings are printed as warnings. Full CLI details, including behavior diagrams, are in the [CLI README](./cli/README.md).

---

## 🔑 What Gets Detected?

Sentinel detects 70+ types of secrets across these categories:

### Cloud & Infrastructure
- **AWS** — Access keys, secret keys, session tokens
- **Google Cloud** — API keys, service accounts
- **Azure** — Connection strings, storage keys
- **Heroku** — API keys

### Payment & Billing
- **Stripe** — Live/test API keys, publishable keys
- **Twilio** — API keys, account SIDs
- **SendGrid** — API keys

### Development & SCM
- **GitHub** — Personal access tokens, OAuth tokens, app tokens
- **NPM** — Auth tokens
- **Docker** — Registry tokens

### Databases
- **MongoDB** — Connection strings
- **PostgreSQL** — Connection strings
- **MySQL** — Connection strings
- **SQL Server** — Connection strings

### Authentication
- **JWT Tokens** — JSON Web Tokens
- **Bearer Tokens** — Generic bearer tokens
- **Auth Tokens** — Generic authentication tokens

### Cryptography
- **RSA Private Keys**
- **SSH Private Keys**
- **DSA/EC Keys**
- **PGP Private Keys**

### Communication
- **Slack** — Bot tokens, webhooks
- **Twilio** — Auth tokens

### Personally Identifiable Information (PII)
- **Social Security Numbers** — (XXX-XX-XXXX)
- **Credit Card Numbers** — (XXXX XXXX XXXX XXXX)
- **Email Addresses** — (user@domain.com)
- **Phone Numbers** — (US format)

---

## ⚙️ Configuration

> Custom patterns, whitelist, and severity config below (`.sentinelrc.json`) are read by the **VS Code extension only**. The CLI tool does not currently load this file — see [cli/README.md](./cli/README.md) for what the CLI supports.

### Basic Configuration

Create `.sentinelrc.json` in your project root:

```json
{
  "patterns": {
    "custom": [
      {
        "name": "Internal API Key",
        "regex": "internal_api_key\\s*=\\s*['\"]([^'\"]+)['\"]",
        "severity": "high",
        "category": "Internal API"
      }
    ],
    "disabled": []
  },
  "whitelist": [
    "example.com",
    "test@example.com"
  ],
  "excludePatterns": [
    "node_modules",
    ".git",
    "dist",
    "build"
  ]
}
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `patterns.custom` | Array | `[]` | Add custom detection patterns |
| `patterns.disabled` | Array | `[]` | Disable built-in patterns by name |
| `whitelist` | Array | `[]` | Values to ignore (e.g., demo emails) |
| `excludePatterns` | Array | Built-in | Paths to skip during scanning |
| `severity.minLevel` | String | `"medium"` | Minimum severity to report |
| `severity.treatHighAsError` | Boolean | `true` | Block commits on high-severity findings |

### Custom Patterns

Define patterns using JavaScript regex syntax:

```json
{
  "patterns": {
    "custom": [
      {
        "name": "Company Secret",
        "regex": "[A-Z]{3}_SECRET_[A-Za-z0-9]{32}",
        "severity": "high",
        "category": "Company"
      },
      {
        "name": "Internal Domain",
        "regex": ".*\\.internal\\.company\\.com",
        "severity": "low",
        "category": "Network"
      }
    ]
  }
}
```

---

## 🔗 Git Hook Integration

### Auto-install

```bash
npx sentinel init
```

This creates `.git/hooks/pre-commit` that runs on every commit. It overwrites any existing `pre-commit` hook without checking for one first — if you already have a pre-commit hook, back it up before running `init`.

### Manual Setup

Create `.git/hooks/pre-commit`:

```bash
#!/bin/sh
sentinel commit-hook
```

Make it executable:
```bash
chmod +x .git/hooks/pre-commit
```

### Bypass the Hook

If you need to commit despite Sentinel warnings:

```bash
git commit --no-verify
```

⚠️ **Use with caution!** Only bypass for legitimate reasons (e.g., encrypted example files).

---

## 📊 Audit Logging

Sentinel logs all detections for compliance and review.

### View Audit Log

In VS Code, run **Sentinel: View Audit Log** to see:
- Detection type
- Severity level
- File path
- Line number
- Timestamp

### Audit Log Location

Local storage: `~/.sentinel/audit.log` (VS Code extension)

### Clear Audit Log

Run **Sentinel: Clear Audit Log** in VS Code, or:

```bash
rm ~/.sentinel/audit.log
```

---

## 🛠️ Development

### Clone & Install

```bash
git clone https://github.com/srikanth-manivannan/sentinel
cd sentinel
npm install
```

### Build

```bash
npm run compile
```

### Test

```bash
npm test
npm run test:coverage
```

### Watch Mode

```bash
npm run watch
```

### Debug

Open the project in VS Code and press `F5` to start debugging.

---

## 📝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-patterns`)
3. Add tests for new patterns
4. Submit a pull request

### Adding New Patterns

1. Add pattern to `src/detector.ts`
2. Add tests to `src/detector.test.ts`
3. Update README with new category
4. Test with `npm test`

---

## 🐛 Troubleshooting

### Detections Not Showing

- Ensure file is not in excluded patterns (check `.sentinelrc.json`)
- Verify VS Code extension is installed
- Restart VS Code (Cmd+Shift+P → "Developer: Reload Window")

### Git Hook Not Running

- Verify hook is installed: `ls -la .git/hooks/pre-commit`
- Check file is executable: `chmod +x .git/hooks/pre-commit`
- Test manually: `npx sentinel commit-hook`

### False Positives

- Add to whitelist in `.sentinelrc.json`
- Disable specific pattern in `patterns.disabled`
- Exclude file pattern in `excludePatterns`

---

## 📄 License

MIT © 2026 Sentinel Contributors

---

## 🙏 Acknowledgments

Built with ❤️ for developers who care about security.

Special thanks to:
- [TruffleHog](https://github.com/trufflesecurity/trufflehog) — Inspiration for pattern detection
- Open source community — For excellent tools and guidance

---

## 📞 Support

- **Issues & Bugs:** [GitHub Issues](https://github.com/srikanth-manivannan/sentinel/issues)
- **Discussions:** [GitHub Discussions](https://github.com/srikanth-manivannan/sentinel/discussions)
- **Security Issues:** Please email security@sentinel.dev (don't open public issues)

---

**Keep your code secure. Stay vigilant. Use Sentinel.** 🔐
