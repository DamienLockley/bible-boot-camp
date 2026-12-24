# EndTimeBibleStudies app distribution

The existing GitHub Pages deployment hosts the official download portal at
`/apps/`. No Render service is required. The private mobile source lives in
`ETBS-Mobile-Apps`, and must remain private. Never publish debug/preview APKs,
signing credentials, private keys, Firebase secrets or unsigned iOS archives.

`apps/releases.json` is the single public catalogue. A pending record hides its
platform's download button on the associated site home pages. Once a
production Android app has been signed with a permanently retained release
key, tested on actual devices, and approved for public distribution, upload
its signed APK to `apps/downloads/` or use its Google Play URL. For iPhone,
use the approved Apple App Store listing. Do not substitute a preview for a
production release. Only release-ready entries should become "released".

Example record shape (illustrative values only, not an available release):

```json
{
  "status": "released",
  "version": "1.0.0",
  "build": 10,
  "url": "https://endtimebiblestudies.org/apps/downloads/gtkj-1.0.0.apk",
  "notesEN": "Release notes in English.",
  "notesTL": "Mga pagbabago sa Tagalog."
}
```

Use the actual Android versionCode or iOS CFBundleVersion for `build`, increase
it for each newer release, and use the actual marketing version for
`version`. Keep the same Android production application ID and signing key
for upgrades. Never mix the preview application's different ID with a stable
public download. The official portal validates URL shapes (same-origin
`/apps/downloads/*.apk`, the matching Google Play listing, or an Apple App
Store listing). Change the manifest and binary together in a single commit.

Buttons appear only on the mapped site home routes, only for released
platforms, and never in readers that append `ETBSMobileApp/1` to their user
agent. The Website Manager preserves the shared script loader on builds.
The download page and manual update checks use the same catalogue.

Run `node apps/app-downloads.test.js` before changes. Test the actual deployment
in ordinary browsers and in both mobile apps before enabling a release.
