# deps-check

Cross-platform compatibility checks for the package family:

- [`@alfathir27/redact-intl`](https://www.npmjs.com/package/@alfathir27/redact-intl) — core
- [`@alfathir27/redact-cli`](https://www.npmjs.com/package/@alfathir27/redact-cli)
- [`@alfathir27/redact-winston`](https://www.npmjs.com/package/@alfathir27/redact-winston)
- [`@alfathir27/redact-fastify`](https://www.npmjs.com/package/@alfathir27/redact-fastify)

Three wrappers sit on top of one detection engine, so the risk is drift: a rule added to the
core but not surfaced by a wrapper, or a wrapper that keeps working on Linux and breaks on
Windows because of line endings or path handling. This repository exists to catch that.

## What runs

`test.js` asserts that every wrapper returns exactly what the core returns for the same input,
including the `hash` style (which must be stable across packages) and the country list.

CI runs the suite on Ubuntu, Windows and macOS, on Node 18, 20 and 22, split into nine
concurrent groups so a full pass finishes in a couple of minutes.

## Local use

```bash
npm install
npm test
```

## Status

The suite is green on all nine platform/Node combinations. Failures are treated as release
blockers: the affected package is patched and a new version is published before anything else
moves.

## License

MIT
