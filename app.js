// Frontend: only calls backend HTTP API. No broker/DB access, no secrets.
const API_BASE = window.RELAY_API_BASE || "http://127.0.0.1:18082";

async function getJSON(path) {
  const r = await fetch(API_BASE + path);
  if (!r.ok) throw new Error(path + " -> " + r.status);
  return r.json();
}

function show(id, obj) {
  document.getElementById(id).textContent = JSON.stringify(obj, null, 2);
}

async function refresh() {
  try {
    show("session", await getJSON("/api/sessions/current"));
    const { orders } = await getJSON("/api/orders");
    document.getElementById("orders").innerHTML = orders.length
      ? "<table><tr><th>match</th><th>client</th><th>server</th><th>state</th><th>freeze</th><th>end</th></tr>" +
        orders.map(o => `<tr><td>${o.match_id}</td><td>${o.client_id}</td><td>${o.server_id}</td>` +
                        `<td>${o.state}</td><td>${o.freeze}</td><td>${o.end_reason || ""}</td></tr>`).join("") +
        "</table>"
      : "尚無訂單";
    show("credits", await getJSON("/api/credits"));
    show("settlements", await getJSON("/api/settlements"));
    show("strikes", await getJSON("/api/strikes"));
  } catch (e) {
    show("session", { error: String(e) });
  }
}

refresh();
setInterval(refresh, 3000);
