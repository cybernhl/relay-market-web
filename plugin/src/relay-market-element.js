// <relay-market> custom element: shell, tab routing, event binding.
// Single responsibility: orchestrate views + adapter. Rendering details live
// in views.js / sell-form.js, data in mock-adapter.js / api-adapter.js,
// format checking in normalize.js.

import { CSS } from './styles.js';
import { marketView, ordersView, accountView, esc } from './views.js';
import { sellFormView, emptySellState, sellInputFromState } from './sell-form.js';
import { normalizeNodeConfig } from './normalize.js';
import { MockAdapter } from './mock-adapter.js';
import { ApiAdapter } from './api-adapter.js';

const TABS = [['market', '上架列表'], ['sell', '賣家上架'], ['orders', '我的訂單'], ['seller-orders', '賣家訂單'], ['account', '帳戶餘額']];

export class RelayMarket extends HTMLElement {
  static get observedAttributes() { return ['mode', 'api-base']; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.tokenProvider = null;
    this.wallet = null;
    this._tab = 'market';
    this._listings = [];
    this._orders = [];
    this._sellerOrders = [];
    this._account = { balance: 0, escrow: 0 };
    this._selected = null;
    this._error = '';
    this._sell = emptySellState();
  }

  connectedCallback() { this._init(); }
  attributeChangedCallback() { if (this.isConnected) this._init(); }

  _host() {
    return {
      token: () => (this.tokenProvider ? Promise.resolve(this.tokenProvider()) : Promise.resolve(null)),
      charge: (amount, orderId) => (this.wallet && this.wallet.charge
        ? Promise.resolve(this.wallet.charge(amount, orderId)) : Promise.resolve(true)),
      refund: (amount, orderId) => (this.wallet && this.wallet.refund
        ? Promise.resolve(this.wallet.refund(amount, orderId)) : Promise.resolve(true)),
    };
  }

