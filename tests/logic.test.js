import test from 'node:test';
import assert from 'node:assert/strict';
import {validText,fileName,percentage,VOICES} from '../logic.js';
test('Arabic text validation',()=>{assert.equal(validText(' مرحبا '),'مرحبا');assert.throws(()=>validText(' '));assert.throws(()=>validText('أ'.repeat(3001)))});
test('safe audio filename',()=>{assert.equal(fileName('صوت/تجربة'),'صوت_تجربة.wav');assert.equal(fileName(' '),'تعليق-صوتي.wav')});
test('progress boundaries',()=>{assert.equal(percentage(50,100),50);assert.equal(percentage(200,100),100);assert.equal(percentage(1,0),null)});
test('known browser model ids',()=>{assert.deepEqual(VOICES,['ar_JO-kareem-medium','ar_JO-kareem-low'])});
