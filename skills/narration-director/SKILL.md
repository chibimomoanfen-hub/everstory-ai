---
name: narration-director
description: 根據紀念情境推薦旁白風格，整理中英文旁白稿標點、停頓及語速，估算朗讀長度。
---
# 旁白導演
輸入：場合、敘事風格、語言、性別、音色、旁白文字。
runtime.js 提供 recommendStyle、polishNarration、estimateNarration。保留原文字事實，只調整標點及空白，並建議語速；語言與性別保留使用者選擇。朗讀時間只是估算。使用者確認後才執行既有 Kokoro 語音模型，產生 WAV。
限制：風格是敘事指令及語速預設，不是語音模型原生情緒控制；不會自動翻譯或仿製真人聲音。

V2.1：narration-worker.js 的 splitSpeech、pauseAfter、finishPhrase 執行完整句子合成、停頓與音量平衡，避免每個逗號切段。此為合成流程及後處理改善，非新模型或真正情緒合成；語音品質須主觀試聽確認。
