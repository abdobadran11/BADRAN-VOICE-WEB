import {mkdir,copyFile,readdir} from 'node:fs/promises';
const ort='node_modules/onnxruntime-web/dist';
const phon='node_modules/@diffusionstudio/piper-wasm/build';
await mkdir('public/runtime/ort',{recursive:true});
await mkdir('public/runtime/phon',{recursive:true});
for(const file of await readdir(ort)) if(/^ort-wasm(?:-simd)?(?:-threaded)?\.wasm$/.test(file)) await copyFile(ort+'/'+file,'public/runtime/ort/'+file);
for(const file of ['piper_phonemize.wasm','piper_phonemize.data']) await copyFile(phon+'/'+file,'public/runtime/phon/'+file);
