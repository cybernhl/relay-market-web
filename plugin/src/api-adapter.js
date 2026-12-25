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
      try { const body = await res.json(); detail = body.message || body.error || ''; } catch (e) { /* ignore */ }
      throw new Error('API ' + res.status + (detail ? '：' + detail : ''));
    }
    return res.json();
  }

  listings() { return this._req('/api/marketplace/listings'); }
  account() { return this._req('/api/marketplace/account'); }
  ordersList() { return this._req('/api/marketplace/orders'); }
  sellerOrders() { return this._req('/api/marketplace/seller/orders'); }
  order(id) { return this._req('/api/marketplace/orders/' + encodeURIComponent(id)); }

  async _poll(order, onUpdate) {
    let current = order;
    if (onUpdate) onUpdate(current);
    // 後端狀態由時間推進；輪詢到終態，或 timeout 後停下讓使用者重送/退款。
    for (let i = 0; i < 150 && !['closed', 'refunded', 'timeout'].includes(current.state); i += 1) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      current = await this.order(current.id);
      if (onUpdate) onUpdate(current);
    }
    return current;
  }

  async buy(listing, onUpdate) {
    const order = await this._req('/api/marketplace/orders', {
      method: 'POST', body: JSON.stringify({ listing_id: listing.id, dispatch: true }),
    });
    return this._poll(order, onUpdate);
  }
  async resend(order, onUpdate) {
    const resent = await this._req('/api/marketplace/orders/' + encodeURIComponent(order.id) + '/resend', { method: 'POST' });
    return this._poll(resent, onUpdate);
  }
  async refund(order, onUpdate) {
    const refunded = await this._req('/api/marketplace/orders/' + encodeURIComponent(order.id) + '/refund', { method: 'POST' });
    if (onUpdate) onUpdate(refunded);
    return refunded;
  }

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
