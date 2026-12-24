/*
 * relay-market Web Component plugin (PoC)
 * Usage:
 *   <script src="relay-market.js"></script>
 *   <relay-market mode="mock"></relay-market>
 *   <relay-market mode="api" api-base="https://api.example.com"></relay-market>
 * Host integration (set as JS properties):
 *   el.tokenProvider = async () => 'host-member-token';
 *   el.wallet = { charge: async (amount, orderId) => true,
 *                 refund: async (amount, orderId) => true };
 *   el.addEventListener('relay-market:order', e => console.log(e.detail));
 * Theme via CSS variables on the element:
 *   --rm-accent, --rm-bg, --rm-surface, --rm-text, --rm-muted, --rm-border, --rm-radius
 */
(function () {
  'use strict';
  if (customElements.get('relay-market')) return;

  var MOCK_LISTINGS = [
    { id: 'svc-tw-01', title: '台灣節點加工服務', region: 'TW', price: 100, unit: '次媒合',
      desc: '請求加工與回應加工，單次媒合、持續 session、多筆交易。', seller: 'seller-8f2', rating: 4.9, online: true },
    { id: 'svc-jp-01', title: '日本節點加工服務', region: 'JP', price: 150, unit: '次媒合',
      desc: '低延遲加工服務，適合即時查詢類請求。', seller: 'seller-3a1', rating: 4.8, online: true },
    { id: 'svc-sg-01', title: '新加坡節點加工服務', region: 'SG', price: 120, unit: '次媒合',
      desc: '東南亞節點，賣家目前離線（演示逾時退款用）。', seller: 'seller-9c7', rating: 4.6, online: false }
  ];

  function MockAdapter(host) {
    this.host = host;
    this.balance = 1000;
    this.orders = [];
    this.seq = 0;
  }
  MockAdapter.prototype.listings = function () { return Promise.resolve(MOCK_LISTINGS.slice()); };
  MockAdapter.prototype.account = function () {
    return Promise.resolve({ balance: this.balance, escrow: this.orders.filter(function (o) { return o.state === 'escrow'; }).reduce(function (s, o) { return s + o.price; }, 0) });
  };
  MockAdapter.prototype.ordersList = function () { return Promise.resolve(this.orders.slice()); };
  MockAdapter.prototype.buy = function (listing, onUpdate) {
    var self = this;
    var order = { id: 'ord-' + (++this.seq), title: listing.title, price: listing.price,
      state: 'escrow', step: '付款託管中', attempt: 1, created: new Date().toLocaleTimeString() };
    this.orders.unshift(order);
    return this.host.charge(listing.price, order.id).then(function (ok) {
      if (!ok) { order.state = 'failed'; order.step = '宿主錢包扣款失敗'; onUpdate(order); return order; }
      self.balance -= listing.price;
      onUpdate(order);
      self._advance(order, listing, onUpdate);
      return order;
    });
  };
  MockAdapter.prototype._advance = function (order, listing, onUpdate) {
    var self = this;
    var steps = listing.online
      ? ['媒合中', '雙方確認身分', '連線交握中', '媒合完成，session 進行中']
      : ['媒合中', '等待賣家回應'];
    var i = 0;
    order._timer = setInterval(function () {
      if (i < steps.length) { order.step = steps[i++]; onUpdate(order); return; }
      clearInterval(order._timer);
      if (listing.online) {
        order.state = 'active'; order.step = '媒合完成，session 進行中（演示 3 秒後結算）'; onUpdate(order);
        setTimeout(function () {
          order.state = 'closed'; order.step = '已結算：賣家 90% / 平台 10%'; onUpdate(order);
        }, 3000);
      } else {
        order.state = 'timeout'; order.step = '限時未完成交握，可按「重送」或等待自動退款'; onUpdate(order);
        order._refundTimer = setTimeout(function () { self.refund(order, onUpdate); }, 8000);
      }
    }, 900);
  };
  MockAdapter.prototype.resend = function (order, onUpdate) {
    if (order.state !== 'timeout' || order.attempt >= 3) return Promise.resolve(order);
    clearTimeout(order._refundTimer);
    order.attempt += 1;
    order.state = 'escrow';
    order.step = '已重送（第 ' + order.attempt + ' 次），重新媒合中';
    onUpdate(order);
    var self = this;
    setTimeout(function () {
      order.state = 'active'; order.step = '媒合完成，session 進行中（演示 3 秒後結算）'; onUpdate(order);
      setTimeout(function () { order.state = 'closed'; order.step = '已結算：賣家 90% / 平台 10%'; onUpdate(order); }, 3000);
    }, 1800);
    return Promise.resolve(order);
  };
  MockAdapter.prototype.refund = function (order, onUpdate) {
    var self = this;
    if (order.state === 'refunded') return Promise.resolve(order);
    clearTimeout(order._refundTimer);
    return this.host.refund(order.price, order.id).then(function () {
      self.balance += order.price;
      order.state = 'refunded'; order.step = '已退款至帳戶餘額，下次購買優先扣抵';
      onUpdate(order);
      return order;
    });
  };

  function ApiAdapter(host, base) { this.host = host; this.base = (base || '').replace(/\/$/, ''); }
  ApiAdapter.prototype._req = function (path, opts) {
    var self = this;
    return this.host.token().then(function (token) {
      return fetch(self.base + path, Object.assign({}, opts || {}, {
        headers: Object.assign({ 'Content-Type': 'application/json' },
          token ? { Authorization: 'Bearer ' + token } : {}, (opts && opts.headers) || {})
      }));
    }).then(function (r) {
      if (!r.ok) throw new Error('API ' + r.status);
      return r.json();
    });
  };
  ApiAdapter.prototype.listings = function () { return this._req('/api/marketplace/listings'); };
  ApiAdapter.prototype.account = function () { return this._req('/api/marketplace/account'); };
  ApiAdapter.prototype.ordersList = function () { return this._req('/api/marketplace/orders'); };
  ApiAdapter.prototype.buy = function (listing) {
    return this._req('/api/marketplace/orders', { method: 'POST', body: JSON.stringify({ listing_id: listing.id }) });
  };
  ApiAdapter.prototype.resend = function (order) {
    return this._req('/api/marketplace/orders/' + encodeURIComponent(order.id) + '/resend', { method: 'POST' });
  };
  ApiAdapter.prototype.refund = function () { return Promise.reject(new Error('退款由後端逾時自動處理')); };

  var CSS = [
    ':host{display:block;font-family:system-ui,-apple-system,"Noto Sans TC",sans-serif;color:var(--rm-text,#1c2430)}',
    '.wrap{background:var(--rm-bg,#f7f8fa);border:1px solid var(--rm-border,#dfe3ea);border-radius:var(--rm-radius,12px);padding:16px}',
    'h2{margin:0 0 4px;font-size:18px}.sub{color:var(--rm-muted,#667085);font-size:13px;margin-bottom:12px}',
    '.tabs{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}',
    'button{cursor:pointer;border:1px solid var(--rm-border,#dfe3ea);background:var(--rm-surface,#fff);color:inherit;border-radius:8px;padding:7px 14px;font-size:14px}',
    'button.primary{background:var(--rm-accent,#4f46e5);border-color:var(--rm-accent,#4f46e5);color:#fff}',
    'button.on{background:var(--rm-accent,#4f46e5);color:#fff;border-color:var(--rm-accent,#4f46e5)}',
    'button:disabled{opacity:.5;cursor:not-allowed}',
    '.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}',
    '.card{background:var(--rm-surface,#fff);border:1px solid var(--rm-border,#dfe3ea);border-radius:var(--rm-radius,12px);padding:14px}',
    '.card h3{margin:0 0 6px;font-size:15px}.meta{color:var(--rm-muted,#667085);font-size:12px}',
    '.price{font-size:20px;font-weight:700;margin:8px 0}.price small{font-size:12px;color:var(--rm-muted,#667085);font-weight:400}',
    '.badge{display:inline-block;font-size:11px;padding:2px 8px;border-radius:99px;background:#e6f4ea;color:#137333}',
    '.badge.off{background:#fce8e6;color:#a50e0e}',
    '.detail{background:var(--rm-surface,#fff);border:1px solid var(--rm-border,#dfe3ea);border-radius:var(--rm-radius,12px);padding:16px;margin-top:12px}',
    '.row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--rm-border,#dfe3ea);flex-wrap:wrap}',
    '.state{font-weight:600}.err{color:#a50e0e}.empty{color:var(--rm-muted,#667085);padding:16px 0}'
  ].join('\n');

  class RelayMarket extends HTMLElement {
    static get observedAttributes() { return ['mode', 'api-base']; }
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.tokenProvider = null;
      this.wallet = null;
      this._tab = 'market';
      this._listings = [];
      this._orders = [];
      this._account = { balance: 0, escrow: 0 };
      this._selected = null;
      this._error = '';
    }
    connectedCallback() { this._init(); }
    attributeChangedCallback() { if (this.isConnected) this._init(); }
    _host() {
      var self = this;
      return {
        token: function () { return self.tokenProvider ? Promise.resolve(self.tokenProvider()) : Promise.resolve(null); },
        charge: function (amount, orderId) {
          return self.wallet && self.wallet.charge ? Promise.resolve(self.wallet.charge(amount, orderId)) : Promise.resolve(true);
        },
        refund: function (amount, orderId) {
          return self.wallet && self.wallet.refund ? Promise.resolve(self.wallet.refund(amount, orderId)) : Promise.resolve(true);
        }
      };
    }
    _init() {
      var mode = this.getAttribute('mode') || 'mock';
      this._adapter = mode === 'api'
        ? new ApiAdapter(this._host(), this.getAttribute('api-base') || '')
        : new MockAdapter(this._host());
      this._refresh();
    }
    _emit(name, detail) {
      this.dispatchEvent(new CustomEvent('relay-market:' + name, { detail: detail, bubbles: true, composed: true }));
    }
    _refresh() {
      var self = this;
      Promise.all([this._adapter.listings(), this._adapter.account(), this._adapter.ordersList()])
        .then(function (r) {
          self._listings = Array.isArray(r[0]) ? r[0] : (r[0].listings || []);
          self._account = r[1];
          self._orders = Array.isArray(r[2]) ? r[2] : (r[2].orders || []);
          self._error = '';
          self._render();
        })
        .catch(function (e) { self._error = String(e.message || e); self._render(); });
    }
    _onOrderUpdate(order) {
      this._emit('order', { id: order.id, state: order.state, step: order.step });
      var self = this;
      this._adapter.account().then(function (a) { self._account = a; self._render(); });
      this._render();
    }
    _buy(listing) {
      var self = this;
      this._tab = 'orders';
      this._adapter.buy(listing, function (o) { self._onOrderUpdate(o); })
        .then(function () { self._refresh(); })
        .catch(function (e) { self._error = String(e.message || e); self._render(); });
      this._render();
    }
    _esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    _render() {
      var self = this;
      var mode = this.getAttribute('mode') || 'mock';
      var html = '<style>' + CSS + '</style><div class="wrap">';
      html += '<h2>媒合專區</h2><div class="sub">匿名撮合 · 付款託管 · 逾時自動退款至帳戶餘額'
        + (mode === 'mock' ? '（演示模式，資料在本機模擬）' : '') + '</div>';
      html += '<div class="tabs">'
        + ['market', 'orders', 'account'].map(function (t) {
            var label = { market: '上架列表', orders: '我的訂單', account: '帳戶餘額' }[t];
            return '<button data-tab="' + t + '" class="' + (self._tab === t ? 'on' : '') + '">' + label + '</button>';
          }).join('') + '</div>';
      if (this._error) html += '<div class="err">載入失敗：' + this._esc(this._error) + '</div>';

      if (this._tab === 'market') {
        html += '<div class="grid">' + this._listings.map(function (l) {
          return '<div class="card"><h3>' + self._esc(l.title) + '</h3>'
            + '<span class="badge' + (l.online ? '' : ' off') + '">' + (l.online ? '賣家在線' : '賣家離線') + '</span>'
            + '<div class="meta" style="margin-top:6px">' + self._esc(l.region) + ' · ' + self._esc(l.seller)
            + ' · 評分 ' + self._esc(l.rating) + '</div>'
            + '<div class="price">NT$' + self._esc(l.price) + ' <small>/ ' + self._esc(l.unit || '次媒合') + '</small></div>'
            + '<button data-detail="' + self._esc(l.id) + '">查看詳情</button></div>';
        }).join('') + '</div>';
        if (this._selected) {
          var l = this._selected;
          html += '<div class="detail"><h3>' + self._esc(l.title) + '</h3><p>' + self._esc(l.desc) + '</p>'
            + '<p class="meta">流程：付款託管 → 媒合確認 → 連線交握 → session 進行 → 結算。'
            + '限時未完成交握自動作廢，退款回帳戶餘額；也可按重送重新媒合（上限 3 次）。</p>'
            + '<button class="primary" data-buy="' + self._esc(l.id) + '">購買 NT$' + self._esc(l.price) + '</button></div>';
        }
      } else if (this._tab === 'orders') {
        if (!this._orders.length) html += '<div class="empty">尚無訂單，先到上架列表購買。</div>';
        html += this._orders.map(function (o) {
          return '<div class="row"><div><div class="state">' + self._esc(o.title) + '</div>'
            + '<div class="meta">' + self._esc(o.id) + ' · NT$' + self._esc(o.price) + ' · ' + self._esc(o.created || '') + '</div>'
            + '<div>' + self._esc(o.step || o.state) + '</div></div>'
            + '<div>' + (o.state === 'timeout'
                ? '<button data-resend="' + self._esc(o.id) + '">重送</button> '
                  + '<button data-refund="' + self._esc(o.id) + '">立即退款</button>'
                : '') + '</div></div>';
        }).join('');
      } else {
        html += '<div class="row"><span>帳戶餘額</span><span class="state">NT$' + this._esc(this._account.balance) + '</span></div>'
          + '<div class="row"><span>託管中</span><span>NT$' + this._esc(this._account.escrow || 0) + '</span></div>'
          + '<p class="meta">退款回帳戶餘額，下次購買優先扣抵。儲值與提領由宿主商城處理。</p>';
      }
      html += '</div>';
      this.shadowRoot.innerHTML = html;

      this.shadowRoot.querySelectorAll('[data-tab]').forEach(function (b) {
        b.addEventListener('click', function () { self._tab = b.getAttribute('data-tab'); self._render(); });
      });
      this.shadowRoot.querySelectorAll('[data-detail]').forEach(function (b) {
        b.addEventListener('click', function () {
          self._selected = self._listings.filter(function (x) { return x.id === b.getAttribute('data-detail'); })[0];
          self._render();
        });
      });
      this.shadowRoot.querySelectorAll('[data-buy]').forEach(function (b) {
        b.addEventListener('click', function () {
          self._buy(self._listings.filter(function (x) { return x.id === b.getAttribute('data-buy'); })[0]);
        });
      });
      this.shadowRoot.querySelectorAll('[data-resend]').forEach(function (b) {
        b.addEventListener('click', function () {
          var o = self._orders.filter(function (x) { return x.id === b.getAttribute('data-resend'); })[0];
          self._adapter.resend(o, function (u) { self._onOrderUpdate(u); });
        });
      });
      this.shadowRoot.querySelectorAll('[data-refund]').forEach(function (b) {
        b.addEventListener('click', function () {
          var o = self._orders.filter(function (x) { return x.id === b.getAttribute('data-refund'); })[0];
          self._adapter.refund(o, function (u) { self._onOrderUpdate(u); });
        });
      });
    }
  }
  customElements.define('relay-market', RelayMarket);
})();
