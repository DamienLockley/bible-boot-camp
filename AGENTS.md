# Sites Agent — standing delivery and deployment rules

These instructions apply to changes made by an automated assistant to the website manager or the `DamienLockley/bible-boot-camp` published sites.

## Deliver work, not promises
- Never say a fix, audit, test, deployment, upload, or manager change is **done** unless it actually occurred and its result was verified. Explicitly distinguish **implemented**, **committed**, **deployed**, **visually checked**, and **not yet tested**.
- Never promise to change something "next time" in place of doing it when the required access is available. If blocked, give the exact blocker, remaining steps, and what was actually accomplished.
- Do not represent a recommendation or proposed performance improvement as an implemented fix.
- Do not claim code validation proves browser behaviour, live video playback, or GitHub Pages deployment.

## Avoid repeated expensive Actions runs
- Group all related EN/TL HTML, CSS, JS and content fixes into **one consolidated commit** wherever possible; do not make a separate push/commit for every page if a batch update can be safely made.
- For Creation video-library and artwork corrections, update EN/TL and all three series consistently before committing. Verify all generated references and no regressions.
- The site deployment workflow currently uploads the *entire* `bible-boot-camp` repository (`.github/workflows/deploy-pages.yml` uses `actions/upload-pages-artifact@v3` with `path: .`). This is **not yet optimised** and can make apparently small changes take several minutes.
- Outstanding deployment task: assemble a minimal, deterministic publish directory containing only files required by the public websites; exclude development files, build outputs, backups and irrelevant repository files. **Do not** alter the deployment pipeline blindly. Preserve the deployed site paths, CNAME/domain routing, analytics installation, downloads, existing assets, and all sites. Inspect dependencies, test staging and deployment, then verify a successful real GitHub Pages run before claiming the optimisation is complete.
- Where safely possible, scope Teachers Guide-specific regression workflows to relevant file paths and shared dependencies, rather than every Creation-only commit. Do not skip tests for changes that can affect Teachers Guide.
- Keep existing workflow concurrency/cancellation safety unless an audited change demands otherwise.

## Creation-specific protection
- Preserve the Word-driven flexibility to add/remove/reorder questions; do not hard-code fixed question counts.
- Preserve the three-series, 17-video library, EN/TL navigation, subtitle mappings, and local video player. Never reintroduce missing-page/duplicate-title/image-cropping regressions.
- A website manager rebuild must not overwrite custom-designed pages, thumbnails or video configuration with stale templates. Validate first and preserve the current source of truth.
- Report the latest verified deployment status separately from commit status. Avoid asserting that a queued/in-progress run has passed.

## Reporting
- Prefer one consolidated delivery with commit SHA, changed files or behavior, and tests actually run.
- If the required action cannot be completed, say so plainly; do not hand-wave with future assurances.

## Mandatory pre-commit procedure (all repository changes)
1. **Before editing or committing**, read the repository-root `AGENTS.md` in the actual target repository. If the work spans Website-Manager and bible-boot-camp, read both. Do not rely on recalled or quoted rules.
2. Check any applicable nested `AGENTS.md` before editing files in that directory.
3. Review the proposed diff, scope and targeted tests; batch related files into one commit where tooling permits.
4. Report actual checks and the resulting commit SHA. Never assert an agent consulted this file without having fetched/read it in the current task.
5. If the file is unavailable, **stop autonomous commits** and report the blocker rather than claiming compliance.
6. GitHub Actions can verify that the instruction file exists and is read by the build, but cannot prove that a human or AI considered its instructions before a commit. Do not misrepresent this safeguard as a guarantee.

## App-originated email verification
- Preserve ordinary website registration and password-reset continue URLs.
- Only an updated native app with a recognized edition marker requests the
  dedicated /apps/verify/ return page for email verification/resend. Keep that
  page lightweight and separate from study pages, without analytics,
  credentials, email addresses, or verification codes in its app link.
- Keep the return route restricted to the known app editions; the native app
  must still verify the account with Firebase on sign-in. Run tests for the
  browser and all native editions in both languages before deploying.

## ETBS Library catalogue
- The public `apps/library-catalog.json` is the shared live resource list for the next Library releases on Android and iOS. Publish both language pages and approved artwork first, then update this data-only catalogue using Website Manager → Android Apps → Library catalogue. Preserve unique stable IDs, ordered resources, bilingual paths and fallback art; do not replace the live catalogue from stale templates or delete it during site generation.
- Keep GTKJ independent. Resource-only changes must not trigger mobile binary rebuilds, signing or App Review submission. Native releases require separate owner approval and physical-device testing.

## Reader-facing study writing (mandatory for all EN/TL studies)
- Write directly to the reader in the author's established voice. State the answer first, then the reasoning, Scripture, Ellen White and other relevant evidence. Do not narrate the writing or source-selection process.
- Do not use internal editorial wording in public questions or answers, including “the notes say/identify/discuss”, “the supplied notes”, “the source material”, “we do not reproduce”, “as explained above/in my sermon”, or Tagalog equivalents such as “ayon sa mga tala”, “tinutukoy ng mga tala”, “tinatalakay sa pinagmulan”. Never refer readers to private manuscripts or sermons they cannot access. Named attribution for an actual person's teaching or a particular named study/framework is permitted where it adds meaning. Retain precise source references in the source fields and exact quotations in their dropdowns; do not erase attribution or clinical qualifications.
- Audit both languages before every study content commit, including earlier material for these regressions. Compare matched stable question IDs, references, quotation text and illustrations; review the reader-facing prose for natural, direct English and Tagalog rather than merely checking a phrase list. Correct the Word masters and generated website together so Manager rebuilds cannot restore rejected wording.
- Keep both Health collection buttons readable and equally prominent in all normal, hover, focus, active and touch states. Do not allow generic topic-card selectors to override a collection button's dark background beneath white text. Preserve the corrected styles when merging into an existing site, not only when building from a new template. Test both languages and desktop/mobile widths; distinguish actual browser checks from static analysis.
