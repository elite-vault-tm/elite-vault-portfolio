/* =====================================================================
   THE ELITE VAULT  |  PRODUCTION PACKAGES
   ---------------------------------------------------------------------
   Edit prices, wording and the Founding Client Offer here. The
   portfolio's package section and the inquiry page both read this
   file, so a change here updates both.

   To end the Founding Client Offer, set foundingOffer.active to false.
   The Travel Teaser then shows its regularPrice. If regularPrice is
   empty, it shows "Custom quote" instead of a price.
   ===================================================================== */

window.PACKAGES_CONFIG = {

  foundingOffer: {
    active: true,
    label: "Founding Client Offer",
    note: "Limited to the first five confirmed clients."
  },

  packages: [
    {
      id: "teaser",
      tier: "Basic",
      name: "The Travel Teaser",
      foundingPrice: "$99",      // shown while the Founding Client Offer is active
      regularPrice: "",          // shown after it ends, e.g. "Starting at $149"
      startingAt: false,
      summary: "Give travelers their first taste of the experience.",
      includesFrom: "",
      features: [
        "One 15-second cinematic promotional video",
        "Custom AI travel visuals",
        "On-screen promotional text",
        "Background music",
        "Business branding",
        "Vertical social media format",
        "One minor revision"
      ],
      videos: [{ length: "15s", label: "Teaser" }],
      total: "One finished video",
      revisions: "",
      cta: "Choose My Teaser"
    },
    {
      id: "spotlight",
      tier: "Standard",
      name: "The Trip Spotlight",
      price: "$199",
      startingAt: true,
      summary: "Build excitement with a cinematic teaser and a narrated commercial that brings your trip to life.",
      recommended: true,       // shows the Recommended tag and the gold button
      includesFrom: "Basic",
      features: [
        "One 30-second custom travel commercial",
        "Custom scriptwriting",
        "AI voiceover narration",
        "Story-driven creative direction",
        "Consistent branding across both videos"
      ],
      videos: [{ length: "15s", label: "Teaser" }, { length: "30s", label: "Commercial" }],
      total: "Two finished videos",
      revisions: "One consolidated revision round",
      cta: "Choose My Spotlight"
    },
    {
      id: "takeover",
      tier: "Premium",
      name: "The Trip Takeover",
      price: "$499",
      startingAt: true,
      summary: "Keep your trip in front of potential travelers with a coordinated three-video promotional campaign.",
      includesFrom: "Standard",
      features: [
        "One cinematic travel commercial up to 60 seconds",
        "Extended storytelling",
        "Coordinated campaign visuals",
        "Recommended posting sequence",
        "Two consolidated revision rounds"
      ],
      videos: [{ length: "15s", label: "Teaser" }, { length: "30s", label: "Commercial" }, { length: "60s", label: "Cinematic", upTo: true }],
      total: "Three finished videos",
      revisions: "",
      cta: "Choose My Takeover"
    }
  ],

  sharedNote: "All videos within a package promote the same trip and may be adapted from shared campaign footage.",
  recommendedLabel: "Recommended",

  custom: {
    id: "custom",
    name: "Custom Production",
    copy: "Original animated series, custom characters, complex dialogue and musical storytelling are available by custom quote. These are not automatically included in the introductory packages.",
    priceLabel: "Custom quote",
    cta: "Request a Custom Quote"
  },

  terms: [
    "Final pricing depends on production complexity.",
    "A 50% deposit is required before production begins.",
    "The remaining balance is due before final delivery.",
    "Advertising spend and social media management are not included."
  ]
};
