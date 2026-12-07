# BENisONLINE

Personal Hacker Command Center — a static website starter designed for GitHub Pages.

## Run locally
Open `index.html` in a browser. For full offline/service-worker and Web Crypto support, run a local static server (for example, VS Code Live Server) or use GitHub Pages HTTPS.

## Deploy to GitHub Pages
1. Create a GitHub repository named `BENisONLINE`.
2. Upload the contents of this folder to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.

## Current features
- Hybrid single-page dashboard with fixed sidebar
- Dark/light themes saved in localStorage
- Live clock with selectable IANA time zones
- Advanced safe in-browser command simulator with command history
- Boot sequence and optional synthesized UI sounds
- Notification drawer
- Browser/network diagnostics
- Geolocation permission request (only after user action)
- Utility tools: Base64, SHA-256, password generator, QR code via external service
- Basic service-worker cache for offline app shell

## Not connected yet
YouTube Data API, YouTube Analytics OAuth, weather provider, interactive map, live compass sensor, and movable custom widgets are planned integration tasks. Placeholder values are deliberately not presented as live data.

## Security notes
- Do not put Google OAuth client secrets, private API keys, or tokens in this public repository.
- GitHub Pages is static hosting; use OAuth with a suitable backend or a carefully designed public-client flow for private YouTube Analytics.
- The terminal is a safe command simulator. It does not execute shell commands or access the host operating system.
- Geolocation is requested only after the user clicks the permission button.
