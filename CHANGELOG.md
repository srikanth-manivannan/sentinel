# Changelog

All notable changes to Sentinel will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-11

### Added

#### Core Features
- **70+ Secret Detection Patterns** — Detects API keys, JWTs, passwords, PII, database credentials, and more
- **Real-time VS Code Integration** — Inline warnings and highlighting as you type
- **Pre-commit Hook Integration** — Prevents commits with secrets before they happen
- **Audit Logging** — Track all detections with timestamps and file locations
- **Custom Pattern Support** — Define org-specific detection patterns via `.sentinelrc.json`

#### VS Code Extension Features
- Real-time document scanning
- Inline diagnostics with severity levels
- Workspace-wide scanning
- Audit log viewer
- Configurable detection modes (warn/block)
- Settings panel for easy configuration

#### Detection Categories
- **AWS** — Access keys, secret keys, session tokens
- **Stripe** — Live/test API keys, publishable keys
- **GitHub** — Personal access tokens, OAuth tokens, app tokens
- **JWT & Bearer Tokens** — Authentication tokens
- **Database Connections** — MongoDB, PostgreSQL, MySQL, SQL Server
- **Private Keys** — RSA, DSA, EC, OpenSSH, PGP
- **Slack** — Bot tokens, webhooks
- **Google Cloud** — API keys, service accounts
- **Azure** — Connection strings, storage keys
- **Twilio** — API keys, account SIDs
- **SendGrid** — API keys
- **NPM** — Auth tokens
- **Docker** — Registry tokens
- **PII** — SSN, credit cards, emails, phone numbers

#### CLI Tool (@srikanthmanivannan/sentinel-cli)
- Command-line secret scanning
- Git pre-commit hook setup
- Batch file scanning
- Detailed reporting

#### Configuration System
- `.sentinelrc.json` support
- Custom pattern definitions
- Whitelist/blacklist
- Exclude patterns
- Severity level configuration

#### Security & Compliance
- Audit logging with export capability
- Compliance reporting ready
- GDPR-friendly local-only processing
- No external API calls

### Technical Details

#### Dependencies
- `@types/vscode` — VS Code Extension API types
- `typescript` — Language compiler
- `eslint` — Code quality
- `jest` — Testing framework
- `ts-jest` — TypeScript support for Jest

#### Architecture
- **Modular Design** — Separate detector, logger, and config modules
- **Type Safety** — Full TypeScript with strict mode
- **Performance** — Optimized regex with deduplication
- **Extensibility** — Custom patterns and categories

#### Testing
- Unit tests for all detection patterns
- Edge case coverage
- Performance tests
- Configuration validation tests

### Documentation

- Comprehensive README with examples
- Inline code documentation
- Example configuration file
- Contributing guidelines
- Quick start guide

### CI/CD

- GitHub Actions workflow for testing on every push
- Automated testing matrix (Node 18, 20)
- Test coverage reporting
- Automated publishing to npm and VS Code Marketplace

---

## Known Limitations

- Does not detect secrets in comments (by design — code comments are often examples)
- Email address detection has low severity to reduce false positives
- Phone number detection is US format only (can be extended)

## Roadmap

### v0.2.0 (Q3 2026)
- [ ] Slack bot command for team sharing
- [ ] Custom rule builder UI in VS Code
- [ ] Integration with GitHub as code review comment
- [ ] Performance optimizations for large files

### v0.3.0 (Q4 2026)
- [ ] Enterprise dashboard
- [ ] Team audit log aggregation
- [ ] SAML/OAuth integration
- [ ] SoC 2 compliance report generation

### v1.0.0 (Q1 2027)
- [ ] Official VS Code Marketplace listing
- [ ] Official npm package
- [ ] Stable API
- [ ] Enterprise support

---

## Migration Guides

N/A - First release

---

## Security

If you discover a security vulnerability, please email security@sentinel.dev instead of using the issue tracker.

---

## Contributors

- **Sri Manivannan** — Initial development

---

## License

MIT © 2026 Sentinel Contributors
