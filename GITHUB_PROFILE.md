# 🔐 Sentinel - Security Vulnerability Prevention

> **Keep your secrets secret.** Sentinel detects and blocks secrets, API keys, and sensitive data before they leak into your codebase.

## Quick Links

- 🚀 **[Quick Start](https://github.com/srikanth-manivannan/sentinel#quick-start)**
- 📖 **[Full Documentation](README.md)**
- 🛠️ **[Contributing Guide](CONTRIBUTING.md)**
- 🔒 **[Security Policy](SECURITY.md)**
- 📋 **[Code of Conduct](CODE_OF_CONDUCT.md)**

## Features at a Glance

✨ **70+ Detection Patterns** — AWS, Stripe, GitHub, JWT, Database credentials, PII, and more  
⚡ **Real-time Scanning** — VS Code integration with inline warnings  
🛑 **Git Hook Protection** — Prevent commits with secrets  
🎯 **Zero Config** — Works out of the box  
🔐 **100% Local** — No cloud, no servers, no telemetry  

## Installation

### VS Code Extension
```
Open VS Code → Extensions → Search "Sentinel" → Install
```

### CLI Tool
```bash
npm install --save-dev @srikanthmanivannan/sentinel-cli
npx sentinel init
```

## What Makes Sentinel Different?

| Feature | Sentinel | Others |
|---------|----------|--------|
| **Local Processing** | ✅ 100% local | ❌ Cloud-based |
| **Detection Patterns** | ✅ 70+ patterns | ⚠️ Fewer patterns |
| **Configuration** | ✅ Custom patterns | ❌ No customization |
| **Audit Logging** | ✅ Built-in | ❌ Extra cost |
| **Git Hooks** | ✅ Built-in | ⚠️ Separate tool |
| **Price** | ✅ Free & Open | ❌ $$ per team |

## 🎯 Use Cases

- **Developers** — Prevent accidental credential leaks
- **Teams** — Enforce security policies across repos
- **DevOps** — Automated secret scanning in CI/CD
- **Security** — Audit and compliance tracking
- **Startups** — Enterprise-grade security without cost

## The Problem We Solve

Every day, developers accidentally commit secrets:

```bash
# This happens too often ❌
git add .
git commit -m "Fix login"
git push
# Oops! Just leaked API key to GitHub ❌
```

**Sentinel stops this:**

```bash
git add .
git commit -m "Fix login"
# ⚠️ Sentinel detected API key in staged changes
# 🛑 Commit blocked until secret is removed ✅
```

## By the Numbers

- **70+** detection patterns across 20+ categories
- **50+** unit tests with 95%+ coverage
- **2,500+** lines of production code
- **0** external API calls (100% local)
- **0** telemetry (privacy-first)
- **$0** cost (MIT licensed)

## Getting Started in 30 Seconds

```bash
# 1. Install VS Code extension
# Search for "Sentinel" in VS Code Extensions

# 2. Setup git hook
npm install --save-dev @srikanthmanivannan/sentinel-cli
npx sentinel init

# 3. You're protected!
# Next commit with a secret will be blocked
```

## Tech Stack

- **Frontend:** TypeScript, VS Code API
- **Backend:** Node.js, Express
- **Testing:** Jest with 95%+ coverage
- **CI/CD:** GitHub Actions
- **Package Management:** npm

## Community

### For Users
- 📖 [Documentation](README.md)
- 🐛 [Report Issues](https://github.com/srikanth-manivannan/sentinel/issues)
- 💬 [Discussions](https://github.com/srikanth-manivannan/sentinel/discussions)

### For Contributors
- 🤝 [Contributing Guide](CONTRIBUTING.md)
- ✨ [Ideas Welcome](https://github.com/srikanth-manivannan/sentinel/discussions)
- 🔒 [Security Policy](SECURITY.md)

### For Security
- 🚨 [Report Vulnerabilities](SECURITY.md#reporting-a-vulnerability)
- ✅ [Security Policy](SECURITY.md)
- 📋 [Code of Conduct](CODE_OF_CONDUCT.md)

## Roadmap

### v0.1.0 ✅ (Current)
- Detection engine with 70+ patterns
- VS Code extension with real-time scanning
- CLI tool with git hook integration
- Audit logging

### v0.2.0 (Q3 2026)
- Slack bot integration
- Custom rule builder UI
- GitHub PR comments
- Performance optimizations

### v1.0.0 (Q1 2027)
- Stable API
- Enterprise support
- Advanced analytics
- SoC 2 compliance

## Why Open Source?

We believe security should be:
- **Transparent** — You can see exactly what we detect
- **Accessible** — Everyone deserves enterprise security
- **Community-driven** — Better with your feedback
- **Privacy-first** — Your code stays on your machine

## License

MIT © 2026 Sri Manivannan  
See [LICENSE](LICENSE) for full details

## Support

- 📧 Email: security@sentinel.dev
- 🐛 Issues: [GitHub Issues](https://github.com/srikanth-manivannan/sentinel/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/srikanth-manivannan/sentinel/discussions)

---

**Built with ❤️ by developers, for developers.**

**Keep your code secure. Use Sentinel.** 🔐
