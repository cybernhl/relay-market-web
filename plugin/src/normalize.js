// Node connection config: parse, validate and re-format (normalize).
// Single responsibility: format checking only. No UI, no network, no storage.
// Accepted inputs:
//   - plain object (form fields or vendor export, many alias key names)
//   - JSON string (optionally nested under config/node/connection)
//   - connection string: scheme://user:pass@host:port/path
//   - key=value lines (.env style) or key: value lines
// Output config is the canonical schema sent to the backend; the password is
// only ever shown masked in previews and never persisted by this module.

const PROVIDERS = ['aws-iot', 'hivemq', 'emqx', 'mosquitto', 'custom'];

const ALIASES = {
  provider: ['provider', 'vendor', 'type', 'service'],
  host: ['host', 'hostname', 'endpoint', 'server', 'address', 'url'],
  port: ['port'],
  tls: ['tls', 'ssl', 'secure', 'useTls', 'use_tls'],
  username: ['username', 'user', 'account', 'accessKey'],
  password: ['password', 'pass', 'secret', 'accessSecret'],
  region: ['region'],
  path: ['path', 'wsPath', 'ws_path'],
};

function pick(obj, names) {
  for (const name of names) {
    if (obj[name] !== undefined && obj[name] !== null && obj[name] !== '') return obj[name];
  }
  return undefined;
}

function parseString(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return { error: '內容為空' };
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      return { value: parsed.config || parsed.node || parsed.connection || parsed };
    } catch (e) {
      return { error: 'JSON 解析失敗：' + e.message };
    }
  }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      return {
        value: {
          host: u.hostname,
          port: u.port || undefined,
          tls: /s$/i.test(u.protocol.replace(':', '')),
          username: u.username ? decodeURIComponent(u.username) : undefined,
          password: u.password ? decodeURIComponent(u.password) : undefined,
          path: u.pathname && u.pathname !== '/' ? u.pathname : undefined,
        },
      };
    } catch (e) {
      return { error: '連線字串解析失敗：' + e.message };
    }
  }
  const obj = {};
  let matched = 0;
  for (const line of trimmed.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][\w.-]*)\s*[=:]\s*(.+?)\s*$/);
    if (m) { obj[m[1]] = m[2].replace(/^["']|["']$/g, ''); matched += 1; }
  }
  if (!matched) return { error: '無法辨識格式：請貼上 JSON、連線字串或 key=value 內容' };
  return { value: obj };
}

function inferProvider(host) {
  const h = String(host || '').toLowerCase();
  if (h.endsWith('.amazonaws.com')) return 'aws-iot';
  if (h.endsWith('.hivemq.cloud') || h.endsWith('.hivemq.com')) return 'hivemq';
  if (h.endsWith('.emqxsl.com') || h.endsWith('.emqx.io') || h.endsWith('.emqx.com')) return 'emqx';
  if (h.endsWith('.mosquitto.org')) return 'mosquitto';
  return 'custom';
}

function normalizeProvider(raw, host, warnings) {
  if (raw === undefined) return inferProvider(host);
  const p = String(raw).toLowerCase().replace(/[\s_]+/g, '-');
  const mapped = { aws: 'aws-iot', 'aws-iot-core': 'aws-iot', iot: 'aws-iot' }[p] || p;
  if (PROVIDERS.includes(mapped)) return mapped;
  warnings.push('未知的供應商「' + raw + '」，已歸類為 custom');
  return 'custom';
}

function toBool(v) {
  if (typeof v === 'boolean') return v;
  if (v === undefined) return undefined;
  const s = String(v).toLowerCase();
  if (['1', 'true', 'yes', 'on'].includes(s)) return true;
  if (['0', 'false', 'no', 'off'].includes(s)) return false;
  return undefined;
}

export function normalizeNodeConfig(input) {
  const errors = [];
  const warnings = [];
  let raw = input;
  if (typeof input === 'string') {
    const parsed = parseString(input);
    if (parsed.error) return { ok: false, errors: [parsed.error], warnings, config: null, preview: null };
    raw = parsed.value;
  }
  if (!raw || typeof raw !== 'object') {
    return { ok: false, errors: ['設定內容不是物件'], warnings, config: null, preview: null };
  }

  let host = pick(raw, ALIASES.host);
  let port = pick(raw, ALIASES.port);
  let tls = toBool(pick(raw, ALIASES.tls));

  // endpoint may itself be a URL or host:port
  if (typeof host === 'string' && /^[a-z][a-z0-9+.-]*:\/\//i.test(host)) {
    const parsed = parseString(host);
    if (!parsed.error) {
      host = parsed.value.host;
      if (port === undefined) port = parsed.value.port;
      if (tls === undefined) tls = parsed.value.tls;
    }
  } else if (typeof host === 'string' && /^[^:/\s]+:\d+$/.test(host.trim())) {
    const idx = host.lastIndexOf(':');
    if (port === undefined) port = host.slice(idx + 1);
    host = host.slice(0, idx);
  }
  host = typeof host === 'string' ? host.trim().toLowerCase() : host;

  if (!host) errors.push('缺少 host（節點位址）');
  else if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(host)
           && host !== 'localhost') {
    errors.push('host 格式不正確：「' + host + '」（應為網域名稱，不含 scheme/路徑/空白）');
  }

  if (tls === undefined) tls = true;
  if (port === undefined || port === '') port = tls ? 8883 : 1883;
  port = Number(port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    errors.push('port 必須是 1–65535 的整數');
  }
  if (!tls) warnings.push('未啟用 TLS：正式環境建議使用加密連線（8883）');

  const username = pick(raw, ALIASES.username);
  const password = pick(raw, ALIASES.password);
  if (password && !username) errors.push('有 password 但缺少 username');
  if (username && !password) warnings.push('有 username 但缺少 password，試連可能被拒');
  if (password && String(password).length < 8) warnings.push('password 長度偏短，建議至少 8 碼');

  const config = {
    provider: normalizeProvider(pick(raw, ALIASES.provider), host, warnings),
    host: host || '',
    port,
    tls,
    username: username ? String(username) : '',
    password: password ? String(password) : '',
    region: pick(raw, ALIASES.region) ? String(pick(raw, ALIASES.region)) : '',
    path: pick(raw, ALIASES.path) ? String(pick(raw, ALIASES.path)) : '',
  };
  const preview = Object.assign({}, config, {
    password: config.password ? '••••••••' : '',
  });
  return { ok: errors.length === 0, errors, warnings, config: errors.length ? null : config, preview };
}

export { PROVIDERS };
