# Calculator voices

These are pre-generated neural speech clips, not browser text-to-speech.

- Model: [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0 model license.
- Generation: [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), version 0.6.1.
- Digits 0–9: `af_heart`, English (US), speed 0.95, individual English number names.
- Symbols and utilities: `af_heart`, English (US), speed 0.95. Plus, Minus, Times, Divide, Percent, Change sign, Point, Clear, Erase, and Equals.
- Answer vocabulary: `af_heart`, speed 0.98. Includes ten through nineteen, tens, hundred, thousand through quintillion, “Times ten to the power of,” “Please try again,” and “Equals.”
- Answer narration combines words from this vocabulary with the existing digits, Minus, and Point. There is no Yay clip.
- Output: 24 kHz mono PCM WAV, peak normalized to 0.72, 8 ms edge fades. No pitch shift or echo.

Only the finished audio is deployed. The model and Python dependencies are not needed by the TV or GitHub Pages.

`scripts/build-voice.py` trims model silence with small edge margins, then assembles `voice.wav` and `voice-map.js`. The individual WAV files are retained for the single-player HTML audio fallback.
