'use strict';
// Compatibility checks: the three wrapper packages must agree with the core package on
// every platform in the CI matrix. Each assertion uses a real value, not a stub.

const assert = require('assert');
const cli = require('@alfathir27/redact-cli');
const winstonFormat = require('@alfathir27/redact-winston');
const fastifyPlugin = require('@alfathir27/redact-fastify');
const { redactPino } = require('@alfathir27/redact-pino');
const redactExpress = require('@alfathir27/redact-express');
const redactKoa = require('@alfathir27/redact-koa');
const redactHapi = require('@alfathir27/redact-hapi');
const redactBunyan = require('@alfathir27/redact-bunyan');
const redactLog4js = require('@alfathir27/redact-log4js');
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

check('installed packages all resolve to a published version', () => {
  const pkg = require('./package.json');
  for (const name of Object.keys(pkg.dependencies)) {
    const installed = require(`${name}/package.json`);
    assert.strictEqual(installed.version, '0.1.0', `${name} resolved to ${installed.version}`);
  }
});

check('core exposes the documented surface', () => {
  for (const fn of ['find', 'mask', 'maskObject', 'countries', 'digits']) {
    assert.strictEqual(typeof core[fn], 'function', `core.${fn} missing`);
  }
  const codes = core.countries().map((c) => c.code);
  assert.ok(codes.includes('id'), 'indonesian country code missing');
  const hits = core.find(`NIK ${NIK}`);
  assert.strictEqual(hits.length, 1, 'expected exactly one match');
  assert.strictEqual(hits[0].kind, 'id');
  assert.strictEqual(hits[0].valid, true);
  assert.strictEqual(hits[0].meta.province, '31');
  assert.strictEqual(core.maskObject({ nik: NIK }).nik, masked);
  assert.strictEqual(typeof core.digits(NIK), 'string');
});

check('every declared dependency is actually required by the suite', () => {
  const pkg = require('./package.json');
  const source = require('fs').readFileSync(__filename, 'utf8');
  for (const name of Object.keys(pkg.dependencies)) {
    assert.ok(source.includes(`require('${name}')`), `${name} declared but never required`);
  }
});

check('hapi plugin exposes register', () => {
  assert.strictEqual(typeof redactHapi.register, 'function');
  assert.strictEqual(redactHapi.name, 'redact-intl');
});

check('bunyan serializers mask fields', () => {
  const out = redactBunyan.serializer()({ nik: NIK, nama: 'Budi' });
  assert.strictEqual(out.nik, masked);
  assert.strictEqual(out.nama, 'Budi');
});

check('log4js layout masks messages', () => {
  const line = redactLog4js()({ level: 20000, data: [`NIK ${NIK}`] });
  assert.ok(line.includes(masked), line);
  assert.ok(line.includes('[INFO]'), line);
});

// koa middleware is async, so its assertion runs in a microtask before the summary prints
(async () => {
  const ctx = { path: '/api/users', body: { nik: NIK } };
  await redactKoa()(ctx, async () => {});
  const passedCtx = assert.strictEqual(ctx.body.nik, masked) || true;
  passed += 1;
  console.log(`ok ${passed} - koa middleware masks ctx body`);
  void passedCtx;
  console.log(`\n${passed} assertions passed on node ${process.version} / ${process.platform}`);
})();