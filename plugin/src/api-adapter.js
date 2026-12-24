// API data adapter: talks to relay-market-api over HTTPS only.
// Single responsibility: HTTP transport + endpoint mapping. No DOM.

export class ApiAdapter {
  constructor(host, base) {
    this.host = host;
    this.base = String(base || '').replace(/\/$/, '');
  }

  async _req(path, opts) {
    const token = await this.host.token();
    const res = await fetch(this.base + path, Object.assign({}, opts || {}, {
      headers: Object.assign(
        { 'Content-Type': 'application/json' },
        token ? { Authorization: 'Bearer ' + token } : {},
        (opts && opts.headers) || {}),
    }));
    if (!res.ok) {
      let detail = '';
      try { detail = (await res.json()).error || ''; } catch (e) { /* ignore */ }
      throw new Error('API ' + res.status + (detail ? '：' + detail : ''));
    }
    return res.json();
  }

  listings() { return this._req('/api/marketplace/listings'); }
  account() { return this._req('/api/marketplace/account'); }
  ordersList() { return this._req('/api/marketplace/orders'); }
  buy(listing) {
    return this._req('/api/marketplace/orders', {
      method: 'POST', body: JSON.stringify({ listing_id: listing.id }),
    });
  }
  resend(order) {
    return this._req('/api/marketplace/orders/' + encodeURIComponent(order.id) + '/resend', { method: 'POST' });
  }
  refund() { return Promise.reject(new Error('退款由後端逾時自動處理')); }

  // Seller listing: config is validated/normalized client-side first, then the
  // backend trial-connects before the listing may be presented.
  validateConfig(config) {
    return this._req('/api/marketplace/listings/validate-config', {
      method: 'POST', body: JSON.stringify({ config }),
    });
  }
  testConnection(config) {
    return this._req('/api/marketplace/listings/test-connection', {
      method: 'POST', body: JSON.stringify({ config }),
    });
  }
  createListing(data) {
    return this._req('/api/marketplace/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: data.title, region: data.region, price: data.price,
        desc: data.desc, config: data.config,
      }),
    });
  }
}
