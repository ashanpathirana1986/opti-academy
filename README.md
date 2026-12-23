# Opti Academy

This repository contains the single-player Optimist simulator with computer racers. No build command, secrets or account setup are needed. No authentication or multiplayer server is included.

## Hosting

1. Keep this README and all app files at the root of the repository.
2. For GitHub Pages, use Settings → Pages → Deploy from a branch. Choose main and / (root). Confirm site visibility before enabling it. Treat all browser files as public.
3. Alternatively, use a static host with the repository root as the publish directory and no build step.
4. Open the HTTPS URL in a regular browser. Choose Home → Install app. If the browser does not offer installation, use the browser menu or the iOS Share sheet.
5. Let the game finish loading. Reopen it offline to verify that the device retained the files. Device storage can be cleared. Progress stays in this browser and will not migrate from a different hostname.

## Updating

Change the version in sw.js with each release, and update its asset list if files change. Close all running game tabs and reopen online to activate an updated cache. The worker only caches listed app files. Keep future login, lobby and race endpoints outside that list.
