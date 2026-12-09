/* =====================================================================
   THE ELITE VAULT  |  VIDEO LIBRARY
   ---------------------------------------------------------------------
   This is the ONLY file you need to edit to add, change or reorder
   videos on the website.

   HOW TO ADD A VIDEO LINK (takes 30 seconds per video):
     1. Open the video on YouTube and copy its link.
        Any of these link styles work:
          https://youtube.com/shorts/abc123XYZ
          https://www.youtube.com/watch?v=abc123XYZ
          https://youtu.be/abc123XYZ
     2. Find the matching video below (look for its "title").
     3. Replace  PASTE_YOUTUBE_URL_HERE  with your link.
        Keep the quote marks around it, like this:
          youtubeUrl: "https://youtube.com/shorts/abc123XYZ",
     4. Save the file. The website updates itself: the cover artwork,
        play button and player all switch on automatically.

   Until a link is pasted, that video shows an elegant title cover
   instead of a broken player.

   WHAT EACH SETTING MEANS:
     id            A short unique name. Letters, numbers and dashes only.
                   Do not change it once the site is live.
     title         The title shown on the website.
     category      Which section the video appears in. Must match one of
                   the category ids listed in VIDEO_CATEGORIES below.
     description   One or two short sentences shown with the video.
     youtubeUrl    Paste the YouTube link here.
     coverImage    OPTIONAL. Your own cover artwork, for example
                   "assets/images/covers/grown-folks.jpg". Leave as ""
                   to use the YouTube thumbnail automatically.
     coverPosition OPTIONAL. Which part of a cover to keep in view,
                   such as "center", "center top" or "50% 30%".
     aspectRatio   "9:16" for vertical Shorts. "16:9" for widescreen.
     featured      true  = this is the headline video of its section.
                   false = it appears in the regular collection.
     order         Display order inside its section. 1 shows first.
     tag           OPTIONAL. A short gold label under the title, such as
                   "Made From Original Travel Photos".
     tone          The color of the title cover shown before artwork
                   loads (or if none is available).
     episode       OPTIONAL. Episode number for series episodes.
     titleConfirmed  Set to false for working titles. While the site is
                   in preview mode a small "Working title" note appears.
   ===================================================================== */


/* ---------------------------------------------------------------------
   CATEGORIES
   Each category controls one collection on the website.
   layout:
     "feature" = one large headline production (the Commercials section)
     "series"  = a streaming-style series with episodes (Original Series)
     "gallery" = a smaller curated set (Beyond Travel section)
   To launch a NEW series later, copy the Travel Chronicles block,
   give it a new id, and use that id as the category of its episodes.
   It will appear in the Original Series section automatically.
   --------------------------------------------------------------------- */
window.VIDEO_CATEGORIES = [
  {
    id: "commercial",
    name: "Commercial Productions",
    layout: "feature",
    service: "commercial"
  },
  {
    id: "travel-chronicles",
    name: "Travel Chronicles",
    layout: "series",
    service: "series",
    seriesLabel: "An Elite Vault Original Series",
    seriesDescription:
      "An original animated travel series bringing relatable vacation moments, group trip personalities and travel humor to life through character-driven storytelling."
  },
  {
    id: "destination",
    name: "One Destination. Two Creative Approaches.",
    layout: "duo",
    service: "commercial"
  },
  {
    id: "storytelling",
    name: "Creative Brand Storytelling",
    layout: "gallery",
    service: "storytelling"
  }
];


/* ---------------------------------------------------------------------
   THE VIDEOS
   --------------------------------------------------------------------- */
