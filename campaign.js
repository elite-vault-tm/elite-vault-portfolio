/* =====================================================================
   THE ELITE VAULT  |  THE TRAVEL CAMPAIGN UPGRADE
   ---------------------------------------------------------------------
   Offer content used by campaign-upgrade.html, the featured section on
   the portfolio and the application mode of inquiry.html.

   OPEN SPOTS are NOT set here. Change them in site-config.js
   (campaignUpgrade.spotsAvailable).

   The value total is added up from the deliverables below, so the
   headline number always matches the individual values.
   ===================================================================== */

window.CAMPAIGN_CONFIG = {
  name: "The Travel Campaign Upgrade",
  price: "$99",
  priceLabel: "$99 Exclusive Introductory Rate",   // recorded with each application
  packageName: "The Travel Campaign Upgrade",      // recorded in Airtable "Selected package"
  page: "campaign-upgrade.html",
  applyUrl: "inquiry.html?offer=upgrade",

  deliverables: [
    {
      id: "commercial",
      name: "The Experience Commercial",
      value: 399,
      detail: "A personalized 15–30 second commercial featuring your existing travel photos and videos, animated captions, background music, customized business branding and a compelling booking CTA. Standard voiceover narration is included when appropriate to enhance your story.",
      short: "One cinematic commercial"
    },
    {
      id: "refresh",
      name: "The Campaign Refresh Bundle",
      value: 199,
      detail: "Each graphic is customized with your business branding, confirmed trip details and booking information.",
      short: "Five custom promotional graphics",
      graphics: [
        { name: "The First Look", job: "Destination introduction" },
        { name: "The Experience", job: "Trip and experience highlights" },
        { name: "Secure Your Spot", job: "Pricing and deposit information" },
        { name: "The Final Call", job: "Your actual booking deadline" },
        { name: "The Traveler Spotlight", job: "Booking celebration" }
      ]
    },
    {
      id: "ready",
      name: "The Ready-to-Post Collection",
      value: 99,
      detail: "Six personalized, ready-to-post social media captions and one strategic posting plan created specifically for your existing travel campaign.",
      short: "Six customized captions and one strategic posting plan"
    },
    {
      id: "session",
      name: "The Private Campaign Strategy Session",
      value: 100,
      detail: "One private, 30-minute, one-on-one session with me to discuss how to strategically use your completed marketing assets. The session takes place after your campaign materials have been delivered.",
      short: "One private 30-minute strategy session"
    }
  ],

  barbados: {
    youtubeId: "JM9MiDoTi8k",
    title: "Barbados | From Camera Roll to Commercial",
    preview: "assets/campaign/video/barbados-preview.mp4",
    poster: "assets/campaign/video/barbados-poster.jpg",
    photos: [
      "barbados-01", "barbados-02", "barbados-03", "barbados-04", "barbados-05", "barbados-06",
      "barbados-07", "barbados-08", "barbados-09", "barbados-10", "barbados-11", "barbados-12"
    ]
  },

  // Portrait for "Why I'm Offering This Opportunity". Leave src "" until
  // Sabrina provides an approved professional photograph (never stock or
  // AI-generated). Example: "assets/images/sabrina-portrait.webp"
  portrait: {
    src: "",
    alt: "Sabrina Nichols Johnson, travel advisor and creative director of The Elite Vault"
  },

  disclosure: "A demonstration from my own travel business, Elite Tripps™. Not a client production.",
  soundtrackNote: "Soundtrack created for this demonstration. Travel Campaign Upgrade commercials include licensed background music. Original music is available by custom quote."
};
