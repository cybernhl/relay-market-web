/*
 * RelayMarketClient — JS SDK for host integration.
 * Single responsibility: programmatic access to the marketplace for hosts
 * that build their own UI (the <relay-market> component is the ready-made UI).
 *
 *   import { RelayMarketClient } from './relay-market-client.js';
 *   const client = new RelayMarketClient({
 *     apiBase: 'https://api.example.com',
 *     tokenProvider: async () => 'host-member-token',
 *   });
 *   const listings = await client.listings();
 *   const check = RelayMarketClient.normalizeNodeConfig(pastedText);
 *   if (check.ok) await client.testConnection(check.config);
 *
 * mode: 'api' (default, HTTPS to relay-market-api) or 'mock' (in-browser demo).
 * Config format checking is shared with the component via src/normalize.js.
 */
import { normalizeNodeConfig } from './src/normalize.js';
import { MockAdapter } from './src/mock-adapter.js';
import { ApiAdapter } from './src/api-adapter.js';

export class RelayMarketClient {
  constructor(opts) {
    const o = opts || {};
    this.mode = o.mode || 'api';
    const host = {
      token: () => (o.tokenProvider ? Promise.resolve(o.tokenProvider()) : Promise.resolve(null)),
      charge: (amount, orderId) => (o.wallet && o.wallet.charge
        ? Promise.resolve(o.wallet.charge(amount, orderId)) : Promise.resolve(true)),
      refund: (amount, orderId) => (o.wallet && o.wallet.refund
        ? Promise.resolve(o.wallet.refund(amount, orderId)) : Promise.resolve(true)),
    };
    this._adapter = this.mode === 'mock'
      ? new MockAdapter(host)
      : new ApiAdapter(host, o.apiBase || '');
  }

  /** Format-check + re-format a node config (object / JSON / connection string / key=value). */
  static normalizeNodeConfig(input) { return normalizeNodeConfig(input); }
  normalizeNodeConfig(input) { return normalizeNodeConfig(input); }

  listings() { return this._adapter.listings(); }
  account() { return this._adapter.account(); }
  orders() { return this._adapter.ordersList(); }
  buy(listing, onUpdate) { return this._adapter.buy(listing, onUpdate || (() => {})); }
  resend(order, onUpdate) { return this._adapter.resend(order, onUpdate || (() => {})); }

  /** Trial-connect a normalized config; resolves {ok, message}. */
  testConnection(config) { return this._adapter.testConnection(config); }

  /**
   * Create a seller listing. Accepts raw config input (any supported format);
   * it is normalized first and rejected locally when the format is invalid.
   * Call testConnection() first — the backend re-verifies before presenting.
   */
  async createListing(data) {
    const check = normalizeNodeConfig(data.config);
    if (!check.ok) {
      const err = new Error('節點配置格式錯誤：' + check.errors.join('；'));
      err.validation = check;
      throw err;
    }
    return this._adapter.createListing(Object.assign({}, data, { config: check.config }));
  }
}

export { normalizeNodeConfig };
export default RelayMarketClient;
