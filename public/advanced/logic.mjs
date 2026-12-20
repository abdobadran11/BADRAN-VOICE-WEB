export const MODEL={url:'https://huggingface.co/mohammedaly22/VoiceTut-TTS-GGUF/resolve/2570789589759d14a56e45e16ef48a990f92ea8f/voicetut-tts-q8_0.gguf',size:1350264224,name:'voicetut-2570789-q8.gguf'};
export function validate({text,mode,transcript,consent,hasReference,speed}){
 text=text.trim();if(!text||text.length>600)throw Error('اكتب نصًا بطول 1–600 حرف.');
 if(!['clone','auto','design-male','design-female'].includes(mode))throw Error('وضع غير معروف.');
 if(mode==='clone'&&(!hasReference||!transcript.trim()||!consent))throw Error('اختر عينة واكتب نصها وأكد إذن الاستنساخ.');
 if(!['0.9','1','1.1'].includes(speed))throw Error('سرعة غير صالحة.');
 return text;
}
export function argsFor({text,mode,transcript,speed}){
 const a=['--task','tts','--family','omnivoice','--model','/model/model.gguf','--backend','webgpu','--threads','1','--language','arz','--text',text,'--request-option','speed='+speed,'--num-inference-steps','32','--out','/output.wav','--log'];
 if(mode==='clone')a.push('--voice-ref','/ref.wav','--reference-text',transcript.trim());
 if(mode==='design-male'||mode==='design-female')a.push('--instruct',mode==='design-male'?'male, adult, moderate pitch':'female, adult, moderate pitch');
 return a;
}
export function encodeWav(samples,rate){
 const b=new ArrayBuffer(44+samples.length*2),v=new DataView(b);
 const str=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 str(0,'RIFF');v.setUint32(4,b.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true);}
 return b;
}
