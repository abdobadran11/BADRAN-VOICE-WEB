# BADRAN VOICE STUDIO — Web Edition
واجهة عربية مستقلة تعمل على الهاتف والكمبيوتر داخل المتصفح، ولا تحتاج Python. محرك Piper عبر WebAssembly + ONNX Runtime Web (CPU). الموديل يُحمّل من Hugging Face ويحفظ في OPFS. النص المعالج لا يرسل إلى خدمات توليد خارجية. WAV حقيقي بعد نجاح التوليد. درجة low وmedium لنفس صوت كريم العربي، ليستا مذيعين مستقلين أو لهجة مصرية مخصصة. لا يدعم الاستنساخ في V1.

```bash
npm ci
npm test
npm run build
npm run dev
```

الصفحة تتطلب HTTPS أو localhost، ومتصفحًا حديثًا. ملفات WASM تُضمّن في ناتج البناء من حزم npm المثبتة؛ أول استخدام يحتاج شبكة لتحميل الموديل. التخزين قد يفرغه المتصفح. التخزين المؤقت يساعد في العمل دون اتصال بعد التحميل لكنه ليس ضمانًا على كل جهاز.

النشر: مستودع مستقل عام. Settings → Pages → Source: GitHub Actions، ثم شغّل workflow Deploy Web. لا تضع تسجيلات أو موديلات خاصة في Git.

## المحركات
- https://github.com/Mintplex-Labs/piper-tts-web (MIT)
- https://github.com/microsoft/onnxruntime (MIT)
- https://huggingface.co/diffusionstudio/piper-voices (راجع رخص الصوت)
- اتجاهات مستقبلية: Audar Flash وVoiceTuT وFish Speech و3arab-TTS؛ تحتاج تحويل واختبار متصفح فعلي قبل ترقيتها. لا يوجد أي ربط بها في هذه النسخة.
