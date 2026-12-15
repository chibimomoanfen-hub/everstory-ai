// Keep compute off the UI thread. A fresh worker per AI operation releases its model.
let lib,model,modelKey;
self.onmessage=async({data:m})=>{
 try{
  if(!lib){lib=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');lib.env.allowLocalModels=false;lib.env.useBrowserCache=true;if(lib.env.backends?.onnx?.wasm)lib.env.backends.onnx.wasm.numThreads=1}
  const key=m.task+':'+m.model;
  if(modelKey!==key){if(model)await model.dispose();model=null;self.postMessage({id:m.id,type:'phase',text:'載入本機 AI 模型…'});model=await lib.pipeline(m.task,m.model,{device:'wasm',dtype:m.dtype,progress_callback:p=>self.postMessage({id:m.id,type:'progress',p:{status:p.status,progress:p.progress,file:p.file}})});modelKey=key}
  self.postMessage({id:m.id,type:'phase',text:'模型已載入，正在本機運算…'});
  let input=m.input;if(m.task==='image-to-text')input=await lib.RawImage.fromBlob(input);
  const result=await model(input,m.options);self.postMessage({id:m.id,type:'result',result});
 }catch(e){self.postMessage({id:m.id,type:'error',message:e?.message||String(e)})}
};