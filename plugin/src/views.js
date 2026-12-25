// Read-only views: listing grid/detail, orders, account.
// Single responsibility: render HTML strings from state. No state, no events
// (the element binds events after inserting the HTML).

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const STATE_BADGE = {
  closed: 'done', refunded: 'done', timeout: 'warn-b',
  active: '', session: '', matching: 'info', handshaking: 'info',
  paid: 'info', escrow: 'info', disputed: 'off',
};

function stars(rating) {
  const n = Math.round(Number(rating) || 0);
  return '<span class="stars">' + '★'.repeat(Math.min(5, Math.max(0, n)))
    + '☆'.repeat(5 - Math.min(5, Math.max(0, n))) + '</span>';
}

export function marketView(listings, selected) {
  if (!listings.length) return '<div class="empty">目前沒有上架商品，稍後再來看看。</div>';
  let html = '<div class="grid">' + listings.map((l) =>
    '<div class="card"><div class="card-top"><span class="chip">' + esc(l.region) + '</span>'
    + '<span class="badge' + (l.online ? '' : ' off') + '">' + (l.online ? '賣家在線' : '賣家離線') + '</span></div>'
    + '<h3>' + esc(l.title) + '</h3>'
    + '<div class="meta">賣家 ' + esc(l.seller) + ' · ' + stars(l.rating) + ' ' + esc(l.rating) + '</div>'
    + '<div class="spacer"></div>'
    + '<div class="price">NT$' + esc(l.price) + ' <small>/ ' + esc(l.unit || '次媒合') + '</small></div>'
    + '<button class="ghost" data-detail="' + esc(l.id) + '">查看詳情</button></div>').join('') + '</div>';
  if (selected) {
    const l = selected;
    html += '<div class="detail"><h3>' + esc(l.title) + '</h3><p>' + esc(l.desc) + '</p>'
      + '<div class="flow"><span>付款託管</span><span>媒合確認</span><span>連線交握</span>'
      + '<span>session 進行</span><span>結算</span></div>'
      + '<p class="meta">限時未完成交握自動作廢，退款回帳戶餘額；也可按重送重新媒合（上限 3 次）。</p>'
      + '<button class="primary" data-buy="' + esc(l.id) + '">購買 NT$' + esc(l.price) + '</button></div>';
  }
  return html;
}

export function ordersView(orders) {
  if (!orders.length) return '<div class="empty">尚無訂單，先到上架列表購買。</div>';
  return orders.map((o) =>
    '<div class="row"><div><div class="state">' + esc(o.title) + '</div>'
    + '<div class="meta">' + esc(o.id) + ' · NT$' + esc(o.price) + ' · ' + esc(o.created || '') + '</div>'
    + '<div style="margin-top:6px"><span class="badge ' + (STATE_BADGE[o.state] || 'info') + '">'
    + esc(o.step || o.state) + '</span></div>'
    + (o.pairing ? '<div class="meta" style="margin-top:6px">手機 SDK：買方 ' + esc(o.pairing.client.status)
      + ' / 賣方 ' + esc(o.pairing.server.status)
      + '（媒合通知已發送至雙手機；輔助配對碼 買方 ' + esc(o.pairing.client.code)
      + ' · 賣方 ' + esc(o.pairing.server.code) + '）</div>' : '')
    + '</div>'
    + '<div class="actions">' + (o.state === 'timeout'
      ? '<button class="primary" data-resend="' + esc(o.id) + '">重送</button>'
        + '<button class="ghost" data-refund="' + esc(o.id) + '">立即退款</button>'
      : '') + '</div></div>').join('');
}

export function accountView(account) {
  return '<div class="stats">'
    + '<div class="stat"><div class="label">帳戶餘額</div><div class="value">NT$' + esc(account.balance) + '</div></div>'
    + '<div class="stat alt"><div class="label">託管中</div><div class="value">NT$' + esc(account.escrow || 0) + '</div></div>'
    + '</div>'
    + '<p class="meta">退款回帳戶餘額，下次購買優先扣抵。儲值與提領由宿主商城處理。</p>';
}
