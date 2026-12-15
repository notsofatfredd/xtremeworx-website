/* Google Analytics 4 - Xtreme WorX (property G-Z367C5C32J).
   Kept in an external file because the site's Content-Security-Policy forbids inline scripts.
   Events sent: click_call, click_whatsapp, click_book, click_queue.
   Privacy posture (PROPOSED, pending Saeed's decision on a visitor notice):
   - advertising storage and personalisation are denied; Google signals are off
   - Do Not Track / Global Privacy Control visitors are not measured
   To disable analytics site-wide, remove the <script src="/assets/analytics.js"> line from the page template. */
(function () {
  var MEASUREMENT_ID = 'G-Z367C5C32J';
  var dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  if (dnt) { return; }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted'
  });
  gtag('js', new Date());
  gtag('config', MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
  document.head.appendChild(s);

  // Button and link clicks, matched on the link address.
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || !window.gtag) { return; }
    var href = a.getAttribute('href') || '';
    var name = '';
    if (href.indexOf('tel:') === 0) { name = 'click_call'; }
    else if (href.indexOf('https://wa.me/') === 0) { name = 'click_whatsapp'; }
    else if (href.indexOf('book.xtremeworx.co.za/queue') !== -1) { name = 'click_queue'; }
    else if (href.indexOf('book.xtremeworx.co.za/book') !== -1) { name = 'click_book'; }
    if (name) { gtag('event', name, { link_url: href, page_path: location.pathname }); }
  });
})();
