// 動態載入 Transformers.js
let transformers = null;

class LFMChatBot {
    constructor() {
        this.pipeline = null;
        this.isModelLoaded = false;
        
        this.initializeElements();
        this.setupEventListeners();
        this.loadModel();
    }

    initializeElements() {
        // DOM 元素
        this.loadingProgress = document.getElementById('loadingProgress');
        this.chatArea = document.getElementById('chatArea');
        this.progressBar = document.getElementById('progressBar');
        this.progressText = document.getElementById('progressText');
        this.modelStatus = document.getElementById('modelStatus');
        this.messageInput = document.getElementById('messageInput');
        this.sendButton = document.getElementById('sendButton');
        this.chatMessages = document.getElementById('chatMessages');
        this.typingIndicator = document.getElementById('typingIndicator');
        
        // 調試：檢查元素是否正確載入
        console.log('元素初始化狀態:', {
            loadingProgress: !!this.loadingProgress,
            progressBar: !!this.progressBar,
            progressText: !!this.progressText,
            chatArea: !!this.chatArea
        });
        
        // 確保進度條容器初始可見
        if (this.loadingProgress) {
            this.loadingProgress.style.display = 'block';
            console.log('進度條容器設置為可見');
        } else {
            console.error('找不到進度條容器元素!');
        }
    }

    setupEventListeners() {
        // 發送按鈕點擊事件
        this.sendButton.addEventListener('click', () => this.sendMessage());
        
        // 輸入框回車事件
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
    }

    async loadModel() {
        try {
            // 確保進度條容器是可見的，聊天區域是隱藏的
            if (this.loadingProgress) {
                this.loadingProgress.style.display = 'block';
            }
            if (this.chatArea) {
                this.chatArea.style.display = 'none';
            }
            
            this.updateProgress(10, '正在載入 Transformers.js...');
            
            // 檢測 WebGPU 支援
            const hasWebGPU = 'gpu' in navigator;
            const device = hasWebGPU ? "webgpu" : "wasm";
            console.log(`使用設備: ${device}${hasWebGPU ? ' (WebGPU 已啟用)' : ' (WebGPU 不支援，降級到 WASM)'}`);
            
            // 嘗試載入最新的開發版本來支援 LFM2
            if (!transformers) {
                try {
                    // 先嘗試最新版本
                    transformers = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@latest/dist/transformers.min.js');
                } catch (error) {
                    console.log('嘗試開發版本...');
                    // 如果失敗，嘗試開發版本
                    transformers = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.2.0/dist/transformers.min.js');
                }
            }
            
            this.updateProgress(30, '正在初始化 Gemma 3-270M ONNX 模型 (WebGPU + Q4)...');
            
            // 按照官方文檔載入 Gemma 3 270M 指令調優模型
            console.log('開始載入模型管道...');
            this.updateProgress(40, '開始下載 ONNX 模型文件...');
            
            this.pipeline = await transformers.pipeline(
                "text-generation",
                "onnx-community/gemma-3-270m-it-ONNX",
                { 
                    dtype: "q4", // 使用 Q4 量化以節省記憶體
                    device: device,
                    progress_callback: (progress) => {
                        console.log('Progress callback triggered:', progress);
                        
                        // 處理不同的進度狀態
                        if (progress.status === 'downloading' || progress.status === 'progress') {
                            const file = progress.file || 'model files';
                            
                            // 修正百分比計算 - 使用 loaded/total 而不是 progress 字段
                            let percent = '0.0';
                            let actualProgress = 0;
                            
                            if (progress.loaded && progress.total) {
                                actualProgress = progress.loaded / progress.total;
                                percent = (actualProgress * 100).toFixed(1);
                            } else if (progress.progress !== undefined) {
                                actualProgress = Math.min(progress.progress, 1.0); // 確保不超過 1
                                percent = (actualProgress * 100).toFixed(1);
                            }
                            
                            // 將實際進度映射到 40%-90% 範圍
                            const currentProgress = 40 + (actualProgress * 50);
                            
                            // 特別識別 ONNX 模型文件
                            let fileType = '';
                            if (file.includes('.onnx')) {
                                fileType = 'ONNX 模型';
                            } else if (file.includes('tokenizer')) {
                                fileType = '分詞器';
                            } else if (file.includes('config')) {
                                fileType = '配置文件';
                            } else {
                                fileType = '模型文件';
                            }
                            
                            // 顯示更詳細的下載信息
                            if (progress.loaded && progress.total) {
                                const loadedMB = (progress.loaded / 1024 / 1024).toFixed(1);
                                const totalMB = (progress.total / 1024 / 1024).toFixed(1);
                                this.updateProgress(currentProgress, `正在下載 ${fileType} (${file})... ${percent}% (${loadedMB}MB / ${totalMB}MB)`);
                            } else {
                                this.updateProgress(currentProgress, `正在下載 ${fileType} (${file})... ${percent}%`);
                            }
                        } else if (progress.status === 'loading') {
                            const file = progress.file || 'model files';
                            
                            // 修正百分比計算
                            let percent = '0.0';
                            let actualProgress = 0;
                            
                            if (progress.loaded && progress.total) {
                                actualProgress = progress.loaded / progress.total;
                                percent = (actualProgress * 100).toFixed(1);
                            } else if (progress.progress !== undefined) {
                                actualProgress = Math.min(progress.progress, 1.0);
                                percent = (actualProgress * 100).toFixed(1);
                            }
                            
                            const currentProgress = 40 + (actualProgress * 50);
                            
                            // 特別識別載入的文件類型
                            let fileType = '';
                            if (file.includes('.onnx')) {
                                fileType = 'ONNX 模型';
                            } else if (file.includes('tokenizer')) {
                                fileType = '分詞器';
                            } else {
                                fileType = '模型組件';
                            }
                            
                            this.updateProgress(currentProgress, `正在載入 ${fileType} (${file})... ${percent}%`);
                        } else if (progress.status === 'ready') {
                            this.updateProgress(95, '模型準備中...');
                        } else if (progress.status === 'initiate') {
                            this.updateProgress(35, '開始下載模型文件...');
                        } else {
                            // 處理其他未知狀態
                            console.log('未知進度狀態:', progress.status);
                            
                            if (progress.loaded && progress.total) {
                                const actualProgress = progress.loaded / progress.total;
                                const percent = (actualProgress * 100).toFixed(1);
                                const currentProgress = 40 + (actualProgress * 50);
                                this.updateProgress(currentProgress, `正在處理... ${percent}%`);
                            } else if (progress.progress !== undefined) {
                                const actualProgress = Math.min(progress.progress, 1.0);
                                const percent = (actualProgress * 100).toFixed(1);
                                const currentProgress = 40 + (actualProgress * 50);
                                this.updateProgress(currentProgress, `正在處理... ${percent}%`);
                            }
                        }
                        
                        // 強制觸發 UI 更新
                        setTimeout(() => {}, 0);
                    }
                }
            );

            this.updateProgress(100, '模型載入完成！');
            
            setTimeout(() => {
                this.onModelLoaded();
            }, 500);

        } catch (error) {
            console.error('模型載入失敗:', error);
            
            // 更詳細的錯誤信息
            let errorMessage = '模型載入失敗';
            if (error.message.includes('fetch')) {
                errorMessage = 'ONNX 模型下載失敗，請檢查網路連接';
            } else if (error.message.includes('onnx')) {
                errorMessage = 'ONNX 模型載入失敗';
            } else if (error.message.includes('WebGPU')) {
                errorMessage = 'WebGPU 初始化失敗，嘗試 WASM 模式';
            }
            
            this.updateProgress(0, errorMessage);
            
            // 降級到模擬模式
            this.onModelLoadError(error);
        }
    }

    updateProgress(percentage, text) {
        // 確保百分比在 0-100 之間
        percentage = Math.max(0, Math.min(100, percentage));
        
        // 確保進度條容器是可見的
        if (this.loadingProgress) {
            this.loadingProgress.style.display = 'block';
        }
        
        // 檢查元素是否存在
        if (!this.progressBar || !this.progressText) {
            console.error('進度條元素未找到!', {
                progressBar: this.progressBar,
                progressText: this.progressText,
                loadingProgress: this.loadingProgress
            });
            return;
        }
        
        // 添加平滑過渡效果
        this.progressBar.style.transition = 'width 0.3s ease';
        this.progressBar.style.width = `${percentage}%`;
        
        // 顯示百分比和狀態文字
        const percentText = `${percentage.toFixed(1)}%`;
        this.progressText.textContent = `${text} (${percentText})`;
        
        // 根據進度調整進度條顏色
        if (percentage >= 100) {
            this.progressBar.classList.remove('progress-bar-animated');
            this.progressBar.classList.add('bg-success');
        } else if (percentage >= 50) {
            this.progressBar.classList.add('bg-info');
        }
        
        console.log(`進度更新: ${percentText} - ${text}`, {
            progressBar: this.progressBar,
            progressText: this.progressText
        });
    }

