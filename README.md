# 部桃｜國產醫材產品需求盤點

獨立 GitHub Pages 專案，不影響 taiwan-medical-procurement。

## 網站檔案
- index.html：前端頁面
- products.json.js：產品清單
- assets/slide-15.jpg 至 slide-64.jpg：簡報頁面圖片
- Code.gs：Google Apps Script 收件端

## 部署
本專案使用 GitHub Actions 部署 GitHub Pages。於 Repository Settings > Pages 將 Source 設為 GitHub Actions。

## 回覆資料庫
目前前端需填入 Google Apps Script Web App URL 才能集中收件。由公會 Google 帳號建立 Apps Script、執行 setup()，再部署 Web App。部署前請依公會及醫院資安規範確認存取權限及個資告知事項。

## 資料注意
產品清單及取證資訊係依提供之會員簡報彙整，非逐項TFDA資料庫查證；正式提供院方前，應由廠商確認型號、許可證字號及最新適用範圍。
