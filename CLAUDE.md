# dar-tv-site — notes for Claude

The public site of the Dar Android TV app (the app's code is in cmltkn00/dar-tv). Static pages on GitHub Pages.

- Edit the strings and markup in `tools/build.mjs`, never the generated `index.html`, `en/index.html`,
  `privacy/index.html`, `apk/index.html` or `404.html`; run `node tools/build.mjs` and commit both.
- Arabic and English stay in step: every change to one language is made to the other.
- Identity colours and the logo are the app's (see dar-tv's CLAUDE.md); use the logo as it is.
- The privacy policy here must match the one in the app's Google Play listing and the app's real behaviour.
- When the app is on Google Play, set `PLAY` in `tools/build.mjs` to its link.
- No analytics, cookies or third-party scripts on the site.
