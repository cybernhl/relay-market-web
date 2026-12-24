// Marketplace frontend: only calls backend HTTP API. No broker/DB, no secrets.
const API_BASE = window.RELAY_API_BASE || "http://127.0.0.1:18082";
let listings = [];

async function api(path, method, body) {
  const r = await fetch(API_BASE + path, {
    method: method || "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const obj = await r.json();
  if (!r.ok) throw new Error(obj.error || (path + " -> " + r.status));
  return obj;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function updateTotal() {
  let total = 0;
  document.querySelectorAll(".pick:checked").forEach(cb => {
    const l = listings.find(x => x.listing_id === cb.value);
    if (l) total += l.price;
  });
  document.getElementById("total").textContent = total;
}

async function refresh() {
  try {
    listings = (await api("/api/marketplace/listings")).listings;
    document.getElementById("listings").innerHTML = listings.length
      ? listings.map(l =>
          `<label style="display:block"><input type="checkbox" class="pick" value="${l.listing_id}">
           <b>${esc(l.name)}</b> — ${l.price} 點 · 賣家 ${esc(l.seller_pseudonym)}
           · ${esc(l.state)} · 地區 ${esc(l.region || "-")} · 規格 ${esc(JSON.stringify(l.broker_spec))}
           · 加工 ${esc(JSON.stringify(l.capability))} · 席位 ${l.seats_available}/${l.seats_total}</label>`).join("")
      : "尚無商品，先上架。";
    document.querySelectorAll(".pick").forEach(cb => cb.onchange = updateTotal);
    updateTotal();

    const orders = (await api("/api/marketplace/orders")).shop_orders;
    document.getElementById("shopOrders").innerHTML = orders.length
      ? "<table><tr><th>訂單</th><th>買家</th><th>賣家</th><th>金額</th><th>狀態</th><th>match</th><th>放款/抽成/退款</th></tr>" +
        orders.map(o => `<tr><td>${o.shop_order_id}</td><td>${esc(o.buyer_pseudonym)}</td>
          <td>${esc(o.seller_pseudonym)}</td><td>${o.total}</td><td>${o.state} (attempt ${o.attempt || 1}, 重送 ${o.resend_count || 0})</td>
          <td>${o.match_id || ""}</td>
          <td>${o.seller_payout ?? ""}/${o.commission ?? ""}/${o.refund ?? ""}
          <button class="resend" data-order="${o.shop_order_id}">重送</button></td></tr>`).join("") +
        "</table>"
      : "尚無訂單";
    document.querySelectorAll(".resend").forEach(btn => btn.onclick = async () => {
      try {
        // 賣方離線未對接時重送：新 init+topic+密語，舊作廢，SDK 自動重接
        const r = await api(`/api/marketplace/orders/${btn.dataset.order}/resend`,
          "POST", { requested_by: document.getElementById("buyerId").value });
        document.getElementById("orderResult").textContent =
          "重送 attempt " + r.attempt + " state " + r.state;
      } catch (e) { alert("重送拒絕：" + e.message); }
      refresh();
    });
    const cbs = (await api("/api/marketplace/custom-backup")).custom_backups;
    document.getElementById("customBackups").innerHTML = cbs.length
      ? cbs.map(r => `<div>${esc(r.custom_backup_id)} ${esc(r.broker.host)}:${r.broker.port}
          驗證=${r.validated} 同意=${esc(r.consents.join(","))} 啟用=${r.enabled}
          <button class="cb-consent" data-id="${r.custom_backup_id}">我同意</button>
          <button class="cb-enable" data-id="${r.custom_backup_id}">啟用備援</button>
          <small>${esc(r.metadata_warning)}</small></div>`).join("")
      : "尚無自訂備援";
    document.querySelectorAll(".cb-consent").forEach(btn => btn.onclick = async () => {
      try { await api(`/api/marketplace/custom-backup/${btn.dataset.id}/consent`,
        "POST", { account_id: document.getElementById("cbProposer").value }); }
      catch (e) { alert("同意拒絕：" + e.message); } refresh(); });
    document.querySelectorAll(".cb-enable").forEach(btn => btn.onclick = async () => {
      try { await api(`/api/marketplace/custom-backup/${btn.dataset.id}/enable`, "POST", {}); }
      catch (e) { alert("啟用拒絕（須驗證+雙方同意）：" + e.message); } refresh(); });
    document.getElementById("credits").textContent =
      JSON.stringify(await api("/api/credits"), null, 2);
  } catch (e) {
    document.getElementById("listings").textContent = "錯誤：" + e.message;
  }
}

document.getElementById("createListing").onclick = async () => {
  try {
    await api("/api/marketplace/listings", "POST", {
      seller_id: document.getElementById("sellerId").value,
      name: document.getElementById("listingName").value,
      price: Number(document.getElementById("listingPrice").value),
      seats: Number(document.getElementById("listingSeats").value),
      capability: { tier: "full", max_payload_bytes: 262144, max_concurrent_txns: 8 },
      passphrase: document.getElementById("listingPassphrase").value || undefined,
      deposit_paid: true,
    });
    refresh();
  } catch (e) { alert(e.message); }
};

document.getElementById("placeOrder").onclick = async () => {
  const picked = [...document.querySelectorAll(".pick:checked")].map(cb => cb.value);
  if (!picked.length) { alert("請先勾選商品"); return; }
  try {
    const results = [];
    for (const listing_id of picked) {
      results.push(await api("/api/marketplace/orders", "POST", {
        buyer_id: document.getElementById("buyerId").value, listing_id, qty: 1,
      }));
    }
    document.getElementById("orderResult").textContent =
      JSON.stringify(results, null, 2);
    refresh();
  } catch (e) { alert(e.message); }
};

document.getElementById("cbPropose").onclick = async () => {
  try {
    await api("/api/marketplace/custom-backup", "POST", {
      proposer_id: document.getElementById("cbProposer").value,
      buyer_id: document.getElementById("cbBuyer").value,
      seller_id: document.getElementById("cbSeller").value,
      broker: { host: document.getElementById("cbHost").value,
        port: Number(document.getElementById("cbPort").value), tls: true,
        username: document.getElementById("cbUser").value,
        password: document.getElementById("cbPass").value },
    });
    refresh();
  } catch (e) { alert(e.message); }
};

document.getElementById("cbExport").onclick = async () => {
  const tpl = await api("/api/marketplace/backup-templates/export");
  const blob = new Blob([JSON.stringify(tpl, null, 2)],
                        { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "backup-init-templates.json";
  a.click();
};
document.getElementById("cbImport").onclick = async () => {
  try {
    const template = JSON.parse(
      document.getElementById("cbImportText").value);
    const r = await api("/api/marketplace/backup-templates/import", "POST", {
      template,
      proposer_id: document.getElementById("cbProposer").value,
      buyer_id: document.getElementById("cbBuyer").value,
      seller_id: document.getElementById("cbSeller").value,
    });
    document.getElementById("cbImportOut").textContent =
      JSON.stringify(r, null, 2);
    refresh();
  } catch (e) { alert("匯入拒絕：" + e.message); }
};

document.getElementById("seatTemplate").onclick = async () => {
  const seat = listings.length ? listings[0].seat_id : "seat-demo-1";
  const pkg = await api("/api/marketplace/seat-template?seat_id=" +
                        encodeURIComponent(seat));
  document.getElementById("seatOut").textContent =
    pkg.topic_prefix + "\n檔案：" + Object.keys(pkg.files).join(", ") +
    "\n\n" + pkg.files["README.txt"];
};

refresh();
setInterval(refresh, 3000);
