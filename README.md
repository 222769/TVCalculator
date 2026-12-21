# Vice City TV Calculator

A static browser calculator designed for a television and Samsung remote. No build step, npm installation, or backend is needed for GitHub Pages.

## Host on GitHub Pages

1. Upload `index.html`, `style.css`, `app.js`, `.nojekyll`, and the complete `assets` folder to the root of your GitHub repository. Keep the files together, with `index.html` directly in the repository root rather than inside the ZIP folder.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose your branch (usually `main`) and **/ (root)**, then click **Save**.
5. When deployment finishes, use the published address shown on the Pages settings screen. Open that HTTPS address in the Samsung TV browser and bookmark it.

GitHub Pages handles hosting; your computer does not need to stay running. Relative asset paths support project sites hosted under a repository subpath. Google Fonts is optional: local sans-serif fallbacks are used if fonts cannot load.

## Remote controls

The page contains the calculator display and keypad, with gently falling snow over the blurred sunset and a “made for Aayat” signature beneath the display. Snow stays behind the calculator and never intercepts input. Reduced-motion preferences hide the snowfall. The signature uses the bundled Allura font, licensed under the SIL Open Font License (see assets/Allura-OFL.txt). Use arrows to move the highlighted selection and OK to press it. Number keys work directly. Return/Back erases a digit; Clear starts again. Supports arithmetic precedence, sign, percent, and decimal input.

Navigation accepts standard arrow keys, legacy key codes, and Samsung Return code 10009. The selected key is tracked independently of DOM focus and focus is restored when the page becomes active again. The page stays fixed within the viewport with no document scrolling. Double-click defaults and middle-click autoscroll are prevented without blocking rapid button presses. The keypad resizes vertically to keep every key visible. Browser-owned overlays or modes may still need to be disabled in the TV browser itself. Every button stays natively focusable so TV browser Link/Direction Browsing can move focus without delivering arrow events to JavaScript. Focus events update the highlight and native clicks activate the focused key. Tab stays within the keypad. Pointer input also works. Each digit speaks its English name using bundled recordings in `assets/numbers`, including number-key, remote OK, and pointer input. Number recordings use the Kokoro neural af_heart voice, generated ahead of time and served as small WAV clips; no speech API or browser text-to-speech is needed. Rapid presses interrupt the previous clip so voices never overlap or queue behind your input. Symbol and utility buttons also speak their names: Plus, Minus, Times, Divide, Percent, Change sign, Point, Clear, and Erase. Answer says “Equals” and then plays the “Yay!” cheer; these are bundled together in `assets/symbols/equals.wav`, using af_heart for Equals and af_bella for the cheer without pitch shifting or echo; a rising chime is used if audio-file playback fails; Clear and Erase have distinct sounds. Sound starts after the first button press and uses the TV volume. No audio is played for arrow navigation. Voice clips use standard HTML audio. If clip playback fails, Web Audio supplies a quiet fallback tone where available; calculations still work if audio is unavailable.

Tested with simulated remote events (including Unidentified keys with legacy key codes), focus loss, and 540p, 720p, and 1080p layouts. Actual Samsung TV hardware has not been tested. If the arrow buttons move a mouse pointer, open the TV browser menu and disable Pointer Mode or choose Link/Direction Browsing where available. A TV browser in pointer mode can intercept remote buttons before the page receives keyboard events; page JavaScript cannot override that browser mode. This is a browser page, not an installed Tizen app.

## Local preview (optional)

Open `index.html` directly, or run `npm start` with Python 3 installed and visit `http://localhost:3000`.
