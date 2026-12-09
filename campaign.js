/* =====================================================================
   THE ELITE VAULT  |  THE TRAVEL CAMPAIGN UPGRADE
   ---------------------------------------------------------------------
   Offer content used by campaign-upgrade.html, the featured section on
   the portfolio and the application mode of inquiry.html.

   OPEN SPOTS are NOT set here. Change them in site-config.js
   (campaignUpgrade.spotsAvailable).

   Pricing: one $99 introductory offer. Optional narration adds $50
   ($149 total). No comparison or "value" prices until permanent
   pricing is set.
   ===================================================================== */

window.CAMPAIGN_CONFIG = {
  name: "The Travel Campaign Upgrade",
  price: "$99",
  priceLabel: "$99 Exclusive Introductory Offer",  // base price, recorded with each application
  packageName: "The Travel Campaign Upgrade",      // recorded in Airtable "Selected package"
  page: "campaign-upgrade.html",
  applyUrl: "inquiry.html?offer=upgrade",

  // Optional narration upgrade. Supporting only: never as prominent as the $99.
  narration: {
    price: "$50",
    total: "$149",
    youtubeId: "JbUikwmQJ5w",
    title: "Narrated Destination Commercial | Barbados | The Elite Vault"
  },

  // No dollar values: permanent pricing is not established yet, so the page
  // shows what is included, not a comparison price.
  deliverables: [
    { id: "commercial", name: "1 Cinematic Travel Commercial", short: "One customized 15–30 second captioned commercial" },
    { id: "refresh", name: "5 Custom Promotional Graphics", short: "The Campaign Refresh Bundle",
      graphics: [
        { name: "The First Look", job: "Destination introduction" },
        { name: "The Experience", job: "Trip and experience highlights" },
        { name: "Secure Your Spot", job: "Pricing and deposit information" },
        { name: "The Final Call", job: "Your actual booking deadline" },
        { name: "The Traveler Spotlight", job: "Booking celebration" }
      ]
    },
    { id: "captions", name: "6 Customized Social Media Captions", short: "Ready to post" },
    { id: "plan", name: "1 Strategic Posting Plan", short: "Your recommended posting sequence and timing" },
    { id: "session", name: "1 Private Strategy Session", short: "30 minutes, one on one, after delivery" }
  ],

  barbados: {
    youtubeId: "JM9MiDoTi8k",
    title: "Captioned Destination Commercial | Barbados | The Elite Vault",
    preview: "assets/campaign/video/barbados-preview.mp4",
    poster: "assets/campaign/video/barbados-poster.jpg",
    photos: [
      "barbados-01", "barbados-02", "barbados-03", "barbados-04", "barbados-05", "barbados-06",
      "barbados-07", "barbados-08", "barbados-09", "barbados-10", "barbados-11", "barbados-12"
    ]
  },

  // Sabrina's approved professional portrait (selected by her on 2026-12-09).
  portrait: {
    src: "assets/images/sabrina-portrait.webp",
    alt: "Sabrina Nichols Johnson, travel advisor and creative director of The Elite Vault"
  },

  disclosure: "A demonstration from my own travel business, Elite Tripps®. Not a client production.",
  soundtrackNote: "Every Travel Campaign Upgrade commercial includes background music authorized for commercial use."
};
