// Form styles: seller listing form, inputs, method switch, preview.
export const FORMS_CSS = `
form.sell{display:grid;gap:14px;max-width:680px;background:#fff;border:1px solid var(--rm-border,#e1e8f4);border-radius:var(--rm-radius,16px);padding:20px;box-shadow:0 6px 18px rgba(18,38,80,.06)}
form.sell label{display:grid;gap:6px;font-size:13px;font-weight:700;color:#33456b}
form.sell input,form.sell select,form.sell textarea{font:inherit;font-weight:400;padding:10px 12px;border:1.5px solid var(--rm-border,#d5deee);border-radius:11px;background:#fbfcfe;color:inherit;transition:border-color .15s,box-shadow .15s;width:100%}
form.sell input:focus,form.sell select:focus,form.sell textarea:focus{outline:none;border-color:var(--rm-accent,#123a6d);box-shadow:0 0 0 3px rgba(29,90,168,.16);background:#fff}
form.sell textarea{min-height:96px;font-family:ui-monospace,SFMono-Regular,monospace;font-size:12px;line-height:1.6}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:560px){.cols{grid-template-columns:1fr}}
.methods{display:flex;gap:6px;flex-wrap:wrap;background:#e6ecf6;padding:5px;border-radius:12px;width:fit-content}
pre.preview{background:#0d1b33;color:#a9e8bb;border-radius:12px;padding:14px 16px;font-size:12px;overflow:auto;margin:0;line-height:1.65}
ul.msgs{margin:0;padding:11px 14px 11px 32px;font-size:13px;border-radius:12px;line-height:1.7}
ul.msgs.err{background:#fdecec}
ul.msgs.warn{background:#fff6e0}
.notice{border-radius:12px;padding:11px 14px;font-size:13px;font-weight:600}
.notice.ok{background:#e3f5e9}
.notice.err{background:#fdecec}
.actions{display:flex;gap:9px;flex-wrap:wrap}
`;
