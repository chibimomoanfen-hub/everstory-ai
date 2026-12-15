# EverStory AI｜時光拾憶：期末個人專題報告（草稿）

## 摘要
本專題設計一套以瀏覽器端多模態人工智慧為基礎的數位敘事工具，協助使用者整合照片、影片、語音及文字，將分散的生活紀錄轉換為可編輯的故事與紀念短片。其設計依循數位敘事、多媒體呈現及人機協作觀點。V0.2 已建立影像描述、語音轉錄與文字生成模型的呼叫流程，提供人工校訂、分鏡編輯、錄音旁白、字幕、背景音樂及短片匯出。初步程式檢查通過，實際模型推論及影片品質仍待驗證。

## 一、開發動機與目的
旅遊、家庭聚會與人生紀念活動常留下大量零散媒體，使用者需要耗費時間分類、撰寫敘事及剪輯。EverStory AI 將照片描述、錄音文字化與人機協作整合成簡化的敘事流程，降低操作門檻，保留素材所有者對敘事內容的決定權。專題目標為檢驗免費本機模型方案的可行性，而非證明已具備商業產品效能。

## 二、學理基礎
數位敘事將個人敘事與多媒體表達結合，提供將生活經驗轉化為可分享內容的設計方向（Robin, 2008）。多媒體學習觀點指出文字與圖像的適當搭配有助於理解（Mayer & Fiorella, 2021）；本系統將其作為資訊呈現設計參考，而非主張已提升使用者學習成效。人機互動設計則強調呈現 AI 能力與限制、支援使用者校正等原則（Amershi et al., 2019），因此系統保留描述、逐字稿與故事草稿的人工校訂步驟。

## 三、系統架構與核心機制
使用者匯入照片、影片及錄音；ViT-GPT2 產生照片或影片首幀描述，Whisper tiny 將短錄音轉為文字（Radford et al., 2023）。使用者確認分析結果並輸入真實背景，Qwen2.5-0.5B-Instruct 根據文字資料生成敘事草稿。這是分階段、文字層級的多模態融合，不是端到端單一多模態模型。使用者將校訂草稿加入分鏡、安排順序，再以 Canvas 及 MediaRecorder 製作字幕與轉場影片，搭配 Web Audio 混音。所有模型推論設計為在瀏覽器執行，首次下載需連網，無須付費推論 API。

### 研究問題（待驗證）
1. 本機 AI 是否能辨識示範影像與轉錄中文短錄音？
2. 敘事草稿是否保留使用者提供的事實，並具敘事連貫性？
3. 使用者能否完成從素材匯入到可播放影片的任務？
4. 首次模型下載、運算時間及裝置相容性會造成哪些使用限制？

### 因果迴路（CLD，概念假設，非實證）
R1：素材校訂品質 (+) → 故事事實一致性 (+) → 使用者信任 (+) → 校訂參與意願 (+) → 素材校訂品質。
B1：模型運算負荷 (+) → 等候時間 (+) → 使用意願 (−) → 使用次數 (+) → 累積運算負荷。
CLD 用於整理可能的設計影響，不代表已建立或驗證因果關係。

## 四、驗證方式
採任務導向的功能測試與人工內容核對：以公開貓照片檢查影像描述、公開英文短音檔及自錄中文測試音檔檢查轉錄、虛構情境文字檢查敘事事實一致性，並使用分鏡與短片輸出檢查字幕、轉場及聲音。依 TESTING.md 記錄成功、失敗、實際輸出、耗時與錯誤。此時無正式樣本或使用者研究結果。

## 五、開發現況、限制與展望
GitHub Pages V0.1 已正常顯示。V0.2 已提交程式碼，通過語法與模擬 DOM 基礎分鏡檢查，尚待真實瀏覽器驗收。初版不進行人物身分辨識、不模擬逝者聲音、不上傳私人媒體至推論服務，影像描述主要為英文，影片匯出以首幀代替原始動態剪輯。文字模型可能錯誤或生成簡體文字；影片格式依瀏覽器支援，匯出需保持分頁開啟。未來應改善模型效能、資料來源標註、長影片編輯及本機專案保存，並評估可近用性與授權。

## 六、10 頁期末簡報規劃
| 頁 | 主題 | 視覺與內容 |
|---|---|---|
| 1 | EverStory AI｜時光拾憶 | 品牌插畫、核心價值、網址 |
| 2 | 零散記憶的整理困境 | 素材到成品的前後對照 |
| 3 | 產品應用情境 | 旅行、聚會、婚禮、家庭、追思 |
| 4 | 學理基礎 | 數位敘事、多媒體呈現、人機協作與引文 |
| 5 | 多模態研究架構 | 影像、語音、文字 → 分階段融合 → 故事 |
| 6 | 核心機制與 CLD | 模型推論、人工校訂與正負迴路 |
| 7 | 系統操作 | 放入真實 V0.2 實測截圖 |
| 8 | 影片製作 | 字幕、旁白、音樂、轉場與實際短片 |
| 9 | 驗收結果與限制 | 實測成功率、錯誤與耗時（待填） |
| 10 | 結論及未來發展 | 免費本機方案、隱私、可行性與作品連結 |
此為簡報內容規劃，並非已完成的最終 PPT 檔。驗收後再補入真實結果。

## 參考文獻（APA 7）
Amershi, S., Weld, D., Vorvoreanu, M., Fourney, A., Nushi, B., Collisson, P., Suh, J., Iqbal, S., Bennett, P. N., Inkpen, K., Teevan, J., Kikin-Gil, R., & Horvitz, E. (2019). Guidelines for human-AI interaction. In *Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems* (pp. 1–13). Association for Computing Machinery. https://doi.org/10.1145/3290605.3300233

Mayer, R. E., & Fiorella, L. (Eds.). (2021). *The Cambridge handbook of multimedia learning* (3rd ed.). Cambridge University Press. https://doi.org/10.1017/9781108894333

Radford, A., Kim, J. W., Xu, T., Brockman, G., McLeavey, C., & Sutskever, I. (2023). Robust speech recognition via large-scale weak supervision. In A. Krause, E. Brunskill, K. Cho, B. Engelhardt, S. Sabato, & J. Scarlett (Eds.), *Proceedings of the 40th International Conference on Machine Learning* (Vol. 202, pp. 28492–28518). PMLR. https://proceedings.mlr.press/v202/radford23a.html

Robin, B. R. (2008). Digital storytelling: A powerful technology tool for the 21st century classroom. *Theory Into Practice, 47*(3), 220–228. https://doi.org/10.1080/00405840802153916

## 技術文件（模型與瀏覽器）
- Transformers.js v3.8.1: https://huggingface.co/docs/transformers.js/v3.8.1/en/api/pipelines
- ViT-GPT2: https://huggingface.co/Xenova/vit-gpt2-image-captioning
- Whisper tiny: https://huggingface.co/Xenova/whisper-tiny
- Qwen2.5-0.5B-Instruct: https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct
- Canvas captureStream: https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream
- MediaRecorder: https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder
