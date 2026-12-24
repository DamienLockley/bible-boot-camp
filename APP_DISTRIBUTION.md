# EndTimeBibleStudies app distribution

The existing GitHub Pages deployment hosts two official download pages at
`/apps/gtkj/` (Get to Know Jesus / new believers) and
`/apps/library/` (Daniel & Revelation / ETBS-Library). The original
`/apps/?edition=...` URLs still work for earlier app builds. No Render service is required. The private mobile source lives in
`ETBS-Mobile-Apps`, and must remain private. Never publish debug/preview APKs,
signing credentials, private keys, Firebase secrets or unsigned iOS archives.

`apps/releases.json` is the single public catalogue. A pending record hides actual install links; the home-page app choice and both Links QR codes remain visible so visitors can still open the studies online. Once a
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

The app choice appears above the study content on the mapped home routes. Actual platform install links appear only for released platforms. The original printed GTKJ and Creation QR destinations remain unchanged; each home page now provides a choice to open the relevant download page or continue to the studies without redirecting existing users. Links has two locally generated, language-specific QR codes at the top. No app-download UI appears in readers that append `ETBSMobileApp/1` to their user
agent. The Website Manager preserves the shared script loader on builds.
The download page and manual update checks use the same catalogue.

Run `node apps/app-downloads.test.js` before changes. Test the actual deployment
in ordinary browsers and in both mobile apps before enabling a release.

## First public Get to Know Jesus Android release

V0.1.4 (production application ID `org.endtimebiblestudies.gtkj`, build 5).
The owner signed the production candidate on Windows and confirmed that the
signed APK worked on a real Android phone. The APK's v2 and v3 signatures
and its checksums were independently verified; its executable, manifest
and resources match the unsigned CI production candidate exactly. The
public release record includes its size, SHA-256 and public signing
certificate fingerprint. Do not change the signer for future releases:
existing installations depend on the same signing certificate. Keep the
private key only with the owner. Privacy and support information is visible
on the GTKJ download page. iOS remains pending.

## First public ETBS-Library Android release

V0.1.0 (production application ID `org.endtimebiblestudies.library`, build 1).
The owner supplied the locally signed production APK following the signing and
phone-testing handoff. The APK's v2 and v3 cryptographic signatures and content
digests were independently verified, and every application file matches the
unsigned production candidate. The public release record includes the size,
SHA-256 and public signing certificate fingerprint. Future ETBS-Library updates
must use the same dedicated library signing key; do not use the GTKJ key.
The iOS release remains pending.
