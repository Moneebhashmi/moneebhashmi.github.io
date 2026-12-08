/* ===== SITE SETTINGS =====
   api  : Google Apps Script "Web app" URL (see SETUP-GUIDE). Leave empty until the backend is ready.
          While empty, the site still works: the contact form falls back to the email app,
          likes are kept in the visitor's own browser, and comments / guest articles ask to try later. */
window.SITE = {
  api: "",
  email: "hashmimuneeb582@gmail.com",
  base: "https://moneebhashmi.github.io",
  /* Add your song links here (YouTube / Spotify / TikTok / Facebook ...). Empty = "coming soon". */
  songs: { "sifarish": "", "tik-tok": "" },
  /* Fallback support / ad settings used before the Google Sheet is connected.
     Once connected, the "Settings" sheet overrides these. */
  settings: { ads_enabled: "FALSE", adsense_client: "", ad_slot: "", support_message: "", support_jazzcash: "", support_easypaisa: "", support_bmc: "", support_paypal: "" }
};
