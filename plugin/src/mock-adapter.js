// Mock data adapter: in-browser simulation of the marketplace flow.
// Single responsibility: demo data + state transitions. No DOM, no network.

const SEED_LISTINGS = [
  { id: 'svc-tw-01', title: '台灣節點加工服務', region: 'TW', price: 100, unit: '次媒合',
    desc: '請求加工與回應加工，單次媒合、持續 session、多筆交易。', seller: 'seller-8f2', rating: 4.9, online: true },
  { id: 'svc-jp-01', title: '日本節點加工服務', region: 'JP', price: 150, unit: '次媒合',
    desc: '低延遲加工服務，適合即時查詢類請求。', seller: 'seller-3a1', rating: 4.8, online: true },
  { id: 'svc-sg-01', title: '新加坡節點加工服務', region: 'SG', price: 120, unit: '次媒合',
    desc: '東南亞節點，賣家目前離線（演示逾時退款用）。', seller: 'seller-9c7', rating: 4.6, online: false },
];

export class MockAdapter {
  constructor(host) {
    this.host = host;
    this.balance = 1000;
    this.listingsData = SEED_LISTINGS.map((l) => Object.assign({}, l));
    this.orders = [];
    this.seq = 0;
  }

  listings() { return Promise.resolve(this.listingsData.slice()); }
  account() {
    return Promise.resolve({
      balance: this.balance,
      escrow: this.orders.filter((o) => o.state === 'escrow').reduce((s, o) => s + o.price, 0),
    });
  }
  ordersList() { return Promise.resolve(this.orders.slice()); }
  sellerOrders() { return Promise.resolve([]); }

  // Trial connection (mock): host containing "fail" simulates an unreachable node.
  testConnection(config) {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (/fail|invalid/i.test(config.host)) {
          resolve({ ok: false, message: '試連失敗：無法連線到 ' + config.host + ':' + config.port + '（演示模擬）' });
        } else {
          resolve({ ok: true, message: '試連成功：' + config.host + ':' + config.port
            + (config.tls ? '（TLS）' : '（明文）') + '，延遲 ' + (120 + Math.floor(Math.random() * 200)) + 'ms（演示模擬）' });
        }
      }, 800);
    });
  }

  createListing(data) {
    const listing = {
      id: 'svc-custom-' + (++this.seq),
      title: data.title, region: data.region || 'TW', price: data.price,
      unit: '次媒合', desc: data.desc || '賣家自備節點加工服務。',
      seller: 'you', rating: '新賣家', online: true,
      provider: data.config.provider,
    };
    this.listingsData.unshift(listing);
    return Promise.resolve(listing);
  }

  buy(listing, onUpdate) {
    const order = { id: 'ord-' + (++this.seq), title: listing.title, price: listing.price,
      state: 'escrow', step: '付款託管中', attempt: 1, created: new Date().toLocaleTimeString() };
    this.orders.unshift(order);
    return this.host.charge(listing.price, order.id).then((ok) => {
      if (!ok) { order.state = 'failed'; order.step = '宿主錢包扣款失敗'; onUpdate(order); return order; }
      this.balance -= listing.price;
      onUpdate(order);
      this._advance(order, listing, onUpdate);
      return order;
    });
  }

  _advance(order, listing, onUpdate) {
    const steps = listing.online
      ? ['媒合中', '雙方確認身分', '連線交握中', '媒合完成，session 進行中']
      : ['媒合中', '等待賣家回應'];
    let i = 0;
    order._timer = setInterval(() => {
      if (i < steps.length) { order.step = steps[i++]; onUpdate(order); return; }
      clearInterval(order._timer);
      if (listing.online) {
        order.state = 'active'; order.step = '媒合完成，session 進行中（演示 3 秒後結算）'; onUpdate(order);
        setTimeout(() => {
          order.state = 'closed'; order.step = '已結算：賣家 90% / 平台 10%'; onUpdate(order);
        }, 3000);
      } else {
        order.state = 'timeout'; order.step = '限時未完成交握，可按「重送」或等待自動退款'; onUpdate(order);
        order._refundTimer = setTimeout(() => this.refund(order, onUpdate), 8000);
      }
    }, 900);
  }

  resend(order, onUpdate) {
    if (order.state !== 'timeout' || order.attempt >= 3) return Promise.resolve(order);
    clearTimeout(order._refundTimer);
    order.attempt += 1;
    order.state = 'escrow';
    order.step = '已重送（第 ' + order.attempt + ' 次），重新媒合中';
    onUpdate(order);
    setTimeout(() => {
      order.state = 'active'; order.step = '媒合完成，session 進行中（演示 3 秒後結算）'; onUpdate(order);
      setTimeout(() => { order.state = 'closed'; order.step = '已結算：賣家 90% / 平台 10%'; onUpdate(order); }, 3000);
    }, 1800);
    return Promise.resolve(order);
  }

  refund(order, onUpdate) {
    if (order.state === 'refunded') return Promise.resolve(order);
    clearTimeout(order._refundTimer);
    return this.host.refund(order.price, order.id).then(() => {
      this.balance += order.price;
      order.state = 'refunded'; order.step = '已退款至帳戶餘額，下次購買優先扣抵';
      onUpdate(order);
      return order;
    });
  }
}
