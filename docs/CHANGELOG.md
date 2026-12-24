# relay-market-web CHANGELOG

## v0.1.0-poc（2026-12-24）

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
