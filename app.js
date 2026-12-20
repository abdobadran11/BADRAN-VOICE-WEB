import {validText,fileName,percentage,VOICES} from './logic.js';
const $=x=>document.getElementById(x);let worker,busy=false,operation='',objectURL=null,cached=new Set(),readyVoice=null,available=false;
const base=new URL('./',location.href).href;
function message(text,error=false){$('message').textContent=text;$('message').classList.toggle('error',error)}
function update(){
 $('count').textContent=$('script').value.length+' / 3000';
 $('generate').disabled=busy||!available||!$('script').value.trim();
 $('prepare').disabled=busy||!available;
 $('voice').disabled=busy;
 $('cancel').hidden=!busy;
 $('modelState').textContent=readyVoice===$('voice').value?'المحرك جاهز':cached.has($('voice').value)?'الموديل مخزن على الجهاز':'سيُنزّل عند أول استخدام (~63 MB)';
}
function end(){busy=false;operation='';update()}
function spawn(){
 available=false;worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
 worker.onmessage=({data:d})=>{
  if(d.type==='stored'){cached=new Set(d.voices);available=true;update()}
  else if(d.type==='progress'){const p=percentage(d.loaded,d.total);$('progress').value=p??0;message((d.inference?'توليد الصوت':'تحميل النموذج')+(p===null?'…':': '+p+'%'))}
  else if(d.type==='log'&&/TTS inference|onnxruntime/.test(d.message)){message('تهيئة المحرك المحلي أو توليد الصوت…')}
  else if(d.type==='ready'){readyVoice=d.voice;cached.add(d.voice);update();if(operation==='prepare'){$('progress').value=100;message('المحرك جاهز للتوليد.');end()}else message('جارٍ توليد الصوت…')}
  else if(d.type==='audio'){if(objectURL)URL.revokeObjectURL(objectURL);objectURL=URL.createObjectURL(d.wav);$('audio').src=objectURL;$('audio').playbackRate=Number($('rate').value);$('download').href=objectURL;$('download').download=fileName($('title').value);$('result').hidden=false;$('empty').hidden=true;$('progress').value=100;message('تم توليد الصوت على جهازك.');end()}
  else if(d.type==='error'){message('تعذّر التنفيذ: '+d.message,true);if(busy){worker.terminate();readyVoice=null;spawn();worker.postMessage({kind:'stored'});}end()}
 };
 worker.onerror=()=>{message('تعذّر تشغيل المحرك على هذا المتصفح. جرّب Chrome حديثًا.',true);readyVoice=null;available=false;end();worker.terminate()};
}
function start(kind){if(busy||!available)return;try{
 const voice=$('voice').value;if(!VOICES.includes(voice))throw Error('صوت غير متاح');
 const text=kind==='generate'?validText($('script').value):'';
 busy=true;operation=kind;$('progress').value=0;update();message('تهيئة النموذج؛ قد يستغرق الاستخدام الأول بعض الوقت…');worker.postMessage({kind,voice,text,base});
 }catch(e){message(e.message,true);end()}}
$('script').oninput=update;$('voice').onchange=()=>{if(worker){worker.terminate();readyVoice=null;spawn();worker.postMessage({kind:'stored'});}update()};$('rate').oninput=()=>{$('rateOut').value=Number($('rate').value).toFixed(2)+'×';$('audio').playbackRate=Number($('rate').value)};
$('import').onclick=()=>$('file').click();$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;if(f.size>200000){message('ملف النص كبير جدًا.',true);return}$('script').value=(await f.text()).slice(0,3000);update()};
$('example').onclick=()=>{$('script').value='أهلًا بكم في استوديو بدران. نُقدّم لكم اليوم تقريرًا موجزًا عن أحدث الفعاليات والخدمات. شكرًا لمتابعتكم.';update()};
$('generate').onclick=()=>start('generate');$('prepare').onclick=()=>start('prepare');$('cancel').onclick=()=>{worker.terminate();readyVoice=null;spawn();worker.postMessage({kind:'stored'});message('تم إيقاف العملية.');end()};
$('audio').onloadedmetadata=()=>{$('duration').textContent=Number.isFinite($('audio').duration)?Math.round($('audio').duration)+' ثانية':'—'};
try{
 if(!window.isSecureContext||!navigator.storage?.getDirectory||typeof WebAssembly==='undefined'||!window.Worker)throw Error('يتطلب متصفحًا حديثًا يدعم WASM والتخزين المحلي، عبر HTTPS.');
 spawn();$('device').textContent='معالجة محلية · CPU';worker.postMessage({kind:'stored'});message('جاهز. اختر النص والصوت.');
}catch(e){message(e.message,true);$('device').textContent='غير مدعوم'}
update();
if('serviceWorker' in navigator)navigator.serviceWorker.register(new URL('sw.js',base)).catch(()=>{});
