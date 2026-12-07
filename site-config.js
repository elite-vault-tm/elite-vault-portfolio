/* =====================================================================
   THE ELITE VAULT  |  SITE SETTINGS
   ---------------------------------------------------------------------
   Edit the values between the quote marks. Leave a value as "" (empty)
   if you do not have it yet: the website simply hides that item.
   Nothing here is invented. Empty means "not supplied yet".
   ===================================================================== */

window.SITE_CONFIG = {

  /* ---------- Business ---------- */
  businessName: "The Elite Vault",
  businessSubtitle: "Creative Productions",
  creatorName: "Sabrina Nichols Johnson",


  /* ---------- PREVIEW MODE ----------
     true  = development preview. Shows small setup notes (like
             "link pending" on videos and the inquiry setup notice).
     false = live website. Setup notes disappear, videos without a
             link are hidden, and inquiry buttons only appear once
             inquiryUrl below is filled in.
     Set this to false right before you publish.                  */
  previewMode: true,


  /* ---------- PROJECT INQUIRY ----------
     Paste your booking page, inquiry form or scheduling link here.
     Examples:
       "https://calendly.com/your-name/discovery-call"
       "https://forms.gle/yourFormId"
       "https://tally.so/r/yourForm"
       "mailto:you@yourdomain.com"
     Every "Let's Create" and service button on the site leads here.  */
  inquiryUrl: "",

  /* When a visitor picks a service (Commercial, Series, Storytelling),
     the site adds it to your inquiry link so they do not have to choose
     again. Example: https://tally.so/r/abc?service=Custom%20Travel%20Commercial
     Change the name below to match your form's field, or set it to ""
     to turn this off. For email links the service goes in the subject. */
  inquiryServiceParam: "service",

  /* true = open the inquiry page in a new browser tab. */
  inquiryOpensInNewTab: true,


  /* ---------- IMAGES (optional) ----------
     Put image files in the assets/images folder, then type the path.   */
  portraitImage: "",            // e.g. "assets/images/sabrina-portrait.jpg"
  portraitAlt: "Sabrina Nichols Johnson, founder of The Elite Vault",
  logoImage: "",                // leave "" to use the typographic wordmark


  /* ---------- SIGNATURE SHOWREEL (optional) ----------
     When you have a showreel, paste its YouTube link here and it
     becomes the headline video at the top of the site.             */
  showreel: {
    youtubeUrl: "",
    title: "The Elite Vault Showreel",
    description: "A first look at the productions.",
    aspectRatio: "16:9"         // "16:9" for widescreen, "9:16" for vertical
  },


  /* ---------- SOCIAL LINKS (optional) ----------
     Paste full links. Empty ones are hidden.                       */
  social: {
    facebook: "",
    instagram: "",
    youtube: "",
    tiktok: "",
    linkedin: ""
  },


  /* ---------- CONTACT (optional) ---------- */
  contact: {
    email: "",
    phone: "",
    eliteTrippsUrl: ""          // link to your Elite Tripps website, if you want it shown
  }

};
