// Cookie consent for Google Tag Manager (Google Consent Mode v2).
//
// Visitors in the EU/EEA, the UK and Switzerland start with analytics and ad storage
// denied and see a banner; nothing sets a Google cookie until they accept. Everyone
// else starts with it granted and sees no banner. The country comes from Cloudflare's
// CF-IPCountry header through /api/geo, so the pages themselves stay static.

/** EU member states, the rest of the EEA (IS, LI, NO), the UK and Switzerland. */
export const CONSENT_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "IS", "LI", "NO", "GB", "CH",
];

/** Where the visitor's choice is kept: "granted" or "denied". */
export const CONSENT_KEY = "kreatale-consent";

/** Fired on window when the visitor wants to change their choice (e.g. from the privacy page). */
export const CONSENT_OPEN_EVENT = "kreatale:cookie-settings";

/**
 * Runs in <head> before GTM loads. It sets the defaults by region (Google applies the
 * region-specific default using its own geolocation) and re-applies a saved choice,
 * so a returning visitor's answer is in place before any tag fires.
 */
export const consentDefaultsScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
var denied = {ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
gtag('consent','default',Object.assign({wait_for_update:500,region:${JSON.stringify(CONSENT_REGIONS)}},denied));
gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'granted',analytics_storage:'granted'});
try {
  var c = localStorage.getItem('${CONSENT_KEY}');
  if (c === 'granted' || c === 'denied') gtag('consent','update',{ad_storage:c,ad_user_data:c,ad_personalization:c,analytics_storage:c});
} catch (e) {}
`.trim();
