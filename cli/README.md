# sentinel-cli

CLI tool for [Sentinel](https://github.com/srikanth-manivannan/sentinel) security scanning — detect secrets, API keys, and sensitive data before they leak into your codebase, with git pre-commit hook integration.

## Install

```bash
npm install -g @srikanthmanivannan/sentinel-cli
```

## Usage

```
sentinel <command> [options]
```

### Commands

| Command | Description |
| --- | --- |
| `scan [path]` | Scan a directory or file for secrets (default: current directory) |
| `commit-hook` | Check staged git changes for secrets (used by the pre-commit hook) |
| `init` | Install Sentinel as a git pre-commit hook |
| `help` | Show the help message |

### Examples

```bash
# Scan the current directory
sentinel scan .

# Scan a specific directory
sentinel scan ./src

# Check staged changes (as run by the git hook)
sentinel commit-hook

# Install as a git pre-commit hook
sentinel init
```

Once installed via `sentinel init`, every `git commit` is scanned for secrets automatically. A high-severity finding blocks the commit; bypass it (not recommended) with:

```bash
git commit --no-verify
```

## What it detects

AWS credentials, Stripe/GitHub/Slack/Twilio/SendGrid/npm/Docker tokens, JWTs and bearer tokens, database connection strings (MongoDB/Postgres/MySQL/SQL Server), private keys (RSA/DSA/EC/OpenSSH/PGP), and common PII (SSNs, credit card numbers, email addresses).

## License

MIT
