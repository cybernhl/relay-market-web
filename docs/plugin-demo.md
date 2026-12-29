# Web Component plugin 與靜態部署 demo

`plugin/relay-market.js` 是框架無關的 Web Component（`<relay-market>`，Shadow DOM、CSS 變數主題、無外部資源），
宿主商城一行 script 加一個標籤即可嵌入媒合專區。`demo/index.html` 模擬宿主商城嵌入，
展示宿主提供會員 token 與主題色；線上 demo 已切 api 模式接 Workers + D1 後端。

## 嵌入方式

```html
<script src="relay-market.js"></script>
<relay-market mode="mock"></relay-market>
<!-- 真 API 模式 -->
<relay-market mode="api" api-base="https://api.example.com"></relay-market>
<script>
  const market = document.querySelector('relay-market');
  market.tokenProvider = async () => 'host-member-token';
  market.wallet = {
    charge: async (amount, orderId) => true,   // 宿主錢包扣款
    refund: async (amount, orderId) => true    // 退款回宿主帳本
  };
  market.addEventListener('relay-market:order', e => console.log(e.detail));
</script>
```

主題：`--rm-accent`、`--rm-bg`、`--rm-surface`、`--rm-text`、`--rm-muted`、`--rm-border`、`--rm-radius`。

資料層兩種模式：

- `mode="mock"`：瀏覽器內模擬完整流程（上架 → 付款託管 → 媒合 → 交握 → 結算；賣家離線演示逾時、重送、退款），
  靜態部署即可展示，不連任何後端、不含密鑰。
- `mode="api"`：fetch relay-market-api。後端須允許宿主網域 CORS（`Access-Control-Allow-Origin` 限宿主商城網域，
  並處理 `Authorization` header 的 preflight）；token 由宿主 `tokenProvider` 提供，plugin 不保存。

## 靜態部署選項（2026-12-24 查核）

demo 是純靜態檔案（`demo/index.html` + `plugin/relay-market.js`），四家都能免費部署，差別在 private repo 與商業用途限制：

| 方案 | 免費條件 | private repo | 注意 |
|---|---|---|---|
| GitHub Pages | public repo 免費 | 需付費方案（Pro/Team/Enterprise）；且站點本身仍公開 | 條款不允許線上商店/電商用途；站點上限 1GB、流量軟上限 100GB/月 |
| Cloudflare Pages | Free 方案，靜態請求不限量 | 支援 private repo 連接 | 500 builds/月、單檔 25MiB；本 demo 首選 |
| Netlify | Free 300 credits/月（部署、流量、請求共用） | 支援 private repo | credits 用完所有站點暫停到下個週期 |
| Vercel | Hobby 100GB 流量/月 | 支援 private repo | Hobby 限個人/非商業用途，正式商城需 Pro |

結論：本 repo 維持 private 時，**Cloudflare Pages 免費方案最合適**（private repo 可連、靜態流量不限、無商業用途限制）。
GitHub Pages 要嘛把 demo 拆到 public repo（只放 demo 與 plugin，不放其他內容），要嘛升級付費方案，且電商用途條款仍是問題，不建議當正式宿主頁。

## 部署步驟

### Cloudflare Pages（推薦）

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git，授權並選本 repo（private 可）。
2. Build command 留空，Build output directory 填 `/`（repo 根目錄）。
3. Deploy 後開 `https://<project>.pages.dev/demo/` 即 demo 宿主頁；
   plugin 檔在 `https://<project>.pages.dev/plugin/relay-market.js`，宿主商城可直接引用此 URL 或自行托管。
4. 之後每次 push 自動重新部署。

### GitHub Pages（需 public repo 或付費方案）

1. Repo → Settings → Pages → Source 選 `main` 分支根目錄（或 `/docs`）。
2. 開 `https://<user>.github.io/<repo>/demo/`。
3. 本 repo 目前 private 且未確認付費方案，免費帳號無法啟用；若要走這條，先把 demo+plugin 拆到 public repo。

### Netlify

1. Add new site → Import an existing project → 連本 repo。
2. Build command 留空，Publish directory 填 `/`。
3. 開站點網址 `/demo/`。注意 Free credits 額度。

### Vercel

1. Add New Project → Import 本 repo，Framework Preset 選 Other，Output Directory 留根目錄。
2. 開站點網址 `/demo/`。Hobby 僅非商業，正式使用需 Pro。

## 本機預覽

```bash
python3 -m http.server 18083
# 開 http://127.0.0.1:18083/demo/
```

## 已部署（2026-12-24）

- Cloudflare Pages project `relay-market-demo`：https://relay-market-demo.pages.dev/
- `/demo/` 為 api 模式，接 https://relay-market-api-demo.sitdev002.workers.dev（D1）；每瀏覽器獨立 demo 帳號，mock 模式仍保留給離線展示。
- 根目錄為入口頁（導向 `/demo/` + 流程動畫），不部署舊 dashboard 當門面；staging 只含入口頁、`demo/`、`plugin/`、`docs/marketplace-animation.html`（中性版動畫；GIF/MP4 已移出 repo）。
- 以 wrangler + API token 部署（token 不入 repo）；更新時重組 staging 後 `wrangler pages deploy <staging> --project-name relay-market-demo --branch main`。

## 初代驗證公開 Demo 雙部署點（2026-12-25）

| 部署點 | URL | 角色 |
|---|---|---|
| Cloudflare Pages | https://relay-market-demo.pages.dev/ （demo 在 `/demo/`） | 主站 |
| EdgeOne Makers | https://relay-market-demo-dpfcqmbeg8ez.edgeone.dev/ （demo 在 `/demo/`） | 備援/對照，證明不綁單一託管商 |

- 兩邊同一份靜態 staging（landing 入口 + `demo/` + `plugin/` + `docs/marketplace-animation.html`），
  landing 與 demo 頁互鏈對方部署點。
- 兩邊皆 `mode="api"` 連同一後端 https://relay-market-api-demo.sitdev002.workers.dev
  （Workers + D1）；後端 CORS `ALLOWED_ORIGINS` 已加入 EdgeOne 網域
  （含 `https://relay-market-demo-*.edgeone.dev` pattern，重新部署換 hash 網域仍可用，
  但只放行本專案前綴）。
- EdgeOne 為 Direct Upload 部署，更新需重新上傳 staging zip（根目錄 `index.html`）；
  Pages 以 wrangler 部署。兩邊帳號/訂單資料都在同一 D1，換部署點 token 不同即不同 demo 帳號。
- 驗證（2026-12-25）：兩 origin preflight 皆 204、惡意 origin 403；
  兩邊開戶 NT$1000 → 購買 svc-tw-01 → 結算 closed → 餘額 NT$900。
