<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->
- [x] Verify that the copilot-instructions.md file in the .github directory is created.

- [x] Clarify Project Requirements
	純前端聊天機器人應用：
	- 使用 CDN（不需要 npm/build 工具）
	- 使用 ONNX.js 載入 HuggingFace 模型：https://huggingface.co/onnx-community/LFM2-350M-ONNX 的 model_q4f16.onnx
	- 顯示模型載入進度
	- 聊天機器人介面

- [x] Scaffold the Project
	已創建純前端聊天機器人項目結構：
	- index.html：主要 HTML 頁面，包含 Bootstrap UI 和進度顯示
	- style.css：完整的響應式樣式設計
	- app.js：LFM 模型載入和聊天邏輯
	- README.md：詳細的項目說明文件

- [x] Customize the Project
	已完成項目定制：
	- 集成 ONNX.js 用於模型載入和推理
	- 實現 HuggingFace LFM2-350M 模型下載和載入
	- 添加詳細的進度顯示功能
	- 創建完整的聊天機器人介面
	- 實現響應式設計和現代化 UI

- [x] Install Required Extensions
	無需安裝擴展 - 這是純前端項目使用 CDN

- [x] Compile the Project
	無需編譯 - 這是純前端項目，所有依賴通過 CDN 載入

- [x] Create and Run Task
	已創建並啟動 HTTP 服務器任務：
	- 使用 Python HTTP 服務器在端口 8000 運行
	- 任務在背景運行，可通過 http://localhost:8000 訪問

- [x] Launch the Project
	已在簡易瀏覽器中啟動項目：http://localhost:8000

- [x] Ensure Documentation is Complete
	文檔已完成：
	- README.md 包含完整的項目說明、使用指南和技術細節
	- copilot-instructions.md 記錄了完整的設置過程