window.VIDEO_LIBRARY = [

  /* ============ COMMERCIAL PRODUCTIONS ============ */

  {
    id: "grown-folks-getaway",
    title: "Grown Folks Getaway Commercial",
    category: "commercial",
    description:
      "A custom cruise promotion designed to showcase the personality, atmosphere and excitement of an adults-only group getaway.",
    youtubeUrl: "https://youtube.com/shorts/mFDGik6u530",
    coverImage: "assets/images/covers/grown-folks-getaway-sunset.jpg",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: true,
    order: 1,
    tone: "#123a40"
  },

  {
    id: "barbados-camera-roll",
    title: "Captioned Destination Commercial | Barbados",
    category: "destination",
    description:
      "Music-driven storytelling built from original travel photography, with animated promotional captions and cinematic editing. The style included in The Travel Campaign Upgrade. A demonstration from my own travel business, Elite Tripps\u00ae. Not a client production.",
    youtubeUrl: "https://youtube.com/shorts/JM9MiDoTi8k",
    coverImage: "assets/campaign/video/barbados-poster.jpg",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 1,
    tone: "#0f3b44",
    tag: "Captioned"
  },

  {
    id: "barbados-narrated",
    title: "Narrated Destination Commercial | Barbados",
    category: "destination",
    description:
      "Voice-led storytelling with original travel photography, background music and animated captions. The optional narration upgrade, using AI-generated voiceover. A demonstration from my own travel business, Elite Tripps\u00ae. Not a client production.",
    youtubeUrl: "https://youtube.com/shorts/JbUikwmQJ5w",
    coverImage: "assets/campaign/video/barbados-narrated-poster.jpg",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 2,
    tone: "#0f3b44",
    tag: "Narrated"
  },


  /* ============ TRAVEL CHRONICLES (ORIGINAL SERIES) ============ */

  {
    id: "dont-miss-the-moment",
    title: "Don't Miss the Moment",
    category: "travel-chronicles",
    episode: 1,
    description:
      "The trip is happening with or without you. The series opener about the moment you almost talked yourself out of.",
    youtubeUrl: "https://youtube.com/shorts/wfdS7WBWFk4",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: true,
    order: 1,
    tone: "#3a2317"
  },
  {
    id: "mamas-on-vacation",
    title: "Mama's on Vacation",
    category: "travel-chronicles",
    episode: 2,
    description:
      "Every mom who has ever needed a real break will recognize this one.",
    youtubeUrl: "https://youtube.com/shorts/dvK4VP0EZJ0",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 2,
    tone: "#2d1d33"
  },
  {
    id: "group-chat-got-quiet",
    title: "The Group Chat Got Quiet",
    category: "travel-chronicles",
    episode: 3,
    description:
      "Everybody was in. Then the deposit was due. A group trip moment every organizer knows.",
    youtubeUrl: "https://youtube.com/shorts/6xM_5FtfdNU",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 3,
    tone: "#1b2c3a"
  },
  {
    id: "hold-that-ship",
    title: "Hold That Ship!",
    category: "travel-chronicles",
    episode: 4,
    description:
      "All aboard means all aboard. A cruise day moment told the Travel Chronicles way.",
    youtubeUrl: "https://youtube.com/shorts/fOUNgrFT-GI",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 4,
    tone: "#123a40"
  },
  {
    id: "both-in-the-frame",
    title: "Both in the Frame",
    category: "travel-chronicles",
    episode: 5,
    description:
      "Some memories deserve to include everyone who made them.",
    youtubeUrl: "https://youtube.com/shorts/cOH8diwzu_s",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 5,
    tone: "#3b2a12"
  },
  {
    id: "girl-this-aint-a-field-trip",
    title: "Girl, This Ain't a Field Trip!",   // confirmed from the YouTube title
    category: "travel-chronicles",
    episode: 6,
    description:
      "Grown folks travel by grown folks rules.",
    youtubeUrl: "https://youtube.com/shorts/tfmjDQPYbao",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 6,
    tone: "#3a1c22"
  },


  /* ============ CREATIVE BRAND STORYTELLING ============ */

  {
    id: "stop-doing-that-for-free",
    title: "Wait! Stop Doing That for Free!",
    category: "storytelling",
    description:
      "An animated educational story that turns a familiar business frustration into an entertaining, memorable lesson through musical narration.",
    youtubeUrl: "https://youtube.com/shorts/v6WXR4wsDig",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: true,
    order: 1,
    tone: "#24272f"
  },
  {
    id: "monetization-gone-bag-intact",
    title: "Monetization Gone. Bag Still Intact!",
    category: "storytelling",
    description:
      "An emotionally driven production using animation, original musical storytelling and visual contrast to communicate resilience and entrepreneurial creativity.",
    youtubeUrl: "https://youtube.com/shorts/8w9t1Gl15jo",
    coverImage: "",
    coverPosition: "center",
    aspectRatio: "9:16",
    featured: false,
    order: 2,
    tone: "#33281d"
  }

];


/* =====================================================================
   REFERENCE: YOUR NINE UNLISTED YOUTUBE LINKS (matched December 7, 2026
   using each video's YouTube title)

   https://youtube.com/shorts/mFDGik6u530  Grown Folks Getaway Commercial
   https://youtube.com/shorts/wfdS7WBWFk4  Don't Miss the Moment
   https://youtube.com/shorts/dvK4VP0EZJ0  Mama's on Vacation
   https://youtube.com/shorts/6xM_5FtfdNU  The Group Chat Got Quiet
   https://youtube.com/shorts/fOUNgrFT-GI  Hold That Ship!
   https://youtube.com/shorts/cOH8diwzu_s  Both in the Frame
   https://youtube.com/shorts/tfmjDQPYbao  Girl, This Ain't a Field Trip!
   https://youtube.com/shorts/v6WXR4wsDig  Wait! Stop Doing That for Free!
   https://youtube.com/shorts/8w9t1Gl15jo  Monetization Gone. Bag Still Intact!
   ===================================================================== */
