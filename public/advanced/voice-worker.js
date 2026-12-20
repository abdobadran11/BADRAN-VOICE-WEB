/* Local CLI bridge for pinned audio.cpp runtime. */
importScripts('audiocpp_cli.js');
self.onmessage=async({data})=>{try{
 self.postMessage({type:'status',message:'تهيئة المحرك المحلي…'});
 const m=await createAudioCpp({mainScriptUrlOrBlob:new URL('audiocpp_cli.js',self.location.href).href,locateFile:p=>new URL(p,self.location.href).href,print:line=>self.postMessage({type:'log',line}),printErr:line=>self.postMessage({type:'log',line})});
 if(!m.WORKERFS)throw Error('هذا البناء لا يدعم نموذج الملفات الكبير.');
 m.FS.mkdir('/model');m.FS.mount(m.WORKERFS,{blobs:[{name:'model.gguf',data:data.model}]},'/model');
 if(data.ref)m.FS.writeFile('/ref.wav',new Uint8Array(data.ref));
 self.postMessage({type:'status',message:'جارٍ استخراج بصمة الصوت وتوليد التسجيل على WebGPU…'});
 const code=await m.callMain(data.args);if(code!==0)throw Error('audio.cpp exit '+code);
 const audio=m.FS.readFile('/output.wav');if(audio.length<44||String.fromCharCode(...audio.slice(0,4))!=='RIFF')throw Error('لا يوجد ملف WAV صالح.');
 self.postMessage({type:'done',audio},[audio.buffer]);
 }catch(e){self.postMessage({type:'error',message:String(e?.message||e)})}};
