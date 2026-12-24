// DOM + unit tests for the plugin modules. Run: npm test
import assert from 'node:assert';
import { JSDOM } from 'jsdom';
import { normalizeNodeConfig } from '../plugin/src/normalize.js';

let pass = 0;
function ok(cond, name) { assert.ok(cond, name); pass += 1; console.log('ok -', name); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- normalize: format check + re-format ---
let r = normalizeNodeConfig({ host: 'ABC.Example.COM', username: 'u', password: 'password123' });
ok(r.ok && r.config.host === 'abc.example.com' && r.config.port === 8883 && r.config.tls === true, 'form object defaults + lowercase host');
ok(r.preview.password === '••••••••' && !JSON.stringify(r.preview).includes('password123'), 'preview masks password');

r = normalizeNodeConfig('{"endpoint":"x.hivemq.cloud:8883","user":"u","pass":"password123"}');
ok(r.ok && r.config.provider === 'hivemq' && r.config.host === 'x.hivemq.cloud' && r.config.port === 8883, 'JSON aliases + provider inference');

r = normalizeNodeConfig('secure://user:pass1234@node.emqxsl.com:8883/path');
ok(r.ok && r.config.provider === 'emqx' && r.config.username === 'user' && r.config.path === '/path', 'connection string');

r = normalizeNodeConfig('host=demo.example.com\nport=1883\ntls=false\nusername=u\npassword=password123');
ok(r.ok && r.config.port === 1883 && r.warnings.some((w) => w.includes('TLS')), 'key=value + plaintext warning');

r = normalizeNodeConfig({ host: 'bad host!', port: 99999, password: 'x' });
ok(!r.ok && r.errors.length >= 3, 'invalid host/port/password-without-username rejected');

r = normalizeNodeConfig('not a config at all');
ok(!r.ok, 'unrecognized paste rejected');

r = normalizeNodeConfig({ provider: 'AWS', host: 'a-ats.iot.ap-northeast-1.amazonaws.com', username: 'u', password: 'password123' });
ok(r.ok && r.config.provider === 'aws-iot', 'provider alias mapping');

// --- SDK ---
const dom = new JSDOM('<!DOCTYPE html><body></body>', { url: 'https://host.example/' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.customElements = dom.window.customElements;
globalThis.CustomEvent = dom.window.CustomEvent;

const { RelayMarketClient } = await import('../plugin/relay-market-client.js');
const sdk = new RelayMarketClient({ mode: 'mock' });
ok((await sdk.listings()).length === 3, 'SDK mock listings');
const trial = await sdk.testConnection({ host: 'demo.example.com', port: 8883, tls: true });
ok(trial.ok, 'SDK mock trial ok');
const trialFail = await sdk.testConnection({ host: 'fail.example.com', port: 8883, tls: true });
ok(!trialFail.ok, 'SDK mock trial fail simulated');
const created = await sdk.createListing({
  title: 'SDK 上架', region: 'TW', price: 80,
  config: 'host=sdk.example.com\nusername=u\npassword=password123',
});
ok(created.id.startsWith('svc-custom-') && (await sdk.listings()).length === 4, 'SDK createListing from raw paste');
await assert.rejects(() => sdk.createListing({ title: 'x', price: 1, config: { host: '' } }), /格式錯誤/);
pass += 1; console.log('ok - SDK createListing rejects invalid config');

// --- Web Component DOM flow: sell form validate -> trial -> submit ---
await import('../plugin/relay-market.js');
document.body.innerHTML = '<relay-market mode="mock"></relay-market>';
const el = document.querySelector('relay-market');
await sleep(50);
ok(el.shadowRoot.innerHTML.includes('上架列表'), 'component renders tabs');
ok(el.shadowRoot.innerHTML.includes('台灣節點加工服務'), 'component renders listings');

const listingEvents = [];
el.addEventListener('relay-market:listing', (e) => listingEvents.push(e.detail));

el.shadowRoot.querySelector('[data-tab="sell"]').click();
ok(el.shadowRoot.innerHTML.includes('賣家上架'), 'sell tab renders');
const setField = (name, value) => {
  const input = el.shadowRoot.querySelector('[data-field="' + name + '"]');
  input.value = value;
  input.dispatchEvent(new dom.window.Event('input', { bubbles: true }));
};
setField('title', '我的節點服務');
setField('host', 'my-node.example.com');
setField('username', 'seller1');
setField('password', 'password123');
el.shadowRoot.querySelector('[data-action="validate"]').click();
ok(el.shadowRoot.innerHTML.includes('格式檢查通過'), 'validate shows normalized preview');
ok(!el.shadowRoot.innerHTML.includes('password123'), 'password not rendered in preview');
ok(el.shadowRoot.querySelector('[data-action="submit"]').disabled, 'submit disabled before trial');

el.shadowRoot.querySelector('[data-action="trial"]').click();
await sleep(1000);
ok(el.shadowRoot.innerHTML.includes('試連成功'), 'trial success status shown');
ok(!el.shadowRoot.querySelector('[data-action="submit"]').disabled, 'submit enabled after trial');

el.shadowRoot.querySelector('[data-action="submit"]').click();
await sleep(100);
ok(listingEvents.length === 1 && listingEvents[0].title === '我的節點服務', 'listing event emitted');
ok(el.shadowRoot.innerHTML.includes('我的節點服務'), 'new listing appears in market list');

// paste import path with invalid content shows errors
el.shadowRoot.querySelector('[data-tab="sell"]').click();
el.shadowRoot.querySelector('[data-method="paste"]').click();
setField('paste', '{"host":"bad host"}');
el.shadowRoot.querySelector('[data-action="validate"]').click();
ok(el.shadowRoot.innerHTML.includes('host 格式不正確'), 'paste import error提示');

console.log('\n' + pass + ' passed');

// --- ApiAdapter: buy polls to closed, refund endpoint, backend error message ---
const { ApiAdapter } = await import('../plugin/src/api-adapter.js');
let pollCount = 0;
globalThis.fetch = async (url, opts = {}) => {
  const path = new URL(url).pathname;
  const json = (body, status = 200) => ({ ok: status < 300, status, json: async () => body });
  if (path === '/api/marketplace/orders' && opts.method === 'POST')
    return json({ id: 'ord-api', state: 'escrow', step: '媒合中', attempt: 1 }, 201);
  if (path === '/api/marketplace/orders/ord-api') {
    pollCount += 1;
    return json({ id: 'ord-api', state: pollCount >= 2 ? 'closed' : 'active', step: '進行中', attempt: 1 });
  }
  if (path === '/api/marketplace/orders/ord-api/refund')
    return json({ id: 'ord-api', state: 'refunded', step: '已退款', attempt: 1 });
  return json({ error: 'not_found', message: '路徑不存在' }, 404);
};
const api = new ApiAdapter({ token: async () => 't' }, 'https://api.example');
const updates = [];
const bought = await api.buy({ id: 'svc-tw-01' }, (o) => updates.push(o.state));
ok(bought.state === 'closed' && updates.join(',') === 'escrow,active,closed', 'ApiAdapter buy polls order updates');
const refunded = await api.refund({ id: 'ord-api' }, () => {});
ok(refunded.state === 'refunded', 'ApiAdapter refund endpoint');
await assert.rejects(() => api.order('missing'), /路徑不存在/);
pass += 1; console.log('ok - ApiAdapter surfaces backend message');

console.log('api adapter total ' + pass + ' passed');