  _init() {
    const mode = this.getAttribute('mode') || 'mock';
    this._adapter = mode === 'api'
      ? new ApiAdapter(this._host(), this.getAttribute('api-base') || '')
      : new MockAdapter(this._host());
    this._refresh();
  }

  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent('relay-market:' + name, { detail, bubbles: true, composed: true }));
  }

  async _refresh() {
    try {
      const [listings, account, orders, sellerOrders] = await Promise.all([
        this._adapter.listings(), this._adapter.account(), this._adapter.ordersList(),
        this._adapter.sellerOrders ? this._adapter.sellerOrders().catch(() => []) : Promise.resolve([])]);
      this._listings = Array.isArray(listings) ? listings : (listings.listings || []);
      this._account = account;
      this._orders = Array.isArray(orders) ? orders : (orders.orders || []);
      this._sellerOrders = Array.isArray(sellerOrders) ? sellerOrders : [];
      this._error = '';
    } catch (e) {
      this._error = String(e.message || e);
    }
    this._render();
  }

  _onOrderUpdate(order) {
    const i = this._orders.findIndex((o) => o.id === order.id);
    if (i >= 0) this._orders[i] = Object.assign({}, this._orders[i], order);
    else this._orders.unshift(order);
    this._emit('order', { id: order.id, state: order.state, step: order.step });
    this._adapter.account().then((a) => { this._account = a; this._render(); });
    this._render();
  }

  async _buy(listing) {
    this._tab = 'orders';
    this._render();
    try {
      await this._adapter.buy(listing, (o) => this._onOrderUpdate(o));
      await this._refresh();
    } catch (e) {
      this._error = String(e.message || e);
      this._render();
    }
  }

  // --- seller listing flow: validate -> trial -> submit ---
  _validateSell() {
    const s = this._sell;
    s.result = normalizeNodeConfig(sellInputFromState(s));
    s.trial = 'idle';
    s.trialMessage = '';
    s.notice = '';
    this._emit('config-validated', { ok: s.result.ok, errors: s.result.errors, warnings: s.result.warnings });
    this._render();
    return s.result;
  }

  async _trialSell() {
    const s = this._sell;
    if (!s.result || !s.result.ok) this._validateSell();
    if (!s.result.ok) return;
    s.trial = 'testing';
    this._render();
    try {
      const r = await this._adapter.testConnection(s.result.config);
      s.trial = r.ok ? 'ok' : 'fail';
      s.trialMessage = r.message || (r.ok ? '試連成功' : '試連失敗');
    } catch (e) {
      s.trial = 'fail';
      s.trialMessage = '試連失敗：' + String(e.message || e);
    }
    this._emit('config-tested', { ok: s.trial === 'ok', message: s.trialMessage });
    this._render();
  }

  async _submitSell() {
    const s = this._sell;
    if (!s.title.trim()) { s.result = { ok: false, errors: ['缺少服務名稱'], warnings: [], preview: null }; this._render(); return; }
    if (!(Number(s.price) > 0)) { s.result = { ok: false, errors: ['價格必須大於 0'], warnings: [], preview: null }; this._render(); return; }
    if (s.trial !== 'ok' || !s.result || !s.result.ok) return;
    s.submitting = true;
    this._render();
    try {
      const listing = await this._adapter.createListing({
        title: s.title.trim(), region: s.region.trim() || 'TW',
        price: Number(s.price), desc: s.desc.trim(), config: s.result.config,
      });
      // Secret hygiene: drop password/paste from form state after submit.
      const notice = '上架成功：' + listing.title + '（' + listing.id + '）已出現在上架列表';
      this._sell = emptySellState();
      this._sell.notice = notice;
      this._emit('listing', { id: listing.id, title: listing.title, price: listing.price });
      await this._refresh();
      this._tab = 'market';
      this._render();
    } catch (e) {
      s.submitting = false;
      s.trial = 'fail';
      s.trialMessage = '上架失敗：' + String(e.message || e);
      this._render();
    }
  }

  _bindSellForm() {
    const s = this._sell;
    const root = this.shadowRoot;
    root.querySelectorAll('[data-method]').forEach((b) => {
      b.addEventListener('click', () => {
        s.method = b.getAttribute('data-method');
        s.result = null; s.trial = 'idle'; s.trialMessage = '';
        this._render();
      });
    });
    root.querySelectorAll('[data-field]').forEach((input) => {
      const field = input.getAttribute('data-field');
      if (field === 'file') {
        input.addEventListener('change', async () => {
          const file = input.files && input.files[0];
          if (!file) return;
          s.fileName = file.name;
          s.paste = await file.text();
          s.result = null; s.trial = 'idle';
          this._validateSell();
        });
        return;
      }
      input.addEventListener('input', () => {
        let v = input.value;
        if (field === 'tls') v = v === 'true';
        if (field === 'port' || field === 'price') v = Number(v);
        s[field] = v;
        // Any config edit invalidates previous validation/trial.
        if (['provider', 'host', 'port', 'tls', 'username', 'password', 'paste'].includes(field)) {
          s.result = null; s.trial = 'idle'; s.trialMessage = '';
        }
      });
    });
    const actions = { validate: () => this._validateSell(), trial: () => this._trialSell(), submit: () => this._submitSell() };
    root.querySelectorAll('[data-action]').forEach((b) => {
      b.addEventListener('click', () => actions[b.getAttribute('data-action')]());
    });
  }

  _render() {
    const mode = this.getAttribute('mode') || 'mock';
    let html = '<style>' + CSS + '</style><div class="wrap">';
    html += '<div class="head"><div><h2>媒合專區</h2><div class="sub">匿名撮合 · 付款託管 · 逾時自動退款至帳戶餘額'
      + (mode === 'mock' ? '（演示模式，資料在本機模擬）' : '') + '</div></div>'
      + '<span class="balance-pill">餘額 <b>NT$' + esc(this._account.balance) + '</b></span></div>';
    html += '<div class="tabs">' + TABS.map(([t, label]) =>
      '<button data-tab="' + t + '" class="' + (this._tab === t ? 'on' : '') + '">' + label + '</button>').join('') + '</div>';
    if (this._error) html += '<div class="alert">載入失敗：' + esc(this._error) + '</div>';

    if (this._tab === 'market') html += marketView(this._listings, this._selected);
    else if (this._tab === 'sell') html += sellFormView(this._sell);
    else if (this._tab === 'orders') html += ordersView(this._orders);
    else if (this._tab === 'seller-orders') html += ordersView(this._sellerOrders);
    else html += accountView(this._account);
    html += '</div>';
    this.shadowRoot.innerHTML = html;

    const root = this.shadowRoot;
    root.querySelectorAll('[data-tab]').forEach((b) => {
      b.addEventListener('click', () => { this._tab = b.getAttribute('data-tab'); this._render(); });
    });
    root.querySelectorAll('[data-detail]').forEach((b) => {
      b.addEventListener('click', () => {
        this._selected = this._listings.find((x) => x.id === b.getAttribute('data-detail'));
        this._render();
      });
    });
    root.querySelectorAll('[data-buy]').forEach((b) => {
      b.addEventListener('click', () => {
        this._buy(this._listings.find((x) => x.id === b.getAttribute('data-buy')));
      });
    });
    root.querySelectorAll('[data-resend]').forEach((b) => {
      b.addEventListener('click', () => {
        const o = this._orders.find((x) => x.id === b.getAttribute('data-resend'));
        this._adapter.resend(o, (u) => this._onOrderUpdate(u)).then(() => this._refresh()).catch((e) => { this._error = String(e.message || e); this._render(); });
      });
    });
    root.querySelectorAll('[data-refund]').forEach((b) => {
      b.addEventListener('click', () => {
        const o = this._orders.find((x) => x.id === b.getAttribute('data-refund'));
        this._adapter.refund(o, (u) => this._onOrderUpdate(u)).then(() => this._refresh()).catch((e) => { this._error = String(e.message || e); this._render(); });
      });
    });
    if (this._tab === 'sell') this._bindSellForm();
  }
}