    onModelLoaded() {
        this.isModelLoaded = true;
        
        // 檢測當前使用的設備
        const device = 'gpu' in navigator ? 'WebGPU' : 'WASM';
        
        // 更新狀態顯示
        this.modelStatus.innerHTML = `<i class="fas fa-check-circle me-1"></i>模型已就緒 (${device})`;
        this.modelStatus.className = 'badge bg-success';
        
        // 隱藏載入進度，顯示聊天區域
        this.loadingProgress.style.display = 'none';
        this.chatArea.style.display = 'flex';
        
        // 啟用輸入
        this.messageInput.disabled = false;
        this.sendButton.disabled = false;
        this.messageInput.focus();
    }

    onModelLoadError(error) {
        console.warn('使用模擬模式，因為模型載入失敗:', error.message);
        
        // 設置為模擬模式
        this.isModelLoaded = true;
        this.pipeline = null;
        
        // 更新狀態顯示
        this.modelStatus.innerHTML = '<i class="fas fa-exclamation-triangle me-1"></i>模擬模式';
        this.modelStatus.className = 'badge bg-warning';
        
        // 更新進度條
        this.progressText.textContent = '模型載入失敗，切換到模擬模式';
        this.progressBar.style.width = '100%';
        this.progressBar.className = 'progress-bar bg-warning';
        
        // 延遲切換到聊天介面
        setTimeout(() => {
            this.loadingProgress.style.display = 'none';
            this.chatArea.style.display = 'flex';
            
            // 啟用輸入
            this.messageInput.disabled = false;
            this.sendButton.disabled = false;
            this.messageInput.focus();
            
            // 添加說明訊息
            this.addMessage(
                '由於網路或瀏覽器限制，無法載入 AI 模型。目前在模擬模式下運行，我會盡力回答您的問題！', 
                'bot'
            );
        }, 1000);
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || !this.isModelLoaded) return;

        // 清空輸入框
        this.messageInput.value = '';
        
        // 添加用戶訊息
        this.addMessage(message, 'user');
        
        // 顯示輸入指示器
        this.showTypingIndicator();
        
