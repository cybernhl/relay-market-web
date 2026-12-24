// Component styles. Single responsibility: CSS only.
// Theme via CSS variables set by the host page on the element.

export const CSS = `
:host{display:block;font-family:system-ui,-apple-system,"Noto Sans TC",sans-serif;color:var(--rm-text,#1c2430)}
.wrap{background:var(--rm-bg,#f7f8fa);border:1px solid var(--rm-border,#dfe3ea);border-radius:var(--rm-radius,12px);padding:16px}
h2{margin:0 0 4px;font-size:18px}.sub{color:var(--rm-muted,#667085);font-size:13px;margin-bottom:12px}
.tabs{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}
button{cursor:pointer;border:1px solid var(--rm-border,#dfe3ea);background:var(--rm-surface,#fff);color:inherit;border-radius:8px;padding:7px 14px;font-size:14px}
button.primary{background:var(--rm-accent,#4f46e5);border-color:var(--rm-accent,#4f46e5);color:#fff}
button.on{background:var(--rm-accent,#4f46e5);color:#fff;border-color:var(--rm-accent,#4f46e5)}
button:disabled{opacity:.5;cursor:not-allowed}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.card{background:var(--rm-surface,#fff);border:1px solid var(--rm-border,#dfe3ea);border-radius:var(--rm-radius,12px);padding:14px}
.card h3{margin:0 0 6px;font-size:15px}.meta{color:var(--rm-muted,#667085);font-size:12px}
.price{font-size:20px;font-weight:700;margin:8px 0}.price small{font-size:12px;color:var(--rm-muted,#667085);font-weight:400}
.badge{display:inline-block;font-size:11px;padding:2px 8px;border-radius:99px;background:#e6f4ea;color:#137333}
.badge.off{background:#fce8e6;color:#a50e0e}
.detail{background:var(--rm-surface,#fff);border:1px solid var(--rm-border,#dfe3ea);border-radius:var(--rm-radius,12px);padding:16px;margin-top:12px}
.row{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid var(--rm-border,#dfe3ea);flex-wrap:wrap}
.state{font-weight:600}.err{color:#a50e0e}.warn{color:#b06000}.ok{color:#137333}
.empty{color:var(--rm-muted,#667085);padding:16px 0}
form.sell{display:grid;gap:10px;max-width:640px}
form.sell label{display:grid;gap:4px;font-size:13px;font-weight:600}
form.sell input,form.sell select,form.sell textarea{font:inherit;font-weight:400;padding:8px 10px;
  border:1px solid var(--rm-border,#dfe3ea);border-radius:8px;background:var(--rm-surface,#fff);color:inherit}
form.sell textarea{min-height:96px;font-family:ui-monospace,monospace;font-size:12px}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:560px){.cols{grid-template-columns:1fr}}
.methods{display:flex;gap:8px;flex-wrap:wrap}
pre.preview{background:#0f172a;color:#c7e0c7;border-radius:8px;padding:10px 12px;font-size:12px;overflow:auto;margin:0}
ul.msgs{margin:0;padding-left:18px;font-size:13px}
.actions{display:flex;gap:8px;flex-wrap:wrap}
`;
