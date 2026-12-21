# Vice City TV Calculator

A static browser calculator designed for a television and Samsung remote. No build step, npm installation, or backend is needed for GitHub Pages.

## Host on GitHub Pages

1. Upload `index.html`, `style.css`, `app.js`, `voice.js`, `voice-map.js`, `favicon.ico`, `site.webmanifest`, `.nojekyll`, and the complete `assets` folder to the root of your GitHub repository. Keep the files together, with `index.html` directly in the repository root rather than inside the ZIP folder.
2. Open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose your branch (usually `main`) and **/ (root)**, then click **Save**.
5. When deployment finishes, use the published address shown on the Pages settings screen. Open that HTTPS address in the Samsung TV browser and bookmark it.

GitHub Pages handles hosting; your computer does not need to stay running. Relative asset paths support project sites hosted under a repository subpath. Google Fonts is optional: local sans-serif fallbacks are used if fonts cannot load.

## Remote controls

The page contains the calculator display and keypad, with gently falling snow over the blurred sunset and a “made for Aayat” signature beneath the display. Snow stays behind the calculator and never intercepts input. Reduced-motion preferences hide the snowfall. The signature uses the bundled Allura font, licensed under the SIL Open Font License (see assets/Allura-OFL.txt). Use arrows to move the highlighted selection and OK to press it. Number keys work directly. Return/Back erases a digit; Clear starts again. Supports arithmetic precedence, sign, percent, and decimal input. Percent uses standard calculator conventions: `200 + 10% = 220`, `200 − 10% = 180`, `200 × 10% = 20`, `200 ÷ 10% = 2000`, and `50% = 0.5`. For addition and subtraction, the percentage is based on the evaluated expression to its left. Typing a new number after Percent replaces the converted entry.

Navigation accepts standard arrow keys, legacy key codes, and Samsung Return code 10009. The selected key is tracked independently of DOM focus and focus is restored when the page becomes active again. The page stays fixed within the viewport with no document scrolling. Double-click defaults and middle-click autoscroll are prevented without blocking rapid button presses. The keypad resizes vertically to keep every key visible. Browser-owned overlays or modes may still need to be disabled in the TV browser itself. Every button stays natively focusable so TV browser Link/Direction Browsing can move focus without delivering arrow events to JavaScript. Focus events update the highlight and native clicks activate the focused key. Tab stays within the keypad. Pointer input also works. Each digit, symbol, and utility button speaks its name using the Kokoro neural af_heart voice. **=** says “Equals” followed by the calculated answer (for example, “Equals twenty-five”). Narration supports negative numbers, decimals, and scientific notation. Invalid calculations say “Please try again.” There is no cheer.

The display updates before audio work. Speech uses one preloaded audio sprite, decoded once into a shared Web Audio context, with padding trimmed from each word. Answer words are scheduled together with short gaps; any new press immediately cancels earlier speech. A single HTML audio player supplies prerecorded clips if Web Audio cannot be used. No speech service, browser text-to-speech, or model is needed on the TV. Audio is unlocked by a button press; arrow navigation stays silent. Snow uses 12 lightweight flakes and the background uses the already blurred image without another full-screen blur.

To rebuild the sprite and word map from the bundled voice files, run `python3 scripts/build-voice.py`.

Tested with simulated remote events (including Unidentified keys with legacy key codes), focus loss, and 540p, 720p, and 1080p layouts. Actual Samsung TV hardware has not been tested. If the arrow buttons move a mouse pointer, open the TV browser menu and disable Pointer Mode or choose Link/Direction Browsing where available. A TV browser in pointer mode can intercept remote buttons before the page receives keyboard events; page JavaScript cannot override that browser mode. This is a browser page, not an installed Tizen app.

## Local preview (optional)

Run `npm start` with Python 3 installed and visit `http://localhost:3000`.

## Website and home-screen icons

The custom pink-and-turquoise calculator icon is supplied as SVG, multi-size ICO, PNG favicons, a 180px Apple touch icon, 192px and 512px app icons, and a maskable 512px icon. `site.webmanifest` configures the app name and home-screen launch appearance in browsers that support it. Icons use relative paths for GitHub Pages project sites. No service worker or offline installation is added.
