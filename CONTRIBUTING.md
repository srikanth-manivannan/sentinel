# Contributing to Sentinel

Thank you for your interest in contributing to Sentinel! We welcome contributions from the community and appreciate your help in making security better for everyone.

## Code of Conduct

Be respectful, inclusive, and focus on the code, not the person. We're all here to make security better.

## How to Contribute

### Reporting Bugs

If you find a bug, please [open an issue](https://github.com/srikanth-manivannan/sentinel/issues) with:

- **Title:** Clear, concise description of the bug
- **Description:** Detailed explanation of the issue
- **Steps to Reproduce:** How to trigger the bug
- **Expected Behavior:** What should happen
- **Actual Behavior:** What actually happens
- **Environment:** OS, Node version, VS Code version

### Suggesting Features

Have an idea? [Open a discussion](https://github.com/srikanth-manivannan/sentinel/discussions) to:

- Describe the feature or improvement
- Explain why it would be useful
- Provide examples or use cases

### Submitting Code

1. **Fork the repository**
   ```bash
   git clone https://github.com/srikanth-manivannan/sentinel
   cd sentinel
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Keep commits small and focused
   - Write clear commit messages
   - Follow the existing code style

4. **Run tests & lint**
   ```bash
   npm install
   npm run lint
   npm test
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Open a Pull Request**
   - Link any related issues
   - Describe your changes clearly
   - Explain why these changes are needed

## Development Setup

### Prerequisites

- Node.js 18+
- npm 9+
- Git

### Install

```bash
npm install
```

### Build

```bash
npm run compile
```

### Test

```bash
npm test              # Run all tests
npm run test:watch   # Watch mode
npm run test:coverage # With coverage report
```

### Lint

```bash
npm run lint          # Check code style
npm run lint:fix      # Auto-fix issues
```

### Debug Extension

1. Open project in VS Code
2. Press `F5` to start debugging
3. A new VS Code window opens with the extension loaded
4. Set breakpoints and debug normally

## Adding Detection Patterns

Want to add a new secret detection pattern? Here's how:

### 1. Add Pattern to `src/detector.ts`

```typescript
// In initializePatterns()
this.patterns.push(
  { 
    name: "Your Service API Key",
    regex: /your_service_[0-9a-z]{24}/,
    severity: "high",
    category: "Your Service"
  }
);
```

### 2. Add Tests to `src/detector.test.ts`

```typescript
describe("Your Service Detection", () => {
  test("detects Your Service API Key", () => {
    const text = "your_service_1234567890abcdef1234";
    const findings = detector.scan(text);
    expect(findings).toHaveLength(1);
    expect(findings[0].type).toBe("Your Service API Key");
  });
});
```

### 3. Update Documentation

- Add to README.md
- Update CHANGELOG.md
- Include examples

### 4. Test

```bash
npm test
```

## Code Style Guide

- Use TypeScript with strict mode
- Follow existing code formatting
- Use descriptive variable/function names
- Add comments for complex logic
- Keep functions small and focused

### Example

```typescript
/**
 * Scan text for secret patterns
 * @param text The text to scan
 * @returns Array of findings
 */
private scanPatterns(text: string): SecretFinding[] {
  const findings: SecretFinding[] = [];
  
  for (const pattern of this.patterns) {
    const regex = new RegExp(pattern.regex.source, "gi");
    let match;
    
    while ((match = regex.exec(text)) !== null) {
      findings.push({
        type: pattern.name,
        severity: pattern.severity,
        start: match.index,
        end: match.index + match[0].length
      });
    }
  }
  
  return findings;
}
```

## Commit Messages

Write clear, descriptive commit messages:

```
feat: Add detection for New Service API keys

- Add pattern to detect xyz_live_* format
- Add unit tests for pattern matching
- Update README with new detection category
- Coverage: 95%

Closes #123
```

### Format

```
<type>: <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `test`: Adding tests
- `docs`: Documentation
- `refactor`: Code refactoring
- `style`: Code style changes
- `perf`: Performance improvements

## Pull Request Guidelines

- **Title:** Clear, concise description
- **Description:** What, why, and how
- **Link issues:** Reference related issues
- **Tests:** All tests must pass
- **Lint:** Code must pass linting
- **Docs:** Update README/docs if needed

### PR Checklist

- [ ] Tests pass (`npm test`)
- [ ] Code lints (`npm run lint`)
- [ ] Types compile (`npm run compile`)
- [ ] CHANGELOG.md updated
- [ ] README.md updated (if applicable)
- [ ] No breaking changes (or documented)

## Release Process

1. Update `package.json` version
2. Update `CHANGELOG.md`
3. Commit: `git commit -am "Release v0.1.0"`
4. Tag: `git tag v0.1.0`
5. Push: `git push origin main --tags`

GitHub Actions will automatically publish to npm and VS Code Marketplace.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

- Open an [issue](https://github.com/srikanth-manivannan/sentinel/issues)
- Start a [discussion](https://github.com/srikanth-manivannan/sentinel/discussions)
- Email: contributors@sentinel.dev

---

**Thank you for making Sentinel better!** 🚀
