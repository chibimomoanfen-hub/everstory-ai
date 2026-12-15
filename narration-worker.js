// Local speech generation. Chinese uses upstream-recommended fp32, with WebGPU/CPU fallback.
function checkedSamples(audio){
 const raw=audio?.data??audio?.audio;
 if(!raw||!raw.length)throw Error('模型未回傳音訊取樣');
 if(audio.sampling_rate&&audio.sampling_rate!==24000)throw Error('語音取樣率不符');
 const data=Float32Array.from(raw);let peak=0,sum=0;
 for(const n of data){if(!Number.isFinite(n))throw Error('模型輸出無效數值');peak=Math.max(peak,Math.abs(n));sum+=n*n}
 const rms=Math.sqrt(sum/data.length);
 if(data.length<1200||peak<.003||rms<.0002)throw Error('模型回傳近乎靜音（峰值 '+peak.toFixed(5)+'）');
 return data;
}
self.onmessage=async({data:m})=>{try{
 const zh=m.language==='zh';
 const allowed=zh?['zf_001','zf_002','zm_009','zm_010']:['af_heart','af_bella','am_adam','am_michael','bf_emma','bf_lily','bm_george','bm_daniel'];
 if(!allowed.includes(m.voice))throw Error('請選擇與語言相符的聲音');
 const label=zh?'中文':'英文';
 self.postMessage({type:'status',text:'載入'+label+'語音模型，首次需下載模型檔…'});
 const lib=zh?await import('https://cdn.jsdelivr.net/npm/@uzen/kokoro-js@1.2.4/dist/kokoro.web.js'):await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js');
 if(lib.env)lib.env.allowLocalModels=false;
 const id=zh?'onnx-community/Kokoro-82M-v1.1-zh-ONNX':'onnx-community/Kokoro-82M-v1.0-ONNX';
 const chunks=zh?m.text.split(/(?<=[。！？；，\n])/u).flatMap(s=>s.match(/.{1,60}/gu)||[]).map(s=>s.trim()).filter(Boolean):m.text.split(/(?<=[.!?;]\s)|\n+/u).flatMap(s=>{const out=[];let line='';for(const word of s.trim().split(/\s+/)){if(line&&(line+' '+word).length>160){out.push(line);line=word}else line+=(line?' ':'')+word}if(line)out.push(line);return out});
 // Ignore punctuation-only fragments: they are pauses, not spoken text.
 const spoken=chunks.filter(s=>/[\p{L}\p{N}]/u.test(s));
 if(!spoken.length)throw Error('旁白沒有可朗讀文字');
 const variants=[];
 if(zh&&m.engine!=='cpu'&&self.navigator?.gpu){try{if(await self.navigator.gpu.requestAdapter())variants.push({device:'webgpu',dtype:'fp32'})}catch{}}
 variants.push({device:'wasm',dtype:zh?'fp32':'q8'});
 let parts=[],length=0;const gap=4800;let lastError='',chosen='';
 for(const config of variants){
  let tts;
  try{
   parts=[];length=0;chosen=config.device+'/'+config.dtype;
   self.postMessage({type:'status',text:'載入'+label+'語音模型（'+chosen+'）…'});
   tts=await lib.KokoroTTS.from_pretrained(id,{...config,...(zh?{voicePath:'https://huggingface.co/'+id+'/resolve/main/voices'}:{}),progress_callback:p=>{if(p.status==='progress'&&Number.isFinite(p.progress))self.postMessage({type:'status',text:'下載'+label+'語音模型 '+Math.round(p.progress)+'% · '+(p.file||'')})}});
   if(tts.voices&&!Object.prototype.hasOwnProperty.call(tts.voices,m.voice))throw Error('所選音色不在模型清單');
   for(let i=0;i<spoken.length;i++){
    self.postMessage({type:'status',text:'生成'+label+'旁白 '+(i+1)+'／'+spoken.length+' 段 · '+chosen});
    const audio=await tts.generate(spoken[i],{voice:m.voice,speed:m.speed});
    const data=checkedSamples(audio);
    parts.push(data);length+=data.length+(i<spoken.length-1?gap:0);
    if(length>24000*180)throw Error('旁白超過180秒，請縮短文字');
   }
   lastError='';break;
  }catch(e){lastError=e?.message||String(e);self.postMessage({type:'status',text:chosen+' 未成功：'+lastError+'。'+(config.device==='webgpu'?'改用 CPU 相容模式。':'')});}
  finally{try{await tts?.model?.dispose?.()}catch{}}
 }
 if(lastError)throw Error('語音推論失敗（'+chosen+'）：'+lastError+'。請試用短句或其他音色；仍失敗可錄音／上傳音檔。');
 const wav=new ArrayBuffer(44+length*2),v=new DataView(wav);
 const str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};str(0,'RIFF');v.setUint32(4,36+length*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,24000,true);v.setUint32(28,48000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,length*2,true);
 let pos=0,peak=0;for(let i=0;i<parts.length;i++){for(const sample of parts[i]){const x=Number.isFinite(sample)?Math.max(-1,Math.min(1,sample)):0;peak=Math.max(peak,Math.abs(x));v.setInt16(44+pos++*2,Math.round(x*32767),true)}if(i<parts.length-1)pos+=gap}
 if(peak<.003)throw Error('語音音量過低，未產生有效旁白');
 self.postMessage({type:'result',blob:new Blob([wav],{type:'audio/wav'}),duration:length/24000,engine:chosen});
 }catch(e){self.postMessage({type:'error',text:e?.message||String(e)})}};