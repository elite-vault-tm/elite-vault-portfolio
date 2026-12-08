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
     false = live website. Setup notes disappear and videos without
             a link are hidden.
     Set this to false right before you publish.                  */
  previewMode: false,


  /* ---------- PROJECT INQUIRY ----------
     Every "Let's Create" and service button opens inquiry.html, the
     branded inquiry page, with the chosen service already selected.

     inquiryFormEndpoint is the address of your Elite Vault Formspree
     form, for example "https://formspree.io/f/abcdwxyz". It is not a
     password or secret: Formspree form addresses are meant to be public.
     Leave it "" until the form exists; the page then shows a preview
     notice instead of sending.                                      */
  inquiryFormEndpoint: "https://formspree.io/f/xjyrkrve",


  /* ---------- THE TRAVEL CAMPAIGN UPGRADE: OPEN SPOTS ----------
     The one number to change as spots are reserved. Lower it only
     when an approved applicant has PAID. When it reaches 0, the
     offer closes everywhere on the site and visitors are pointed to
     the regular production inquiry.                                  */
  campaignUpgrade: {
    spotsTotal: 5,
    spotsAvailable: 5
  },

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
