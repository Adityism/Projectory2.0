if (["projectorylabs.in", "www.projectorylabs.in"].includes(location.hostname)
    && navigator.doNotTrack !== "1" && !navigator.globalPrivacyControl) {
  window.dataLayer = window.dataLayer || [];
  function gtag(){window.dataLayer.push(arguments);}
  gtag("js", new Date());
  gtag("config", "G-KTV9394887", {
    page_location: location.origin + location.pathname,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=G-KTV9394887";
  document.head.appendChild(tag);
}
