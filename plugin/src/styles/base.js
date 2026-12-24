// Base styles: host, shell, header, tabs, buttons, badges, states.
export const BASE_CSS = `
:host{display:block;font-family:system-ui,-apple-system,"Segoe UI","Noto Sans TC",sans-serif;color:var(--rm-text,#17233b);-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
.wrap{background:linear-gradient(180deg,var(--rm-bg,#f6f8fc),#eef2f9);border:1px solid var(--rm-border,#dde4f0);border-radius:calc(var(--rm-radius,16px) + 4px);padding:22px;box-shadow:0 18px 45px rgba(18,38,80,.10)}
.head{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap}
h2{margin:0;font-size:22px;letter-spacing:.02em}
.sub{color:var(--rm-muted,#66738c);font-size:13px;margin:5px 0 16px;line-height:1.6}
.balance-pill{background:var(--rm-accent,#123a6d);color:#fff;border-radius:99px;padding:7px 14px;font-size:13px;box-shadow:0 8px 20px rgba(18,58,109,.28);white-space:nowrap}
.balance-pill b{font-size:15px}
.tabs{display:flex;gap:6px;margin-bottom:18px;flex-wrap:wrap;background:#e6ecf6;padding:5px;border-radius:14px;width:fit-content;max-width:100%}
button{cursor:pointer;border:1px solid transparent;background:transparent;color:var(--rm-muted,#5b6a85);border-radius:10px;padding:8px 16px;font-size:14px;font-weight:600;transition:all .16s ease;font-family:inherit}
button:hover{color:var(--rm-accent,#123a6d);background:rgba(255,255,255,.75)}
button.primary{background:linear-gradient(135deg,var(--rm-accent,#123a6d),#1d5aa8);border-color:transparent;color:#fff;box-shadow:0 8px 18px rgba(18,58,109,.28);padding:10px 22px}
button.primary:hover{filter:brightness(1.12);color:#fff}
button.ghost{border-color:var(--rm-border,#d5deee);background:#fff;color:var(--rm-accent,#123a6d)}
button.on{background:#fff;color:var(--rm-accent,#123a6d);box-shadow:0 3px 10px rgba(18,38,80,.14)}
button:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}
.badge{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:3px 10px;border-radius:99px;background:#e3f5e9;color:#0d7a3e}
.badge::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor}
.badge.off{background:#fdecec;color:#b3261e}
.badge.warn-b{background:#fff3d6;color:#9a6200}
.badge.info{background:#e3ecfd;color:#1750a8}
.badge.done{background:#eceff5;color:#5b6a85}
.chip{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.06em;padding:3px 9px;border-radius:8px;background:#eef2fa;color:#40557a}
.state{font-weight:700}
.err{color:#b3261e}.warn{color:#9a6200}.ok{color:#0d7a3e}
.empty{color:var(--rm-muted,#66738c);padding:36px 0;text-align:center;font-size:14px}
.alert{background:#fdecec;border:1px solid #f5c6c2;color:#8f1d17;border-radius:12px;padding:11px 14px;margin-bottom:14px;font-size:13px}
@media(max-width:560px){.wrap{padding:16px}.tabs{width:100%}button{padding:8px 11px}}
`;
