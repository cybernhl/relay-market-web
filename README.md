# relay-market-web

[![CI](https://github.com/cybernhl/relay-market-web/actions/workflows/ci.yml/badge.svg)](https://github.com/cybernhl/relay-market-web/actions/workflows/ci.yml)

Version: `v0.1.0-poc`（PoC 階段，介面可能變更）

Anonymous matching marketplace web frontend — listings, orders, escrow and account UI. Talks only to the marketplace API.

匿名撮合商城前端：上架、下單、escrow、帳戶介面，只呼叫後端 API

## 職責

商城前端：假名上架/選購/下單、escrow 與帳戶餘額、訂單狀態、重送按鈕、備援設定介面。獨立部署，只呼叫 relay-market-api 的 HTTPS API，不直連任何傳輸層。

## 與其他 repo 的關係

| Repo | 職責 |
|---|---|
| relay-market-web | 商城前端 |
| relay-market-api | 商城後端 |
| relay-init-gateway | 信令閘道 |
| relay-sdk-core | SDK 共用核心（私有） |
| relay-sdk-server | 加工端 SDK |
| relay-sdk-client | 執行端 SDK |

## 狀態

PoC 規劃中：機制已在本地 PoC 驗證，本 repo 為正式拆分骨架，尚未發布。

## 文件

見 [docs/](docs/README.md)。

## 展示

![匿名撮合商城平台流程動畫](docs/assets/marketplace-animation.gif)

- MP4 版：[docs/assets/marketplace-animation.mp4](docs/assets/marketplace-animation.mp4)（GitHub README 不保證內嵌播放 MP4，以 GIF 為主）
- 互動版：[docs/marketplace-animation.html](docs/marketplace-animation.html)（離線開啟，14 步）

## PoC 程式碼

`index.html` / `marketplace.html` + `app.js` / `marketplace.js` / `styles.css`：dashboard 與商城頁（上架、選購、下單、escrow、餘額、重送、備援模板匯入/匯出），只呼叫 relay-market-api 的 HTTP API。本地預覽：`python3 -m http.server 18083` 後開 `http://127.0.0.1:18083/marketplace.html`（需後端 API 在 18082）。
