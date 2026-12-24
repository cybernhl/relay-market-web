# 宿主整合文件（plugin / JS SDK）

媒合專區以 plugin/library 形式嵌入宿主商城：宿主提供會員 token、主題色與錢包
callback，不需要知道媒合與傳輸細節。兩種整合方式可並用：

1. **Web Component**（現成 UI）：`<relay-market>`，含上架列表、賣家上架、訂單、餘額。
2. **JS SDK**（自建 UI）：`RelayMarketClient`，程式化存取同一套 API。

## 模組結構（單一職責分檔）

| 檔案 | 職責 |
|---|---|
| `plugin/relay-market.js` | entry，只負責註冊元件 |
| `plugin/src/relay-market-element.js` | 元件殼、分頁路由、事件綁定、上架流程編排 |
| `plugin/src/views.js` | 上架列表/詳情、訂單、餘額畫面（純渲染） |
| `plugin/src/sell-form.js` | 賣家上架表單（表單/貼上/檔案匯入、檢查結果、試連狀態） |
| `plugin/src/normalize.js` | 節點配置格式檢查與 re-format 正規化（無 UI、無網路） |
| `plugin/src/mock-adapter.js` | 瀏覽器內演示資料層 |
| `plugin/src/api-adapter.js` | relay-market-api HTTPS 資料層 |
| `plugin/src/styles.js` | 元件 CSS（宿主主題變數） |
| `plugin/relay-market-client.js` | JS SDK `RelayMarketClient` |

## Web Component 嵌入

```html
<script type="module" src="https://relay-market-demo.pages.dev/plugin/relay-market.js"></script>
<relay-market mode="api" api-base="https://api.example.com"></relay-market>
<script type="module">
  const market = document.querySelector('relay-market');
  market.tokenProvider = async () => hostSession.token;      // 宿主會員 token
  market.wallet = {
    charge: async (amount, orderId) => hostWallet.charge(amount, orderId),  // 回傳 bool
    refund: async (amount, orderId) => hostWallet.refund(amount, orderId),
  };
  market.addEventListener('relay-market:order', e => { /* {id, state, step} */ });
  market.addEventListener('relay-market:listing', e => { /* {id, title, price} */ });
  market.addEventListener('relay-market:config-validated', e => { /* {ok, errors, warnings} */ });
  market.addEventListener('relay-market:config-tested', e => { /* {ok, message} */ });
</script>
<style>
  relay-market { --rm-accent:#123a6d; --rm-bg:#fff; --rm-radius:12px; }
</style>
```

- `mode="mock"`：瀏覽器內模擬完整流程（購買、逾時重送/退款、賣家上架試連），靜態部署即可展示。
- `mode="api"`：呼叫 relay-market-api；後端須允許宿主網域 CORS 並處理 `Authorization` preflight。
- 主題變數：`--rm-accent`、`--rm-bg`、`--rm-surface`、`--rm-text`、`--rm-muted`、`--rm-border`、`--rm-radius`。
- plugin 不保存 token 與賣家密鑰；密碼欄位不回填顯示，預覽一律遮罩，送出後清除表單狀態。

## 賣家上架（節點配置輸入）

「賣家上架」分頁提供三種輸入，經格式檢查與正規化、試連驗證通過後才能送出：

1. **表單輸入**：供應商（aws-iot / hivemq / emqx / mosquitto / custom）、host、port、TLS、username、password。
2. **貼上匯入**：JSON（支援 alias 欄位與巢狀 config）、連線字串 `scheme://user:pass@host:port/path`、key=value。
3. **檔案匯入**：`.json` / `.txt` / `.env`，讀取後在本機檢查，可再編輯。

正規化輸出（送後端的 canonical schema）：

```json
{ "provider": "emqx", "host": "node.example.com", "port": 8883, "tls": true,
  "username": "seller1", "password": "********", "region": "TW", "path": "" }
```

檢查規則：host 須為網域名稱（自動小寫、剝離 scheme/port）；port 1–65535，未填依 TLS 預設
8883/1883；供應商未填依 host 後綴推斷，未知值歸 custom 並警告；明文（TLS 關）警告；
password 無 username 為錯誤。錯誤與警告逐條顯示在表單下方。

試連驗證：mock 模式模擬（host 含 `fail` 模擬失敗）；api 模式由後端試連，
通過才准上架呈現。配置託管於後端加密保存、不公開給買家，每次交易另發短效憑證。

## JS SDK

```js
import { RelayMarketClient } from 'https://relay-market-demo.pages.dev/plugin/relay-market-client.js';

const client = new RelayMarketClient({
  apiBase: 'https://api.example.com',
  tokenProvider: async () => hostSession.token,
  wallet: { charge, refund },
});

const listings = await client.listings();
const account = await client.account();
const orders = await client.orders();

// 賣家上架：先檢查格式、試連，再送出（config 可給原始貼上文字）
const check = RelayMarketClient.normalizeNodeConfig(pastedText);
if (!check.ok) showErrors(check.errors);
const trial = await client.testConnection(check.config);
if (trial.ok) {
  await client.createListing({ title, region, price, desc, config: check.config });
}
```

方法：`listings()`、`account()`、`orders()`、`buy(listing, onUpdate)`、
`resend(order, onUpdate)`、`testConnection(config)`、`createListing(data)`、
`normalizeNodeConfig(input)`（靜態與實例皆可）。`createListing` 會先正規化，
格式錯誤直接 throw（`err.validation` 含 errors/warnings），不送後端。

## 後端 API 契約（relay-market-api）

| 方法 | 路徑 | 說明 |
|---|---|---|
| GET | `/api/marketplace/listings` | 上架列表 |
| GET | `/api/marketplace/account` | 餘額/託管 |
| GET | `/api/marketplace/orders` | 我的訂單 |
| POST | `/api/marketplace/orders` | 下單 `{listing_id}` |
| POST | `/api/marketplace/orders/:id/resend` | 重送媒合 |
| POST | `/api/marketplace/listings/validate-config` | 後端複檢配置 `{config}` |
| POST | `/api/marketplace/listings/test-connection` | 後端試連 `{config}` → `{ok, message}` |
| POST | `/api/marketplace/listings` | 上架 `{title, region, price, desc, config}` |

## 部署

靜態檔案部署即可（demo 已部署 Cloudflare Pages：https://relay-market-demo.pages.dev/，
根目錄入口頁、`/demo/` 宿主頁、`/plugin/` 模組）。宿主可直接引用該 URL 或自行托管
`plugin/` 目錄；注意 ES module 需以 http(s) 載入，`file://` 不行。
