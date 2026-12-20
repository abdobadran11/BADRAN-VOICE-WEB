# Advanced browser inference — experimental branch

The production Piper engine remains unchanged. The advanced page is exposed as an explicitly experimental preview. This branch adds a **real VoiceTut
inference adapter**: the target text and reference transcript are passed to
the audio.cpp OmniVoice route; the reference recording is decoded and converted
to mono PCM WAV on-device, and the same recording is provided as --voice-ref.
No pitch manipulation or fake clone. No remote inference, no upload of text or
audio. Automatic weights download is 1,350,264,224 bytes (pinned upstream
revision 2570789589759d14a56e45e16ef48a990f92ea8f), with local OPFS cache.

## Status
- UI, command construction, reference validation, PCM encoder: implemented.
- VoiceTut WebGPU/WASM64 build: successful CI run 50603167699. Browser inference not yet qualified.
- Actual synthesis, voice similarity, Egyptian pronunciation, mobile
  compatibility and time/memory measurements: not yet verified. Do not advertise as a finished feature until the real browser test passes.
- Audar: blocked. Official GGUF backbone alone cannot synthesize audio.
  Needs an accessible, compatible reference encoder and speech decoder, DSP
  feature extraction and prompt/token generation in a browser. Public
  NeuCodec ONNX decoder weights are gated and the third-party encoder is
  ~1.8 GB. Do not bypass the upstream access requirements. No fake Audar route.

## Verification gate
1. CI compiles pinned audio.cpp with Emscripten. Artifact contains dist/advanced.
2. Serve via HTTPS with cross-origin isolation and WebGPU adapter supporting
   shader-f16, JSPI and WASM64. Scoped service worker attempts the necessary
   isolation for static host; verify browser support before proceeding.
3. On supported desktop, generate with no reference, then clone from an
   authorized 5–15 second voice + transcript. Check actual WAV playback, Arabic
   pronunciation, difference between distinct references, memory and time.
4. Repeat on supported phones; report unsupported devices, do not silently
   move inference to cloud. The user has authorized trying the isolated preview on Pages; do not claim production readiness until pass.
5. Audar needs a separate verified codec implementation and licensing review.

## Sources
- https://github.com/0xShug0/audio.cpp/tree/d6a633d1fdc0c5f88f9df385750b305dadf95528
- https://github.com/0xShug0/audio.cpp/blob/main/docs/build/webgpu.md
- https://github.com/0xShug0/audio.cpp/blob/main/docs/models/omnivoice.md
- https://huggingface.co/mohammedaly22/VoiceTut-TTS-GGUF
- https://github.com/AudarAI/Audar-TTS-V1
- https://huggingface.co/NeuralCodecs/neucodec-encoder-ONNX
- https://huggingface.co/neuphonic/neucodec-onnx-decoder
