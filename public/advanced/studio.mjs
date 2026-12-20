import {MODEL,validate,argsFor,encodeWav} from './logic.mjs';
const $=id=>document.getElementById(id);let worker,controller,outputUrl,ready=false,busy=false;
function status(s){$('status').textContent=s}
function state(){ $('run').disabled=busy||!ready;$('stop').disabled=!busy;$('mode').disabled=busy;$('refbox').hidden=$('mode').value!=='clone'}
$('mode').onchange=state;
function log(s){$('log').textContent=($('log').textContent+s+'\n').slice(-12000)}
async function boot(){
 if(!isSecureContext||!navigator.gpu||!navigator.storage?.getDirectory)throw Error('يحتاج Chrome/Edge حديثًا مع WebGPU والتخزين المحلي.');
 if(!crossOriginIsolated){
   const registration=await navigator.serviceWorker.register('./isolate.js',{scope:'./'});
   await navigator.serviceWorker.ready;
   if(!sessionStorage.getItem('badran-voice-coi')){sessionStorage.setItem('badran-voice-coi','1');navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});if(registration.active)location.reload();return}
   throw Error('تعذر تفعيل عزل الذاكرة في المتصفح؛ جرّب إعادة فتح الصفحة.');
 }
 const gpu=await navigator.gpu.requestAdapter();if(!gpu||!gpu.features.has('shader-f16'))throw Error('كارت الشاشة أو المتصفح لا يدعم shader-f16 المطلوب.');
 if(typeof WebAssembly.Suspending!=='function')throw Error('هذا المتصفح لا يدعم JSPI المطلوب.');
 const probe=await fetch('./runtime/audiocpp_cli.js',{method:'HEAD'});if(!probe.ok)throw Error('بناء محرك VoiceTut غير منشور حتى الآن.');
 $('device').textContent='WebGPU متاح • استنساخ تجريبي على الجهاز';ready=true;state();status('جاهز لتحميل النموذج عند الطلب.');
}
async function getModel(signal){
 const root=await navigator.storage.getDirectory(),dir=await root.getDirectoryHandle('badran-voice-models',{create:true});
 const h=await dir.getFileHandle(MODEL.name,{create:true});let existing=await h.getFile();if(existing.size===MODEL.size)return existing;
 const estimate=await navigator.storage.estimate();if(estimate.quota-estimate.usage<MODEL.size)throw Error('مساحة التخزين المتاحة للمتصفح غير كافية (1.35 GB).');
 const r=await fetch(MODEL.url,{signal});if(!r.ok||!r.body)throw Error('تعذر تحميل الموديل: '+r.status);
 const out=await h.createWritable(),rd=r.body.getReader();let bytes=0;
 try{while(true){const {done,value}=await rd.read();if(done)break;bytes+=value.byteLength;if(bytes>MODEL.size)throw Error('حجم النموذج غير مطابق');await out.write(value);$('progress').value=100*bytes/MODEL.size;status('تحميل النموذج: '+Math.round(bytes/MODEL.size*100)+'%');}if(bytes!==MODEL.size)throw Error('تحميل ناقص');await out.close();}catch(e){await out.abort().catch(()=>{});await rd.cancel().catch(()=>{});throw e;}
 return h.getFile();
}
async function reference(file){
 if(file.size>30*1024*1024)throw Error('ملف العينة كبير جدًا');
 const context=new AudioContext();let decoded;try{decoded=await context.decodeAudioData(await file.arrayBuffer())}finally{await context.close()}
 if(decoded.duration<5||decoded.duration>15.1)throw Error('العينة يجب أن تكون بين 5 و15 ثانية.');
 const offline=new OfflineAudioContext(1,Math.ceil(decoded.duration*24000),24000);const source=offline.createBufferSource();source.buffer=decoded;source.connect(offline.destination);source.start();return encodeWav((await offline.startRendering()).getChannelData(0),24000);
}
function finish(){busy=false;state();if(worker)worker.terminate();worker=null;controller=null}
$('stop').onclick=()=>{controller?.abort();if(worker)worker.terminate();worker=null;status('تم إيقاف العملية.');finish()};
$('run').onclick=async()=>{
 if(busy||!ready)return;let input={text:$('target').value,mode:$('mode').value,transcript:$('transcript').value,consent:$('consent').checked,hasReference:!!$('ref').files[0],speed:$('speed').value};
 try{input.text=validate(input)}catch(e){status(e.message);return}
 busy=true;controller=new AbortController();const signal=controller.signal;state();$('progress').value=0;$('log').textContent='';$('download').hidden=true;
 try{
 const ref=input.mode==='clone'?await reference($('ref').files[0]):null;if(signal.aborted)return;
 const model=await getModel(signal);if(signal.aborted)return;
 worker=new Worker('./runtime/voice-worker.js');worker.onmessage=({data:d})=>{
 if(d.type==='log')log(d.line);else if(d.type==='status')status(d.message);else if(d.type==='error'){status('فشل المحرك: '+d.message);finish()}
 else if(d.type==='done'){if(outputUrl)URL.revokeObjectURL(outputUrl);outputUrl=URL.createObjectURL(new Blob([d.audio],{type:'audio/wav'}));$('output').src=outputUrl;$('download').href=outputUrl;$('download').hidden=false;$('progress').value=100;status('اكتمل التوليد المحلي. استمع للتأكد من الجودة.');finish()}
 };worker.onerror=e=>{status('خطأ تشغيل WebAssembly: '+e.message);finish()};
 worker.postMessage({model,ref,args:argsFor(input)});
 }catch(e){if(!signal.aborted){status(e.message);finish()}}
};
boot().catch(e=>{$('device').textContent='غير متاح على هذا الجهاز';status(e.message);state()});
