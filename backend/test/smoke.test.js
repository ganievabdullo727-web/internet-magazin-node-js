import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), 'atelier-test-'));
process.env.ADMIN_EMAIL = 'admin@atelier.local';
process.env.ADMIN_PASSWORD = 'admin123';
const { getDB, updateDB, stockOf, addActivity } = await import('../src/store.js');
const { validateProduct, validateCatalog } = await import('../src/middleware/validation.js');
const { login, auth, logout } = await import('../src/middleware/auth.js');
after(() => rmSync(process.env.DATA_DIR, { recursive: true, force: true }));
function middleware(fn, req) { let error; fn(req, {}, e => { error=e; }); return error; }
test('seed, totals and persistence', () => {
  assert.equal(getDB().products.length, 8);
  assert.equal(stockOf(getDB().products[0]), 38);
  updateDB(db => { db.products[0].variants[0].stock = 20; addActivity(db, 'Test'); });
  assert.equal(stockOf(getDB().products[0]), 46);
  const saved = JSON.parse(readFileSync(path.join(process.env.DATA_DIR, 'store.json'), 'utf8'));
  assert.equal(saved.products[0].variants[0].stock, 20);
  assert.equal(saved.activity[0].text, 'Test');
});
test('authentication rejects missing/wrong token and allows valid token', () => {
  assert.throws(() => login('wrong', 'wrong'), e => e.status===401);
  const {token} = login('admin@atelier.local', 'admin123');
  const req = {get: () => `Bearer ${token}`};
  assert.equal(middleware(auth, req), undefined);
  assert.equal(req.user.email, 'admin@atelier.local');
  logout(token);
  assert.equal(middleware(auth, req).status, 401);
});
test('product validation, duplicates and invalid stocks', () => {
  const input = {...getDB().products[0], sku: 'TEST-001', variants:[{sizeId:'size-1',colorId:'color-1',stock:5}]};
  const req = {body:input,params:{}};
  assert.equal(middleware(validateProduct, req), undefined);
  assert.equal(req.validated.variants[0].stock, 5);
  const bad = {body:{...input,variants:[{...input.variants[0],stock:-1}]},params:{}};
  assert.equal(middleware(validateProduct,bad).status,400);
  const duplicate = {body:{...input,variants:[input.variants[0],input.variants[0]]},params:{}};
  assert.equal(middleware(validateProduct,duplicate).status,400);
});
test('catalog color validation', () => {
  const req = {params:{type:'colors'},body:{name:'Test color',hex:'#ffffff'}};
  assert.equal(middleware(validateCatalog,req),undefined);
  assert.equal(req.validated.hex,'#FFFFFF');
  assert.equal(middleware(validateCatalog,{params:{type:'colors'},body:{name:'Test',hex:'wrong'}}).status,400);
});
