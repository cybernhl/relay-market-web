// Read-only views: listing grid/detail, orders, account.
// Single responsibility: render HTML strings from state. No state, no events
// (the element binds events after inserting the HTML).

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function marketView(listings, selected) {
  let html = '<div class="grid">' + listings.map((l) =>
    '<div class="card"><h3>' + esc(l.title) + '</h3>'
    + '<span class="badge' + (l.online ? '' : ' off') + '">' + (l.online ? '賣家在線' : '賣家離線') + '</span>'
    + '<div class="meta" style="margin-top:6px">' + esc(l.region) + ' · ' + esc(l.seller)
    + ' · 評分 ' + esc(l.rating) + '</div>'
    + '<div class="price">NT$' + esc(l.price) + ' <small>/ ' + esc(l.unit || '次媒合') + '</small></div>'
    + '<button data-detail="' + esc(l.id) + '">查看詳情</button></div>').join('') + '</div>';
  if (selected) {
    const l = selected;
    html += '<div class="detail"><h3>' + esc(l.title) + '</h3><p>' + esc(l.desc) + '</p>'
      + '<p class="meta">流程：付款託管 → 媒合確認 → 連線交握 → session 進行 → 結算。'
      + '限時未完成交握自動作廢，退款回帳戶餘額；也可按重送重新媒合（上限 3 次）。</p>'
      + '<button class="primary" data-buy="' + esc(l.id) + '">購買 NT$' + esc(l.price) + '</button></div>';
  }
  return html;
}

export function ordersView(orders) {
  if (!orders.length) return '<div class="empty">尚無訂單，先到上架列表購買。</div>';
  return orders.map((o) =>
    '<div class="row"><div><div class="state">' + esc(o.title) + '</div>'
    + '<div class="meta">' + esc(o.id) + ' · NT$' + esc(o.price) + ' · ' + esc(o.created || '') + '</div>'
    + '<div>' + esc(o.step || o.state) + '</div></div>'
    + '<div>' + (o.state === 'timeout'
      ? '<button data-resend="' + esc(o.id) + '">重送</button> '
        + '<button data-refund="' + esc(o.id) + '">立即退款</button>'
      : '') + '</div></div>').join('');
}

export function accountView(account) {
  return '<div class="row"><span>帳戶餘額</span><span class="state">NT$' + esc(account.balance) + '</span></div>'
    + '<div class="row"><span>託管中</span><span>NT$' + esc(account.escrow || 0) + '</span></div>'
    + '<p class="meta">退款回帳戶餘額，下次購買優先扣抵。儲值與提領由宿主商城處理。</p>';
}
