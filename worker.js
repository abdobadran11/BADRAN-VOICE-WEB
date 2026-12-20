import {TtsSession,stored} from '@mintplex-labs/piper-tts-web';
let session=null, active=false;
self.onmessage=async({data})=>{
 if(active)return;active=true;
 try{
  if(data.kind==='stored'){self.postMessage({type:'stored',voices:await stored()});return;}
  const progress=p=>self.postMessage({type:'progress',loaded:p.loaded,total:p.total,inference:p.url==='tts://inference-progress'});
  if(!session||session.voiceId!==data.voice){
   session=await TtsSession.create({voiceId:data.voice,progress,logger:msg=>self.postMessage({type:'log',message:msg}),wasmPaths:{
     onnxWasm:new URL('runtime/ort/',data.base).href,
     piperData:new URL('runtime/phon/piper_phonemize.data',data.base).href,
     piperWasm:new URL('runtime/phon/piper_phonemize.wasm',data.base).href
   }});
  }
  self.postMessage({type:'ready',voice:data.voice});
  if(data.kind==='generate'){
   const wav=await session.predict(data.text);
   if(!(wav instanceof Blob)||wav.size<44)throw Error('ملف صوت فارغ');
   self.postMessage({type:'audio',wav});
  }
 }catch(e){session=null;self.postMessage({type:'error',message:String(e?.message||e).slice(0,400)});}
 finally{active=false;}
};
