# relay-market-web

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
