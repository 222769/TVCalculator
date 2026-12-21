# Calculator voices

These are pre-generated neural speech clips, not browser text-to-speech.

- Model: [Kokoro-82M v1.0](https://huggingface.co/hexgrad/Kokoro-82M), Apache-2.0 model license.
- Generation: [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), version 0.6.1.
- Digits 0–9: `af_heart`, English (US), speed 0.95, individual English number names.
- Symbols and utilities: `af_heart`, English (US), speed 0.95. Plus, Minus, Times, Divide, Percent, Change sign, Point, Clear, Erase, and Equals.
- `symbols/equals.wav` joins the spoken Equals clip, a 120 ms gap, and the existing Yay cheer.
- Cheer: `af_bella`, English (US), text “Yay!”, speed 0.78.
- Output: 24 kHz mono PCM WAV, peak normalized to 0.72, 8 ms edge fades. No pitch shift or echo.

Only the finished audio is deployed. The model and Python dependencies are not needed by the TV or GitHub Pages.
