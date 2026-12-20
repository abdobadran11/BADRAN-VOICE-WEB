export const VOICES=['ar_JO-kareem-medium','ar_JO-kareem-low'];
export function validText(value){const text=String(value).trim();if(!text||text.length>3000)throw Error('اكتب نصًا من 1 إلى 3000 حرف.');return text}
export function fileName(title){return (String(title).trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,100)||'تعليق-صوتي')+'.wav'}
export function percentage(loaded,total){return Number.isFinite(loaded)&&Number.isFinite(total)&&total>0?Math.max(0,Math.min(100,Math.round(loaded/total*100))):null}
