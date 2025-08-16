# Gemma 聊天機器人

一個使用 Transformers.js 和 Google Gemma 3-270M 模型的純前端聊天機器人應用，支援 WebGPU 加速。

## 功能特色

- 🤖 **最新 AI 模型**：使用 Google Gemma 3-270M 指令調優模型（FP32 精度）
- ⚡ **硬體加速**：WebGPU 加速優先，自動 WASM 降級
- 📊 **即時進度**：模型載入進度顯示
- 💬 **智能對話**：支援繁體中文對話
- 📱 **響應式設計**：桌面和移動設備完美適配
- � **純前端**：無需後端服務器，完全在瀏覽器中運行

## 技術架構

- **前端框架**: 純 HTML/CSS/JavaScript
- **UI 框架**: Bootstrap 5
- **ML 框架**: Transformers.js (最新版)
- **模型**: onnx-community/gemma-3-270m-it-ONNX
- **量化**: FP32 (32位浮點數精度)
- **硬體加速**: WebGPU (Chrome 113+) / WebAssembly (降級)
- **圖標**: Font Awesome

## 快速開始

### 本地運行

1. 克隆項目到本地
2. 使用任何 HTTP 服務器運行（因為需要載入 ONNX 模型）

```bash
# 使用 Python 簡易服務器
python -m http.server 8000

# 使用 Node.js http-server
npx http-server

# 使用 PHP 內建服務器
php -S localhost:8000
```

3. 在瀏覽器中打開 `http://localhost:8000`

### 文件結構

```
lfm-chat/
├── index.html          # 主頁面
├── style.css          # 樣式文件
├── app.js             # 主要邏輯
└── README.md          # 說明文件
```

## 使用說明

1. **模型載入**: 應用啟動時會自動下載並載入 LFM2-350M ONNX 模型
2. **進度顯示**: 載入過程中會顯示詳細的下載和載入進度
3. **開始聊天**: 模型載入完成後即可開始與機器人對話

## 技術細節

### 模型信息
- **模型來源**: https://huggingface.co/onnx-community/gemma-3-270m-it-ONNX
- **基礎模型**: Google Gemma 3 270M 指令調優版本
- **模型類型**: Transformer 架構，專門為指令跟隨優化
- **參數量**: 270M
- **量化**: FP32 (32位浮點數精度)
- **專長**: 指令跟隨、對話、問答

### 硬體加速
- **WebGPU**: Chrome 113+ 支援，提供最佳性能
- **WebAssembly**: 作為降級選項，相容性更好
- **自動檢測**: 根據瀏覽器能力自動選擇最佳執行環境

### Transformers.js 配置
- 使用最新版本獲得最佳 Gemma 支援
- 支援進度回調顯示下載狀態
- 智能模型緩存機制
- 標準聊天格式

### 瀏覽器要求
- 支援 ES6+ 語法
- 支援 WebAssembly
- 建議使用現代瀏覽器 (Chrome 88+, Firefox 85+, Safari 14+)
- WebGPU 支援可選（Chrome 113+）

## 自定義

### 更換模型
如需使用其他 HuggingFace 模型，請修改 `app.js` 中的 `modelId`:

```javascript
this.modelId = 'YOUR_MODEL_ID_HERE';
```

### 調整生成參數
在 `generateResponse` 方法中修改生成參數：

```javascript
const result = await this.pipeline(messages, {
    max_new_tokens: 256,    // 最大生成長度
    temperature: 0.3,       // 創造性程度
    top_p: 0.9,            // 核採樣
    repetition_penalty: 1.05 // 重複懲罰
});
```

### 調整樣式
編輯 `style.css` 文件來自定義界面外觀。

## 注意事項

1. **首次載入**: 第一次使用需要下載模型文件，可能需要幾分鐘時間
2. **瀏覽器緩存**: 模型文件會被瀏覽器緩存，後續訪問會更快
3. **記憶體使用**: 模型載入需要較多記憶體，建議關閉其他佔用記憶體的標籤頁
4. **網路連接**: 需要穩定的網路連接來下載模型
5. **硬體加速**: 支援 WebGPU 的瀏覽器會有更好的效能

## 疑難排解

### 模型載入失敗
- 檢查網路連接
- 確認瀏覽器支援 WebAssembly
- 嘗試清除瀏覽器緩存後重新載入
- 檢查瀏覽器控制台是否有錯誤訊息

### 推理速度慢
- 關閉其他佔用資源的應用程式
- 使用支援 WebGPU 的瀏覽器
- 確保有足夠的可用記憶體
- 嘗試使用桌面版瀏覽器而非移動版

### Transformers.js 載入失敗
- 檢查 CDN 連接
- 確認瀏覽器支援現代 JavaScript 功能
- 嘗試重新整理頁面

## 開發計劃

- [ ] 支援更多語言模型
- [ ] 添加對話歷史保存
- [ ] 實現模型參數調整
- [ ] 添加語音輸入/輸出
- [ ] 支援文件上傳

## 授權

本項目基於 MIT 授權條款開源。

## 貢獻

歡迎提交 Issue 和 Pull Request！
