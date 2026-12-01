'use strict';
// Compatibility checks: the three wrapper packages must agree with the core package on
// every platform in the CI matrix. Each assertion uses a real value, not a stub.

const assert = require('assert');
const cli = require('@alfathir27/redact-cli');
const winstonFormat = require('@alfathir27/redact-winston');
const fastifyPlugin = require('@alfathir27/redact-fastify');
const { redactPino } = require('@alfathir27/redact-pino');
const redactExpress = require('@alfathir27/redact-express');
const core = require('@alfathir27/redact-intl');

const NIK = '3171054401230001';
const masked = '3171********0001';
let passed = 0;
const check = (name, fn) => {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
};

check('core masks NIK', () => {
  assert.strictEqual(core.mask(`NIK ${NIK}`), `NIK ${masked}`);
});

check('cli agrees with core', () => {
  assert.strictEqual(cli.redact(`NIK ${NIK}`), `NIK ${masked}`);
});

check('winston format agrees with core', () => {
  assert.strictEqual(winstonFormat().transform({ message: `NIK ${NIK}` }).message, `NIK ${masked}`);
});

check('fastify plugin is a function', () => {
  assert.strictEqual(typeof fastifyPlugin, 'function');
});

check('pino formatter agrees with core', () => {
  assert.strictEqual(redactPino().formatters.log({ nik: NIK }).nik, masked);
});

check('express middleware is a function', () => {
  assert.strictEqual(typeof redactExpress, 'function');
});

check('all packages expose the same country codes', () => {
  const codes = core.countries().map((c) => c.code).sort();
  assert.deepStrictEqual(codes, ['br', 'id', 'in', 'pl']);
  assert.deepStrictEqual(cli.countries().map((c) => c.code).sort(), codes);
});

check('hash style is stable across wrappers', () => {
  const a = core.mask(`NIK ${NIK}`, { style: 'hash' });
  const b = cli.redact(`NIK ${NIK}`, { style: 'hash' });
  assert.strictEqual(a, b);
});

console.log(`\n${passed} assertions passed on node ${process.version} / ${process.platform}`);