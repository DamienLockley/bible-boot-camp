// A post-verification navigation page, not a Firebase action handler.
// No credentials, email addresses, codes or tokens are passed to the app.
// Only these four installed edition/preview schemes may be opened.
(() => {
  'use strict';
  const query = new URLSearchParams(location.search);
  const edition = query.get('app');
  const tl = query.get('lang') === 'tl';
  const apps = {
    gtkj: 'Get to Know Jesus',
    library: 'ETBS Library',
    'gtkj.preview': 'Get to Know Jesus',
    'library.preview': 'ETBS Library'
  };
  if (!Object.prototype.hasOwnProperty.call(apps, edition)) return;
  const app = apps[edition];
  const target = 'org.endtimebiblestudies.' + edition + '://account/verified';
  document.documentElement.lang = tl ? 'tl' : 'en';
  document.title = (tl ? 'Bumalik sa ' : 'Return to ') + app;
  document.getElementById('heading').textContent = document.title;
  document.getElementById('message').textContent = tl
    ? 'Pagkatapos kumpirmahin ang iyong email, bumalik sa app at mag-sign in gamit ang iyong na-verify na account.'
    : 'After completing email verification, return to the app and sign in with your verified account.';
  const button = document.getElementById('open-app');
  button.href = target;
  button.textContent = (tl ? 'Buksan ang ' : 'Open ') + app;
  button.hidden = false;
  document.getElementById('fallback').textContent = tl
    ? 'Kung hindi bumukas ang app, buksan ito nang manu-mano at mag-sign in. Kung nasa ibang device ang email, bumalik sa device kung saan naka-install ang app.'
    : 'If the app does not open, tap the button or switch back to the app manually. If you checked email on another device, return to the device with the app installed.';
  // A browser may require a fresh tap to launch an app. Attempt only on a
  // visible mobile page; the direct link stays available regardless.
  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) {
    setTimeout(() => {
      if (document.visibilityState === 'visible') {
        try { location.assign(target); } catch (_) {}
      }
    }, 250);
  }
})();
