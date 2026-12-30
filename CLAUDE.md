# dar-tv-site — notes for Claude

The public site of the Dar Android TV app (the app's code is in cmltkn00/dar-tv). Static pages on GitHub Pages.

- Edit the strings and markup in `tools/build.mjs`, never the generated `index.html`, `en/index.html`,
  `privacy/index.html`, `apk/index.html` or `404.html`; run `node tools/build.mjs` and commit both.
- Arabic and English stay in step: every change to one language is made to the other.
- Identity colours and the logo are the app's (see dar-tv's CLAUDE.md); use the logo as it is.
- The privacy policy here must match the one in the app's Google Play listing and the app's real behaviour.
- The site's download button points to `releases/latest/download/dar-tv-site.apk`, the same file as `dar-tv.apk` under
  another name (dar-tv's build uploads both), so GitHub counts the site's downloads apart from Downloader's
  (dar-tv's `DOWNLOADS.md`).
- The Downloader code `4261582` (`CODE` in `tools/build.mjs`, made on go.aftvnews.com) points to
  `releases/latest/download/dar-tv.apk`, so every new release named `dar-tv.apk` keeps working with it.
- When the app is on Google Play, set `PLAY` in `tools/build.mjs` to its link.
- No analytics, cookies or third-party scripts on the site. Every page carries the CSP meta from `SEC` in
  `tools/build.mjs` (no scripts at all, nothing from other sites); keep new pages inside it.
