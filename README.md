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

Use arrows to navigate and OK to press a button. Number keys work directly. Return/Back deletes a digit; Clear clears. Supports arithmetic precedence, sign, percent, decimal input, and local calculation history. Open History and select an answer to reuse it. The main screen uses a large keypad, labeled operators, and a high-contrast turquoise focus ring. The supplied palm-tree sunset is blurred behind a pink and turquoise Vice City inspired design. Fullscreen is available where the browser supports it.

History stays in that browser on that device and does not sync through GitHub. Clearing browser data removes history.

On the TV, use browser zoom to fit if needed. Tested with simulated remote keyboard events; hardware behavior can vary by Samsung model and browser. This is a browser app, not an installed Tizen app.

## Local preview (optional)

Open `index.html` directly, or run `npm start` with Python 3 installed and visit `http://localhost:3000`.
