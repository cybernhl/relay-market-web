## 2026-12-29 public 前整理

- README 補結構圖（core/shared/app 分層對照）、模組職責表、快速開始、文件索引；LICENSE proprietary 佔位提醒（授權待 owner 決定）
- secret 掃描（工作樹 + git history）：無真實密碼/token/私鑰，命中皆範例/測試佔位值
- transport 洩漏檢查：公開面（README/plugin/demo）維持中性用語；技術文件與程式碼內部實作細節屬內部文件，public 前由 owner 決定揭露範圍
- 流程動畫中性化：HTML 改中性用語（媒合入口/資料通道/媒合頻道）；GIF/MP4 二進位版移出 repo（畫面含舊用語，待以中性版重製），README/landing/CI 改指向中性 HTML

## 2026-12-25 初代全流程

- plugin 購買送 dispatch:true、訂單輪詢延長、手機狀態/輔助配對碼顯示、賣家訂單 tab；demo ?as=buyer/seller 固定身分；npm test 27 passed，Pages 已部署

# relay-market-web CHANGELOG

## v0.1.0-poc（2026-12-24）

- 2026-12-25：初代驗證公開 Demo 雙部署點：landing/demo 互鏈 Cloudflare Pages 主站與 EdgeOne 備援站，兩邊 api 模式連同一 Workers+D1；docs/plugin-demo.md 記錄雙部署與驗證（preflight 204/403、雙邊購買結算 1000→900）

- Demo 視覺美化（不改功能/API）：新增入口 landing 頁 landing/index.html（主視覺/功能卡/流程動畫/CTA，部署為 Pages 根目錄）；宿主 demo 深色漸層 sticky header、hero 與提示卡、事件 log 終端風；plugin 現代商城風——商品卡 hover 陰影、地區 chip、賣家在線徽章、星級評分、流程步驟 pills、訂單狀態徽章、帳戶統計卡、分段式 tabs、標頭餘額徽章、表單 focus 光暈與通知卡；樣式模組化拆分 plugin/src/styles/base.js、cards.js、forms.js，styles.js 只做組裝；npm test 27 項通過，部署 Pages 驗證 200

- Plugin demo 切 api 模式：demo/index.html 接 https://relay-market-api-demo.sitdev002.workers.dev（Workers + D1），每瀏覽器 localStorage 獨立 demo token/帳號、可重置；JS SDK 同步 api 模式與餘額同步
- ApiAdapter 補訂單狀態輪詢（buy/resend 到 closed/refunded/timeout）、立即退款端點、後端錯誤訊息；元件即時更新訂單列與錯誤提示
- 測試增至 27 項（api adapter polling/refund/error）；部署 Cloudflare Pages relay-market-demo 並驗證

- 2026-12-24：Git 工作規則 docs/git-workflow.md（動手前 fetch/pull --rebase 同步、不開分支、禁止 force push）

- 2026-12-24：Plugin 正式化（工作線 A）：賣家上架分頁（節點配置表單/貼上 JSON·連線字串·key=value/檔案匯入、格式檢查與 re-format 正規化、錯誤/警告提示、試連狀態 mock、通過才可送出、密碼遮罩不回填）；JS SDK `RelayMarketClient`（plugin/relay-market-client.js）；模組化拆分 plugin/src/（element/views/sell-form/normalize/mock-adapter/api-adapter/styles 各單一職責，entry 只註冊）；宿主整合文件 docs/host-integration.md；DOM+單元測試 24 項（npm test）；demo 改 ES module 並示範 SDK；部署更新 Cloudflare Pages relay-market-demo

- 2026-12-24：連結 PRODUCTION-PLAN 主副本（relay-market-api docs/PRODUCTION-PLAN.md），不複製內容

- 2026-12-24：Web Component plugin（`plugin/relay-market.js`，`<relay-market>`，mock/api 雙模式）+ 宿主 demo（`demo/index.html`）+ 靜態部署文件（`docs/plugin-demo.md`，Cloudflare Pages 首選）
- 2026-12-24：README History 章節 + docs/CHANGELOG.md；修正狀態敘述與文件索引
- 2026-12-24：補齊 .gitignore、LICENSE 佔位、SECURITY.md、CI 靜態檢查 workflow、版本 badge（`f6e8029`）
- 2026-12-24：PoC 拆分進 repo：dashboard + 商城前端（上架/下單/escrow/餘額/重送/備援模板匯入匯出）、流程動畫 GIF/MP4/互動 HTML（`8f74657`）
- 2026-12-24：初始骨架：README + docs/architecture.md（`d4bb2b7`）

> 本 repo 全程 private；授權方式待定（見 LICENSE 佔位）。
