# The Elite Vault | Creative Productions

The video portfolio website for The Elite Vault, created by Sabrina Nichols Johnson.
It is a plain static website (HTML, CSS and JavaScript). No build step, no server, no paid tools and no API keys. It runs on GitHub Pages for free.

---

## The files

| File | What it is | Do you edit it? |
|---|---|---|
| `videos.js` | Every video on the site: titles, descriptions, YouTube links, order | **Yes.** This is where you paste your YouTube links |
| `site-config.js` | Business details: inquiry link, portrait, social links, contact, preview mode | **Yes** |
| `index.html` | The page and all written copy | Only to change wording |
| `styles.css` | Colors, fonts, layout | Rarely |
| `script.js` | How videos, the player and buttons work | No |
| `assets/images/` | Images: share image, favicon, optional portrait and covers | Add files here |

---

## 1. Add your YouTube links (the most important step)

1. Open `videos.js`.
2. Each video has a line like this:
   ```js
   youtubeUrl: "PASTE_YOUTUBE_URL_HERE",   // <-- paste the "Hold That Ship!" link here
   ```
3. Replace `PASTE_YOUTUBE_URL_HERE` with that video's link. Keep the quote marks.
4. Save. That's it. The cover artwork, play button and player switch on by themselves.

All of these link styles work:
`https://youtube.com/shorts/abc123XYZ`, `https://www.youtube.com/watch?v=abc123XYZ`, `https://youtu.be/abc123XYZ`

Your nine Unlisted links are saved at the **bottom of `videos.js`** in a reference list.
They are **not** matched to titles yet and are **not** in title order. Open each one, see which production it is, and copy it into the right place.

Until a video has a link, it shows an elegant title card instead of a broken player.

**Unlisted videos:** they play on the site as long as "Allow embedding" is on for each video in YouTube Studio (it is on by default).

### Adding more videos later
Copy any video block in `videos.js`, give it a new `id`, title and link, and set its `category`:
- `"commercial"` shows in The Commercials
- `"travel-chronicles"` shows in the Travel Chronicles episode collection
- `"storytelling"` shows in Beyond Travel

To launch a whole **new series**, copy the Travel Chronicles block in `VIDEO_CATEGORIES` (top of `videos.js`), give it a new id and name, and use that id as the category for its episodes. It appears in the Original Series section automatically.

### Custom cover art (optional)
YouTube thumbnails are used automatically. To use your own artwork instead, put the image in `assets/images/covers/` (vertical 9:16 works best, for example 1080x1920 JPG) and set:
```js
coverImage: "assets/images/covers/grown-folks.jpg",
```
If a cover crops off something important, set `coverPosition` to `"center top"` or `"50% 30%"`.

---

## 2. Connect your inquiry link

Open `site-config.js` and paste your booking or inquiry page into `inquiryUrl`, for example a Calendly page, Google Form, Tally form, HoneyBook or Dubsado form, or `mailto:` email link.

Every "Let's Create" and service button leads to the inquiry section, remembers which service the visitor picked, and the final button opens your link with that service attached as `?service=Custom%20Travel%20Commercial` (or in the email subject for `mailto:` links). Change `inquiryServiceParam` to match the field name in your form, or set it to `""` to turn that off.

---

## 3. Optional extras in `site-config.js`

- `portraitImage`: add a professional portrait (for example `assets/images/sabrina-portrait.jpg`, portrait shape 4:5). Until then the About section uses a typographic name panel.
- `showreel.youtubeUrl`: when you have a signature showreel, paste it here and it becomes the headline video at the top of the page.
- `social` and `contact`: anything left empty stays hidden.

---

## 4. Preview on your computer

From the project folder, run:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173 in your browser.

---

## 5. Before going live (checklist)

- [ ] All nine `youtubeUrl` values are pasted in `videos.js`
- [ ] The working title "Girl, This Ain't a Field Trip" is confirmed, and `titleConfirmed` is set to `true`
- [ ] Episode descriptions in `videos.js` read the way you want
- [ ] `inquiryUrl` is set in `site-config.js`
- [ ] `previewMode` is set to `false` in `site-config.js`
      (this hides setup notes; with it off, any video without a link is hidden and inquiry buttons are hidden if no inquiry link is set)
- [ ] Social sharing tags updated (step 7)

---

## 6. Publish with GitHub Pages

1. In the GitHub repository, go to **Settings > Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
3. After a minute or two the site is live at:
   `https://YOUR-GITHUB-USERNAME.github.io/elite-vault-portfolio/`

Every time you save a change to the `main` branch, the live site updates within a few minutes.

All file paths in the site are relative, so it works inside a GitHub Pages project folder. The `.nojekyll` file tells GitHub to serve the files exactly as they are.

Note: on a free GitHub plan, Pages requires the repository to be public.

---

## 7. Social sharing (Facebook preview)

Facebook reads the preview image and text from `index.html` (it does not run JavaScript). After the site is live:

1. Open `index.html` and replace each `SITE_URL` with your live address, for example
   `https://YOUR-GITHUB-USERNAME.github.io/elite-vault-portfolio`
2. Paste your live link into the Facebook Sharing Debugger (developers.facebook.com/tools/debug) and press **Scrape Again** to refresh the preview.

The share image is `assets/images/og-image.jpg` (1200x630). Replace it with your own artwork any time, keeping the same name and size.

---

## Accessibility and performance notes

- YouTube players load only when someone presses play. Closing the player stops the video. Only one video plays at a time.
- Videos never autoplay with sound and keep their original 9:16 shape.
- The player works with a keyboard: Tab to move, Enter to play, Escape to close, arrow keys for previous and next.
- Motion is reduced automatically for visitors who turn on "reduce motion" on their device.
