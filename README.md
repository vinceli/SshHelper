# SSH Helper

多伺服器 SSH 連線管理工具，支援常用指令快捷鍵與歷史指令機制。

## 專案簡介

SSH Helper 是一款基於 Electron 的現代化連線管理工具，旨在提供高效的多主機 SSH 終端管理體驗。它具備直覺的終端介面，並支援針對特定主機設定「常用指令」與「歷史指令」群組，提升自動化運維效率。

## 主要功能

- **多伺服器管理**：同時開啟並切換多個 SSH 連線工作階段。
- **高效能終端**：採用 `xterm.js` 核心，提供流暢的終端操作體驗。
- **指令群組機制**：
    - **常用指令**：手動整理頻繁使用的維運指令。
    - **歷史指令**：針對特定情境整理的歷史執行紀錄。
    - **連線後腳本**：支援設定連線成功後自動執行的指令，並可自定義執行延遲時間（ms）。
    - **多主機指派**：指令群組可指派給一至多個主機，僅在對應主機的連線視窗中顯示。
- **主機備註機制**：支援為每台主機設定備註（Remarks），在側邊欄優先以此顯示主機名稱。
- **指令管理器**：全新的指令管理門戶，輕鬆維護所有群組與指令規則。
- **加密匯出匯入**：支援將所有連線與指令設定匯出為加密檔案（AES-256-CBC），匯入時需輸入相同密碼，確保資料安全性。
- **動態側邊欄**：自動偵測主機設定，僅在有設定指令群組時顯示控制面板。
- **現代化介面**：基於 React 打造，支援分頁系統與簡潔的 UI 配置。

## 技術棧

- **主體框架**：[Electron](https://www.electronjs.org/)
- **前端框架**：[React](https://react.dev/) + [Vite](https://vitejs.dev/)
- **樣式處理**：[Tailwind CSS](https://tailwindcss.com/)
- **狀態管理**：[Zustand](https://github.com/pmndrs/zustand)
- **SSH 通訊**：[ssh2](https://github.com/mscdex/ssh2)
- **終端模擬**：[xterm.js](https://xtermjs.org/)
- **資料持久化**：[electron-store](https://github.com/sindresorhus/electron-store)

## 開始使用

### 環境需求

- [Node.js](https://nodejs.org/) (建議使用最新 LTS 版本)
- [npm](https://www.npmjs.com/)

### 安裝步驟

```bash
git clone <repository-url>
cd SshHelper
npm install
```

### 開發模式

啟動應用程式進行開發：

```bash
npm run dev
```

### 專案打包

編譯並打包 Windows 執行檔（包含安裝程式與免安裝版）：

```bash
npm run build:win
```

打包完成後，檔案將生成於 `dist` 目錄下：
- **安裝版 (`ssh-helper-setup.exe`)**：標準 Windows 安裝程式。
- **免安裝版 (`ssh-helper.exe`)**：單一執行檔，可直接雙擊執行。

## 配置說明

應用程式使用 `electron-store` 將連線與指令設定儲存在本地電腦中，資料存放於標準的應用程式數據目錄下。

## 授權協議

MIT

Copyright © 2026 HappyLife
