# relay-market-web

[![CI](https://github.com/cybernhl/relay-market-web/actions/workflows/ci.yml/badge.svg)](https://github.com/cybernhl/relay-market-web/actions/workflows/ci.yml)

Version: `v0.1.0-poc`（PoC 階段，介面可能變更）

Anonymous matching marketplace web frontend — listings, orders, escrow and account UI. Talks only to the marketplace API.

匿名撮合商城前端：上架、下單、escrow、帳戶介面，只呼叫後端 API

## 職責

商城前端：假名上架/選購/下單、escrow 與帳戶餘額、訂單狀態、重送按鈕、備援設定介面。獨立部署，只呼叫 relay-market-api 的 HTTPS API，不直連任何傳輸層。

## 結構（對照 core / shared / app 分層）

本 repo 是 **app 層（前端）**，不含傳輸實作；共用邏輯在 `plugin/src/`，宿主只嵌入元件或 JS SDK。

```
relay-market-web/
├── landing/          入口頁（部署根目錄，導向 demo/）
├── demo/             模擬宿主頁（嵌入 plugin，接後端 API / mock）
├── plugin/
│   ├── relay-market.js         Web Component 入口 <relay-market>（只註冊）
│   ├── relay-market-client.js  JS SDK RelayMarketClient（宿主自建 UI 用）
│   └── src/          shared：element/views/sell-form/normalize/
│                     api-adapter/mock-adapter/styles（各單一職責）
├── index.html / marketplace.html   PoC dashboard / 商城頁（舊介面）
├── app.js / marketplace.js / styles.css
├── docs/             文件與流程動畫（中性版 HTML）
└── tests/            plugin DOM + 單元測試（npm test）
```

| 模組 | 職責 |
|---|---|
| `landing/` | 對外入口：主視覺、功能卡、流程說明、demo CTA |
| `demo/` | 模擬宿主整合範例；身分 token 由宿主提供 |
| `plugin/src/relay-market-element.js` | 元件殼：屬性/事件、宿主 token 與主題注入 |
| `plugin/src/views.js` / `sell-form.js` | 上架列表/訂單/餘額畫面；賣家節點配置表單 |
| `plugin/src/normalize.js` | 節點配置格式檢查與正規化（密碼遮罩不回填） |
| `plugin/src/api-adapter.js` / `mock-adapter.js` | 後端 API 資料層 / 離線 mock 資料層 |
| `plugin/src/styles/` | 樣式模組（base/cards/forms，styles.js 只組裝） |
| `index.html` 等根目錄頁 | PoC 舊介面，只呼叫後端 HTTP API |

## 快速開始

```bash
npm install && npm test                 # plugin 測試（27 項）
python3 -m http.server 18083            # 本地預覽後開 /demo/ 或 /marketplace.html
# 正式 demo：https://relay-market-demo.pages.dev/（api 模式接 Workers 後端）
```

## 與其他 repo 的關係

| Repo | 職責 |
|---|---|
| relay-market-web | 商城前端 |
| relay-market-api | 商城後端 |
| relay-init-gateway | 信令閘道 |
| relay-sdk-core | SDK 共用核心（私有） |
| relay-sdk-server | 加工端 SDK |
| relay-sdk-client | 執行端 SDK |
| relay-demo-server-app | 加工端示意 app |
| relay-demo-client-app | 執行端示意 app（含 Android demo） |

## 狀態

PoC 已拆分進本 repo（`v0.1.0-poc`），機制經本地 PoC 與 smoke test 驗證；尚未發布正式版，介面可能變更。

## 文件索引

- [docs/README.md](docs/README.md)：文件總索引
- [docs/host-integration.md](docs/host-integration.md)：宿主整合（plugin / JS SDK）
- [docs/plugin-demo.md](docs/plugin-demo.md)：plugin 與靜態部署 demo
- [docs/architecture.md](docs/architecture.md)：前端架構規劃
- [docs/marketplace-animation.html](docs/marketplace-animation.html)：流程動畫（中性版，離線開啟）
- [docs/CHANGELOG.md](docs/CHANGELOG.md)：變更歷史

## 展示

- 互動版流程動畫（中性用語）：[docs/marketplace-animation.html](docs/marketplace-animation.html)（離線開啟，14 步）
- GIF/MP4 二進位版已於 2026-12-29 移出 repo：舊畫面含傳輸層用語，待以中性版 HTML 重製後再放回。

## Plugin（宿主商城嵌入）

`plugin/relay-market.js`：框架無關 Web Component `<relay-market>`（ES module），宿主商城一行 script 加一個標籤嵌入媒合專區，
含上架列表、賣家上架（節點配置表單/貼上/檔案匯入、格式檢查與正規化、試連驗證）、訂單與餘額；
宿主提供 token、主題色（CSS 變數）與錢包 callback。`plugin/relay-market-client.js` 為 JS SDK
`RelayMarketClient`，供宿主自建 UI 程式化存取。模組依單一職責分檔於 `plugin/src/`
（元件殼/畫面/上架表單/格式檢查/mock 與 api 資料層/樣式）。`demo/index.html` 為模擬宿主頁
（api 模式接 Workers + D1 後端，已部署 https://relay-market-demo.pages.dev/；mock 模式仍可離線展示）。
宿主整合見 [docs/host-integration.md](docs/host-integration.md)，部署選項見
[docs/plugin-demo.md](docs/plugin-demo.md)（private repo 首選 Cloudflare Pages 免費方案）。
測試：`npm install && npm test`（DOM + 格式檢查 + SDK + api adapter，27 項）。

## PoC 程式碼

`index.html` / `marketplace.html` + `app.js` / `marketplace.js` / `styles.css`：dashboard 與商城頁（上架、選購、下單、escrow、餘額、重送、備援模板匯入/匯出），只呼叫 relay-market-api 的 HTTP API。本地預覽：`python3 -m http.server 18083` 後開 `http://127.0.0.1:18083/marketplace.html`（需後端 API 在 18082）。

> PoC 轉正式規劃：[PRODUCTION-PLAN（relay-market-api 主副本）](https://github.com/cybernhl/relay-market-api/blob/main/docs/PRODUCTION-PLAN.md)，本 repo 不複製內容。

> Git 規則：動手前先 fetch / pull --rebase 同步、不開分支、不 force push，見 [docs/git-workflow.md](docs/git-workflow.md)。

> 授權：`LICENSE` 目前為 proprietary 佔位（All rights reserved），正式授權方式待 owner 決定；public 前須先定版，勿逕行套用開源授權。

## History / 變更歷史

| 日期 | 版本 | 變更 |
|---|---|---|
| 2026-12-29 | v0.1.0-poc | public 前整理：README 補結構圖/模組職責表/快速開始/文件索引、LICENSE 佔位提醒；secret 與 transport 洩漏掃描（見 docs/CHANGELOG） |
| 2026-12-24 | v0.1.0-poc | 初始骨架：README + docs/architecture.md（`d4bb2b7`） |
| 2026-12-24 | v0.1.0-poc | PoC 拆分進 repo：dashboard + 商城前端（上架/下單/escrow/餘額/重送/備援模板匯入匯出）、流程動畫 GIF/MP4/互動 HTML（`8f74657`） |
| 2026-12-24 | v0.1.0-poc | 補齊 .gitignore、LICENSE 佔位、SECURITY.md、CI 靜態檢查 workflow、版本 badge（`f6e8029`） |
| 2026-12-24 | v0.1.0-poc | README History 章節 + docs/CHANGELOG.md；修正狀態敘述與文件索引 |
| 2026-12-24 | v0.1.0-poc | Web Component plugin + 宿主 demo + 靜態部署文件（Cloudflare Pages 首選） |
| 2026-12-24 | v0.1.0-poc | Demo 部署上 Cloudflare Pages：https://relay-market-demo.pages.dev/（根目錄入口頁導向 /demo/） |
| 2026-12-24 | v0.1.0-poc | README/docs 連結 PRODUCTION-PLAN 主副本（relay-market-api） |
| 2026-12-24 | v0.1.0-poc | Plugin 正式化：賣家上架介面（表單/貼上/檔案匯入、格式檢查與正規化、試連狀態）、JS SDK RelayMarketClient、模組化拆分 plugin/src/、宿主整合文件、DOM 測試 24 項 |

| 2026-12-24 | v0.1.0-poc | Git 工作規則：fetch/pull 先行、不開分支（docs/git-workflow.md） |
| 2026-12-24 | v0.1.0-poc | Plugin demo 切 api 模式接 relay-market-api Workers + D1：每瀏覽器獨立 demo 帳號、訂單狀態輪詢、重送/立即退款、後端試連；部署 Pages 驗證 |
| 2026-12-24 | v0.1.0-poc | Demo 視覺美化：入口 landing 頁（landing/index.html）、宿主 demo 深色漸層 header/hero/提示卡、plugin 現代商城風（卡片陰影/圓角/狀態徽章/分段 tabs/餘額徽章/帳戶統計卡），styles 模組化拆分 plugin/src/styles/（base/cards/forms），不改功能/API；部署 Pages 驗證 |

| 2026-12-25 | v0.1.0-poc | 初代驗證公開 Demo 雙部署點互鏈：Cloudflare Pages 主站 + EdgeOne 備援站，兩邊 api 模式連同一 Workers+D1 後端（CORS 已放行 EdgeOne 網域），購買流程雙邊驗證 |

| 2026-12-25 | v0.1.0-poc | 初代全流程：購買 dispatch 媒合通知到雙手機 SDK（內建 init 等待）、訂單顯示手機狀態與輔助配對碼、賣家訂單 tab、demo ?as=buyer/seller 固定身分雙無痕實測 |

完整紀錄見 [docs/CHANGELOG.md](docs/CHANGELOG.md)。
