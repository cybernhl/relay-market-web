// Seller listing form: listing fields + node config input (form / paste /
// file import), format-check result, trial-connection status.
// Single responsibility: render the form and collect its state; validation
// lives in normalize.js, submission lives in the element/adapter.

import { esc } from './views.js';
import { PROVIDERS } from './normalize.js';

export function emptySellState() {
  return {
    title: '', region: 'TW', price: 100, desc: '',
    method: 'form', // form | paste | file
    provider: 'custom', host: '', port: 8883, tls: true, username: '', password: '',
    paste: '', fileName: '',
    result: null,      // normalizeNodeConfig output
    trial: 'idle',     // idle | testing | ok | fail
    trialMessage: '',
    submitting: false,
    notice: '',
  };
}

export function sellInputFromState(s) {
  if (s.method === 'form') {
    return {
      provider: s.provider, host: s.host, port: s.port, tls: s.tls,
      username: s.username, password: s.password, region: s.region,
    };
  }
  return s.paste;
}

function methodButtons(s) {
  const methods = [['form', '表單輸入'], ['paste', '貼上匯入'], ['file', '檔案匯入']];
  return '<div class="methods">' + methods.map(([m, label]) =>
    '<button type="button" data-method="' + m + '" class="' + (s.method === m ? 'on' : '') + '">'
    + label + '</button>').join('') + '</div>';
}

function configFields(s) {
  if (s.method === 'form') {
    return '<div class="cols">'
      + '<label>供應商<select data-field="provider">'
      + PROVIDERS.map((p) => '<option value="' + p + '"' + (s.provider === p ? ' selected' : '') + '>' + p + '</option>').join('')
      + '</select></label>'
      + '<label>節點位址 host<input data-field="host" placeholder="xxxx.example.com" value="' + esc(s.host) + '"></label>'
      + '<label>Port<input data-field="port" type="number" min="1" max="65535" value="' + esc(s.port) + '"></label>'
      + '<label>TLS 加密<select data-field="tls">'
      + '<option value="true"' + (s.tls ? ' selected' : '') + '>啟用（建議）</option>'
      + '<option value="false"' + (!s.tls ? ' selected' : '') + '>停用（明文）</option></select></label>'
      + '<label>Username<input data-field="username" autocomplete="off" value="' + esc(s.username) + '"></label>'
      + '<label>Password<input data-field="password" type="password" autocomplete="new-password" placeholder="'
      + (s.password ? '已輸入（不回填顯示）' : '') + '"></label>'
      + '</div>';
  }
  if (s.method === 'paste') {
    return '<label>貼上設定（JSON、連線字串 scheme://user:pass@host:port，或 key=value）'
      + '<textarea data-field="paste" placeholder=\'{"host":"xxxx.example.com","port":8883,"username":"...","password":"..."}\'>'
      + esc(s.paste) + '</textarea></label>';
  }
  return '<label>匯入設定檔（.json / .txt / .env）'
    + '<input data-field="file" type="file" accept=".json,.txt,.env"></label>'
    + (s.fileName ? '<div class="meta">已讀取：' + esc(s.fileName) + '（內容只在本機檢查，送出時才交給後端託管）</div>' : '')
    + '<label>檔案內容（可再編輯）<textarea data-field="paste">' + esc(s.paste) + '</textarea></label>';
}

function resultBlock(s) {
  if (!s.result) return '';
  const r = s.result;
  let html = '';
  if (r.errors.length) {
    html += '<ul class="msgs err">' + r.errors.map((e) => '<li>' + esc(e) + '</li>').join('') + '</ul>';
  }
  if (r.warnings.length) {
    html += '<ul class="msgs warn">' + r.warnings.map((w) => '<li>' + esc(w) + '</li>').join('') + '</ul>';
  }
  if (r.ok) {
    html += '<div class="notice ok">格式檢查通過，正規化結果（password 已遮罩）：</div>'
      + '<pre class="preview">' + esc(JSON.stringify(r.preview, null, 2)) + '</pre>';
  }
  return html;
}

function trialBlock(s) {
  if (s.trial === 'testing') return '<div class="notice warn-b badge">試連驗證中…</div>';
  if (s.trial === 'ok') return '<div class="notice ok">' + esc(s.trialMessage) + '</div>';
  if (s.trial === 'fail') return '<div class="notice err">' + esc(s.trialMessage) + '</div>';
  return '';
}

export function sellFormView(s) {
  const canTrial = !!(s.result && s.result.ok) && s.trial !== 'testing';
  const canSubmit = s.trial === 'ok' && !s.submitting;
  return '<form class="sell">'
    + '<div class="meta">賣家上架：填服務資訊與自備節點連線配置。配置經格式檢查與試連驗證通過後才會上架；'
    + '密鑰由後端加密託管、不公開給買家，每次交易另發短效憑證。</div>'
    + '<div class="cols">'
    + '<label>服務名稱<input data-field="title" placeholder="台灣節點加工服務" value="' + esc(s.title) + '"></label>'
    + '<label>地區<input data-field="region" placeholder="TW" value="' + esc(s.region) + '"></label>'
    + '<label>價格 NT$ / 次媒合<input data-field="price" type="number" min="1" value="' + esc(s.price) + '"></label>'
    + '</div>'
    + '<label>服務說明<textarea data-field="desc" style="min-height:56px;font-family:inherit">'
    + esc(s.desc) + '</textarea></label>'
    + methodButtons(s)
    + configFields(s)
    + resultBlock(s)
    + trialBlock(s)
    + (s.notice ? '<div class="notice ok">' + esc(s.notice) + '</div>' : '')
    + '<div class="actions">'
    + '<button type="button" class="ghost" data-action="validate">檢查並正規化</button>'
    + '<button type="button" class="ghost" data-action="trial"' + (canTrial ? '' : ' disabled') + '>試連驗證</button>'
    + '<button type="button" class="primary" data-action="submit"' + (canSubmit ? '' : ' disabled') + '>'
    + (s.submitting ? '上架中…' : '送出上架') + '</button>'
    + '</div></form>';
}
