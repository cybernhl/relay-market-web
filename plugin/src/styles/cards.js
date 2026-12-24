// Card styles: listing grid, detail, order rows, account stats.
export const CARDS_CSS = `
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(232px,1fr));gap:16px}
.card{background:var(--rm-surface,#fff);border:1px solid var(--rm-border,#e1e8f4);border-radius:var(--rm-radius,16px);padding:18px;box-shadow:0 6px 18px rgba(18,38,80,.06);transition:transform .16s ease,box-shadow .16s ease;display:flex;flex-direction:column}
.card:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(18,38,80,.13)}
.card-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.card h3{margin:0 0 6px;font-size:16px;line-height:1.45}
.meta{color:var(--rm-muted,#66738c);font-size:12px;line-height:1.7}
.stars{color:#f5a623;letter-spacing:1px}
.price{font-size:26px;font-weight:800;margin:14px 0 4px;color:var(--rm-accent,#123a6d)}
.price small{font-size:12px;color:var(--rm-muted,#66738c);font-weight:500}
.card .spacer{flex:1}
.card button{margin-top:14px;width:100%}
.detail{background:var(--rm-surface,#fff);border:1px solid var(--rm-border,#e1e8f4);border-radius:var(--rm-radius,16px);padding:20px;margin-top:18px;box-shadow:0 10px 26px rgba(18,38,80,.09)}
.detail h3{margin:0 0 8px;font-size:18px}
.detail p{line-height:1.75;font-size:14px}
.flow{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0}
.flow span{background:#eef2fa;color:#40557a;font-size:12px;font-weight:600;padding:5px 11px;border-radius:99px}
.row{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:16px 18px;background:#fff;border:1px solid var(--rm-border,#e1e8f4);border-radius:var(--rm-radius,16px);margin-bottom:12px;box-shadow:0 4px 14px rgba(18,38,80,.05);flex-wrap:wrap}
.row .actions{display:flex;gap:8px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:14px}
.stat{background:linear-gradient(140deg,var(--rm-accent,#123a6d),#1d5aa8);color:#fff;border-radius:var(--rm-radius,16px);padding:20px;box-shadow:0 12px 26px rgba(18,58,109,.26)}
.stat.alt{background:#fff;color:inherit;border:1px solid var(--rm-border,#e1e8f4);box-shadow:0 6px 18px rgba(18,38,80,.07)}
.stat .label{font-size:12px;opacity:.82;letter-spacing:.08em}
.stat .value{font-size:30px;font-weight:800;margin-top:6px}
`;
