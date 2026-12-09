/* =====================================================================
   THE ELITE VAULT  |  PRODUCTION PACKAGES
   ---------------------------------------------------------------------
   Edit package prices and wording here. The
   portfolio's package section and the inquiry page both read this
   file, so a change here updates both.

   Edit prices, wording and the individual service rates here.
   The $99 Travel Campaign Upgrade lives separately in campaign.js,
   and its open spots are set in site-config.js.
   ===================================================================== */

window.PACKAGES_CONFIG = {

  // Permanent packages are hidden until the first five introductory
  // campaigns are complete. Set to true to show them again on the
  // portfolio and the inquiry page. Nothing below has been deleted.
  showOnSite: false,

  packages: [
    {
      id: "teaser",
      tier: "Teaser",
      name: "The Travel Teaser",
      price: "$199",
      startingAt: false,
      summary: "Give travelers their first taste of the experience. One moment, one message, made to stop the scroll.",
      features: [
        "One 15-second vertical commercial",
        "Built from your travel photos and video footage",
        "One focused hook and message",
        "On-screen promotional text",
        "Licensed background music",
        "Your business branding",
        "One minor revision"
      ],
      videos: [{ length: "15s", label: "Teaser" }],
      total: "One finished commercial",
      revisions: "",
      cta: "Choose My Teaser"
    },
    {
      id: "spotlight",
      tier: "Spotlight",
      name: "The Trip Spotlight",
      price: "$399",
      startingAt: false,
      summary: "Where the Teaser delivers one moment, the Spotlight tells the whole story, from first look to booking call.",
      recommended: true,       // shows the Recommended tag and the gold button
      features: [
        "One 15 to 30 second vertical commercial",
        "A complete story arc built around your trip",
        "Professional editing of your photos and video footage",
        "Kinetic typography",
        "Cinematic transitions",
        "Licensed background music",
        "Customized branding and a destination-specific call to action"
      ],
      videos: [{ length: "30s", label: "Commercial", display: "15 to 30s" }],
      total: "One finished commercial",
      revisions: "One consolidated revision round",
      cta: "Choose My Spotlight"
    },
    {
      id: "takeover",
      tier: "Signature",
      name: "The Trip Takeover",
      price: "$897",
      startingAt: false,
      summary: "Keep your trip in front of potential travelers with a coordinated three-video promotional campaign.",
      features: [
        "One 15-second commercial",
        "One 30-second commercial",
        "One commercial up to 60 seconds",
        "Coordinated campaign visuals across all three",
        "Recommended posting sequence",
        "Two consolidated revision rounds"
      ],
      videos: [{ length: "15s", label: "Teaser" }, { length: "30s", label: "Commercial" }, { length: "60s", label: "Cinematic", upTo: true }],
      total: "Three finished commercials",
      revisions: "",
      cta: "Choose My Signature"
    }
  ],

  sharedNote: "All videos within a package promote the same trip and may be adapted from shared campaign footage.",
  recommendedLabel: "Recommended",

  custom: {
    id: "custom",
    name: "Custom Production",
    copy: "Original animated series, custom characters, complex dialogue, complex AI-generated productions and original custom music are available by separate quote. These are not included in the packages.",
    priceLabel: "Custom quote",
    cta: "Request a Custom Quote"
  },

  // Standalone services. Kept small under the packages; ordered through the inquiry page.
  individual: {
    label: "Also Available Individually",
    items: [
      { name: "The Experience Commercial", price: "$399", note: "One 15 to 30 second commercial" },
      { name: "The Campaign Refresh Bundle", price: "$199", note: "Five coordinated promotional graphics" },
      { name: "The Ready-to-Post Collection", price: "$99", note: "Six captions and a posting plan" },
      { name: "Private Campaign Strategy Session", price: "$100", note: "30 minutes, one on one" }
    ],
    cta: "Ask About Individual Services"
  },

  terms: [
    "Published prices reflect the services listed. Advanced AI-generated scenes, original music and additional production requirements are quoted separately.",
    "A 50% deposit is required before production begins.",
    "The remaining balance is due before final delivery.",
    "Advertising spend and social media management are not included."
  ]
};
