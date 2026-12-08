# BENisONLINE

Personal Hacker Command Center — static website for GitHub Pages.

## Included
- Fixed-sidebar hybrid dashboard with green/dark visual theme
- Boot sequence, notifications, optional UI sounds and dark/light mode
- Live clock with selectable IANA time zones
- Safe in-browser terminal and command history
- Full interactive world map using Leaflet + CARTO dark tiles (OpenStreetMap data)
- Device compass using browser orientation sensors where supported
- Optional browser geolocation after an explicit button click
- Browser/system diagnostics and utility tools
- Service-worker cache for the app shell (network-first, offline fallback)
- Live weather via Open-Meteo (no API key; Bangkok by default, or your location on request)
- Keyboard shortcuts: keys 1–8 switch pages, Esc closes notifications
- Show/hide Quick Access widgets in Settings
- Installable PWA with icons
- Live GPS tracking on the map (trail, follow mode, speed/heading, screen wake lock)
- Scientific calculator (safe parser, no eval) + Formula Lab: quadratic, derivative, integral, root finder, statistics, 2×2 systems, base converter
- Hacker FX: matrix rain, scanlines, glitch/decrypt titles, HUD ticker (toggle in Settings)

## Run locally
Use VS Code Live Server or another local HTTP server. Geolocation, compass permissions and service workers generally require HTTPS or localhost. Opening the HTML file directly may disable these browser features.

## Deploy to GitHub Pages
1. Create a GitHub repository named `BENisONLINE`.
2. Upload the contents of this folder to the repository root.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.

## Map and compass notes
- The map loads map tiles from CARTO and uses OpenStreetMap geographic data. Internet access is required for map tiles; map tiles are not bundled for offline use.
- Press **My location** to request location access. The site does not request GPS automatically.
- Press **Enable compass sensor** on a supported mobile device. Browser/device support varies; some platforms require permission and HTTPS. Desktop computers often do not have a compass sensor.

## Weather note
- Weather is fetched from the Open-Meteo API. Your coordinates are sent to Open-Meteo only after you press **Use my location**.

## Privacy and security
- Location is only requested after the user presses a location button. Coordinates are shown locally and are not sent to a custom server by this app.
- The terminal is a safe command simulator; it does not execute shell commands.
- QR generation uses an external service. Do not encode sensitive information.
