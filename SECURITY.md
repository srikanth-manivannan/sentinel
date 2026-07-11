# Security Policy

## Reporting a Vulnerability

**Please do not open public GitHub issues for security vulnerabilities.** This allows us to work on a fix before public disclosure.

Instead, please report security vulnerabilities by emailing:  
**security@sentinel.dev**

Include:
- Description of the vulnerability
- Steps to reproduce (if applicable)
- Potential impact
- Any proof of concept code

We will acknowledge receipt of your report within 48 hours and provide a status update every 5 business days.

## Security Advisory

If we discover a security issue, we will:

1. **Assess the impact** — Determine severity (critical, high, medium, low)
2. **Develop a fix** — Create a patch in a private repository
3. **Coordinate disclosure** — Work with reporters and affected users
4. **Release patches** — Push to npm, VS Code Marketplace, and GitHub
5. **Publish advisory** — Document on GitHub Security page

## Vulnerability Disclosure Timeline

- **Critical:** Public disclosure within 7 days or coordinated with reporter
- **High:** Public disclosure within 30 days
- **Medium:** Public disclosure within 60 days
- **Low:** Public disclosure within 90 days

## Security Best Practices for Users

### Using Sentinel Safely

1. **Keep updated** — Always use the latest version
2. **Review detections** — Understand what Sentinel flags
3. **Don't ignore warnings** — Act on high-severity findings
4. **Use git hooks** — Enable pre-commit checking
5. **Configure policies** — Customize for your organization

### What Sentinel Does NOT Do

- Sentinel does **not** send data to external servers
- Sentinel does **not** monitor your clipboard globally
- Sentinel does **not** store secrets anywhere except your audit log
- Sentinel does **not** transmit detections to third parties

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | ✅ Full support    |
| < 0.1   | ❌ Not supported   |

## Security Considerations

### What We Protect

- ✅ API keys and tokens
- ✅ Database credentials
- ✅ Private cryptographic keys
- ✅ PII (SSN, credit cards, emails)
- ✅ Custom organizational secrets

### What We Don't Protect

- Hardcoded business logic
- Configuration values without secrets
- Comments discussing secrets (by design)
- Encrypted or obfuscated content

## Dependencies

We regularly monitor dependencies for security vulnerabilities using:

- `npm audit`
- GitHub Dependabot
- Security scanning tools

Report vulnerable dependencies through GitHub Security page.

## Responsible Disclosure

We commit to:

1. **Acknowledging** reports within 48 hours
2. **Keeping** reporters informed throughout the process
3. **Crediting** researchers (unless they request anonymity)
4. **Not** prosecuting security researchers acting in good faith

## Security Patches

Security patches are released as:

- **Patch versions** (0.1.1, 0.1.2, etc.)
- **Hot fixes** for critical issues
- **Announced** on GitHub Security Advisories

Subscribe to releases at: https://github.com/srikanth-manivannan/sentinel/releases

## Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE Top 25](https://cwe.mitre.org/top25/)
- [GitHub Security](https://github.com/security)

---

**Thank you for helping keep Sentinel and our community secure.** 🔐
