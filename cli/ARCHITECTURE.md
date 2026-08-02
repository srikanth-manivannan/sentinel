# Architecture

Internal implementation notes for contributors. For usage, see [README.md](./README.md).

Every diagram here was derived directly from `src/cli.ts` and `src/index.ts` — nothing is speculative.

## `sentinel scan` — file traversal

Walks the target directory recursively, skipping any path containing `node_modules`, `.git`, `dist`, or `build` (a plain substring match, not a gitignore-style matcher). Each remaining file is read and passed to the detection engine.

```mermaid
flowchart TD
    A["sentinel scan [path]"] --> B[Walk directory recursively]
    B --> C{Entry is a directory?}
    C -->|Yes, not excluded| B
    C -->|No, is a file, not excluded| D[Read file contents]
    D --> E[Run detection engine on contents]
    E --> F{Any matches?}
    F -->|Yes| G[Record file + match count]
    F -->|No| B
    G --> B
    B --> H{Any files had matches?}
    H -->|No| I["Print 'No secrets detected' — exit 0"]
    H -->|Yes| J[Print per-file counts + total — exit 1]
```

## Detection engine

Each secret type is a regex pattern. `SecretDetector.scan()` runs every pattern against the input text (rebuilt with `gi` flags regardless of the pattern's original flags), collects all matches, de-duplicates identical matches at the same text position, and returns them sorted by position. This same function is used by both `scan` (against file contents) and `commit-hook` (against a git diff) — there's only one detection codepath.

```mermaid
flowchart TD
    A[Input text] --> B[For each detection pattern]
    B --> C[Run pattern against text, all matches]
    C --> D{Match found?}
    D -->|Yes, new position+text| E[Record finding: type, severity, category]
    D -->|No more matches for this pattern| B
    E --> C
    B --> F[Sort all findings by position in text]
    F --> G[Return findings]
```

## `sentinel init` — hook installation

```mermaid
flowchart TD
    A[sentinel init] --> B{.git/hooks directory exists?}
    B -->|No| C[Create .git/hooks directory]
    B -->|Yes| D["Write pre-commit script (overwrites any existing hook)"]
    C --> D
    D --> E[chmod 755 on the hook file]
    E --> F["Print success — exit 0"]
    A -.->|write/chmod error| G["Print failure — exit 1"]
```

There is no check for an existing `pre-commit` hook — `init` always overwrites `.git/hooks/pre-commit` unconditionally.

## Known inconsistency

The CLI's own `help` text advertises a `SENTINEL_FORCE` environment variable ("Bypass secret detection with `--force` flag"), but no code anywhere reads `process.env`. Only a `--force` argument to `commit-hook` works, and the hook script `init` installs doesn't pass it — so in the installed hook, a high-severity finding always blocks the commit. Worth fixing (either implement the env var or remove it from the help text) in a follow-up change.