        try {
            // 生成回應
            const response = await this.generateResponse(message);
            
            // 隱藏輸入指示器
            this.hideTypingIndicator();
            
            // 添加機器人回應
            this.addMessage(response, 'bot');
            
        } catch (error) {
            console.error('生成回應失敗:', error);
            this.hideTypingIndicator();
            this.addMessage('抱歉，我現在無法回應。請稍後再試。', 'bot');
        }
    }

    async generateResponse(userMessage) {
        try {
            console.log('Generating response for:', userMessage);
            
            // 如果有真實的模型管道，使用它
            if (this.pipeline) {
                // 根據官方文檔使用消息格式
                const messages = [
                    { role: "user", content: userMessage }
                ];

                // 根據官方文檔使用正確的生成參數
                const result = await this.pipeline(
                    messages,
                    {
                        max_new_tokens: 256,
                        do_sample: false,
                        // 設置適當的結束符
                        eos_token_id: [1, 2], // 多個結束標記
                        pad_token_id: 0,
                        temperature: 0.7,
                        top_p: 0.9,
                        repetition_penalty: 1.1,
                        // 添加停止標記
                        stop_strings: ["END", "<end>", "</s>", "<|endoftext|>"]
                    }
                );
                
                console.log('Raw pipeline result:', result);
                
                // 提取生成的文本
                if (result && result[0] && result[0].generated_text) {
                    let generatedText;
                    
                    // 如果返回的是完整對話，提取最後的回應
                    if (Array.isArray(result[0].generated_text)) {
                        const lastMessage = result[0].generated_text[result[0].generated_text.length - 1];
                        generatedText = lastMessage.content || lastMessage;
                    } else if (typeof result[0].generated_text === 'string') {
                        generatedText = result[0].generated_text;
                    } else {
                        generatedText = String(result[0].generated_text);
                    }
                    
                    // 清理回應，移除特殊標記
                    generatedText = this.cleanResponse(generatedText, userMessage);
                    
                    console.log('Cleaned response:', generatedText);
                    return generatedText || this.getIntelligentResponse(userMessage);
                }
                
                return this.getIntelligentResponse(userMessage);
                
            } else {
                // 模擬模式 - 提供智能回應
                return this.getIntelligentResponse(userMessage);
            }
            
        } catch (error) {
            console.error('生成回應時發生錯誤:', error);
            return this.getIntelligentResponse(userMessage);
        }
    }

    cleanResponse(response, originalMessage) {
        if (!response) return '';
        
        // 移除原始用戶消息（如果模型回傳了完整對話）
        let cleaned = response.replace(originalMessage, '').trim();
        
        // 移除常見的特殊標記和前綴
        cleaned = cleaned.replace(/^(user|assistant|User|Assistant):\s*/i, '');
        cleaned = cleaned.replace(/^(用戶|助手|使用者)[:：]\s*/i, '');
        
        // 修復不完整的代碼塊
        if (cleaned.includes('```') && !cleaned.match(/```[\s\S]*?```/)) {
            // 如果有開始的 ``` 但沒有結束的 ```，添加結束標記
            if (cleaned.split('```').length % 2 === 0) {
                cleaned += '\n```';
            }
        }
        
        // 移除不完整的句子（以標點符號或代碼塊結尾為準）
        if (!cleaned.match(/[。！？.!?]$/) && !cleaned.match(/```\s*$/)) {
            // 找到最後一個完整的句子
            const lastCompleteMatch = cleaned.match(/(.*[。！？.!?])/);
            if (lastCompleteMatch) {
                cleaned = lastCompleteMatch[1];
            } else if (cleaned.includes('```')) {
                // 如果包含代碼塊，保留到最後一個完整的代碼塊
                const codeBlockMatch = cleaned.match(/(.*```[\s\S]*?```)/);
                if (codeBlockMatch) {
                    cleaned = codeBlockMatch[1];
                }
            }
        }
        
        // 移除各種結束標記 - 包括重複的 END
        cleaned = cleaned.replace(/\bEND\b/gi, ''); // 移除所有 END 標記
        cleaned = cleaned.replace(/<end>/gi, '');
        cleaned = cleaned.replace(/<\/s>/gi, '');
        cleaned = cleaned.replace(/<\|endoftext\|>/gi, '');
        
        // 移除特殊 token
        cleaned = cleaned.replace(/<unused\d+>/g, '');  // 移除 unused tokens
        cleaned = cleaned.replace(/<\|.*?\|>/g, '');    // 移除其他特殊 tokens
        cleaned = cleaned.replace(/<[^>]*>/g, '');      // 移除 HTML 標籤
        
        // 處理重複的代碼行
        if (cleaned.includes('```')) {
            cleaned = cleaned.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
                // 移除代碼塊中的重複行
                const lines = code.split('\n');
                const uniqueLines = [];
                const seenLines = new Set();
                let consecutiveRepeats = 0;
                
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i].trim();
                    if (line === '' || !seenLines.has(line) || consecutiveRepeats < 2) {
                        uniqueLines.push(lines[i]);
                        if (seenLines.has(line)) {
                            consecutiveRepeats++;
                        } else {
                            consecutiveRepeats = 0;
                            seenLines.add(line);
                        }
                    }
                }
                
                return '```' + (lang || '') + '\n' + uniqueLines.join('\n') + '\n```';
            });
        }
        
        // 移除多餘的空白字符和換行（但保留代碼塊內的格式）
        cleaned = cleaned.replace(/\n{3,}/g, '\n\n'); // 最多兩個連續換行
        cleaned = cleaned.replace(/[ \t]+/g, ' '); // 合併空格但保留換行
        cleaned = cleaned.trim();
        
        // 移除重複的句子或片段（但不影響代碼塊）
        if (!cleaned.includes('```')) {
            const sentences = cleaned.split(/[。！？.!?]/);
            const uniqueSentences = [];
            const seenSentences = new Set();
            
            for (let sentence of sentences) {
                const trimmed = sentence.trim();
                if (trimmed.length > 0 && !seenSentences.has(trimmed.toLowerCase())) {
                    seenSentences.add(trimmed.toLowerCase());
                    uniqueSentences.push(trimmed);
                }
            }
            
            cleaned = uniqueSentences.join('。');
        }
        
        // 移除連續重複的詞語（但不影響代碼塊）
        if (!cleaned.includes('```')) {
            cleaned = cleaned.replace(/(\b\w+\b)(\s+\1\b){2,}/gi, '$1');
        }
        
        // 確保以適當的標點符號結尾
        if (cleaned && !cleaned.match(/[。！？.!?]$/) && !cleaned.match(/```\s*$/)) {
            cleaned += '。';
        }
        
        // 如果清理後的回應太短或只有特殊字符，返回空字符串
        if (cleaned.length < 3 || !/[a-zA-Z\u4e00-\u9fff`]/.test(cleaned)) {
            return '';
        }
        
        return cleaned;
    }

    getIntelligentResponse(userMessage) {
        const message = userMessage.toLowerCase();
        
        // 基於關鍵字的智能回應
        if (message.includes('你好') || message.includes('哈囉') || message.includes('hi') || message.includes('hello')) {
            return '您好！很高興見到您！有什麼我可以幫助您的嗎？';
        } else if (message.includes('謝謝') || message.includes('感謝')) {
            return '不客氣！很高興能幫助到您。還有其他問題嗎？';
        } else if (message.includes('再見') || message.includes('拜拜') || message.includes('bye')) {
            return '再見！希望我們的對話對您有幫助。期待下次聊天！';
        } else if (message.includes('名字') || message.includes('叫什麼')) {
            return '我是 Gemma 聊天機器人，基於 Google 的 Gemma 3-270M 指令調優模型。很高興認識您！';
        } else if (message.includes('天氣')) {
            return '抱歉，我目前無法獲取即時天氣資訊。建議您查看當地的天氣預報應用程式。';
        } else if (message.includes('時間') || message.includes('幾點')) {
            const now = new Date();
            return `現在的時間是 ${now.toLocaleString('zh-TW')}`;
        } else if (message.includes('怎麼樣') || message.includes('如何')) {
            return '這是個很好的問題！不過我需要更多具體資訊才能給您最佳的建議。能告訴我更多細節嗎？';
        } else if (message.includes('什麼') || message.includes('?') || message.includes('？')) {
            return '這確實是個值得探討的問題。雖然我現在在模擬模式下運行，但我會盡力基於常識來回答您。';
        } else {
            // 一般性回應
            return this.getFallbackResponse(userMessage);
        }
    }

    getFallbackResponse(userMessage) {
        const responses = [
            "這是一個很有趣的問題！讓我想想...",
            "我理解您的意思，這確實值得深入探討。",
            "根據我的理解，這個話題有很多不同的角度可以討論。",
            "感謝您的分享！我覺得這很有意思。",
            "這確實是個值得思考的問題。您有什麼特別的想法嗎？",
            "我很樂意和您討論這個話題。",
            "這個問題讓我想到了很多相關的事情。",
            "您提出了一個很好的觀點！"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    addMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        if (sender === 'bot') {
            avatarDiv.innerHTML = '<i class="fas fa-robot"></i>';
        }
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const textDiv = document.createElement('div');
        textDiv.className = 'message-text';
        
        // 如果是機器人消息，則解析 Markdown
        if (sender === 'bot' && typeof marked !== 'undefined') {
            // 配置 marked 選項
            marked.setOptions({
                highlight: function(code, lang) {
                    if (typeof hljs !== 'undefined' && lang && hljs.getLanguage(lang)) {
                        try {
                            return hljs.highlight(code, { language: lang }).value;
                        } catch (err) {
                            console.warn('代碼高亮失敗:', err);
                        }
                    }
                    // 如果沒有指定語言或高亮失敗，返回 HTML 轉義的代碼
                    return code.replace(/&/g, '&amp;')
                              .replace(/</g, '&lt;')
                              .replace(/>/g, '&gt;')
                              .replace(/"/g, '&quot;')
                              .replace(/'/g, '&#39;');
                },
                breaks: true,
                gfm: true,
                sanitize: false,
                smartypants: false
            });
            
            // 渲染 Markdown
            try {
                const html = marked.parse(text);
                textDiv.innerHTML = html;
                
                // 如果有代碼高亮，在 DOM 更新後應用
                setTimeout(() => {
                    if (typeof hljs !== 'undefined') {
                        const codeBlocks = textDiv.querySelectorAll('pre code:not(.hljs)');
                        codeBlocks.forEach(block => {
                            hljs.highlightElement(block);
                        });
                    }
                }, 0);
            } catch (error) {
                console.error('Markdown 解析錯誤:', error);
                textDiv.textContent = text;
            }
        } else {
            // 用戶消息或無 Markdown 庫時使用純文字
            textDiv.textContent = text;
        }
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = this.getCurrentTime();
        
        contentDiv.appendChild(textDiv);
        contentDiv.appendChild(timeDiv);
        
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        
        this.chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        this.typingIndicator.style.display = 'flex';
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.typingIndicator.style.display = 'none';
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString('zh-TW', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }
}

// 當頁面載入完成後初始化聊天機器人
document.addEventListener('DOMContentLoaded', () => {
    new LFMChatBot();
});
