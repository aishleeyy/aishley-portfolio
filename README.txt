# Aishthetic Portfolio
## Aishley Lazaro Bundalian

Static site: plain HTML, CSS and JavaScript. No build step.

---

## FOLDER STRUCTURE

```
/portfolio
│── index.html          → Home (intro, selected work, experience)
│── about.html          → About (bio, experience, skills, certifications)
│── projects.html       → Projects (case studies + technology filter)
│── contact.html        → Contact (details + Formspree form)
│── Aishley_Bundalian_CV.pdf → CV download (replace this file to update it)
│── css/style.css       → All styles (colour tokens at the top, light + dark)
│── js/script.js        → Theme toggle, mobile menu, filters, contact form
│── js/vinyl.js         → Vinyl intro screen + music player (see VINYL below)
│── images/
│   ├── aish-portrait.jpg  → Profile photo (900x1200 crop of aish.jpeg)
│   ├── logo-mark.png      → "ai" monogram used in the navbar
│   ├── logo-light.png     → Full logo for light mode (footer)
│   ├── logo-dark.png      → Full logo with cream wordmark for dark mode (footer)
│   ├── favicon.png        → Browser tab icon
│   ├── Logo-Resume.png    → Original logo (source for the files above)
│   ├── galangdentalcenter.jpg
│   └── paya-st.jpg       → Screenshot of the live Paya St. Coffee site
```

---

## COMMON EDITS

- **Colours:** change the variables in `:root` (light) and `[data-theme="dark"]`
  (dark) at the top of `css/style.css`. Keep text/background contrast at 4.5:1 or more.
- **Header / footer:** each page has its own copy. If you change a link,
  change it in all four HTML files.
- **Add a project:** copy an `<article class="case">` block in `projects.html`.
  Put the technologies in `data-tags` (e.g. `data-tags="laravel php"`) so the
  filter buttons pick it up. Add a matching row to the work list in `index.html`.
- **Add a certification:** copy an `<li class="cert">` in `about.html` and set
  `data-tags` to `dev`, `it`, `design` or `marketing`.
- **Internal DOST projects:** they're described generally, without names or screenshots,
  until publishing is approved. Swap the SVG illustration for a screenshot
  (`<img>` inside `.frame`) once it's allowed.

---

## THEME

The page's `<head>` has a small inline script that applies the saved theme (or
the visitor's system setting) before the page draws, so there's no flash. The
toggle saves the choice in `localStorage` under `theme`.

---

## VINYL (intro + music)

The intro (a turntable) shows every time someone opens the site in a new tab
or window, but not again while they move between pages (sessionStorage
`vinyl-entered`). Visitors tap a record to hear it, then click the vinyl to
open the portfolio (a quick zoom, about 1.5 s).
"Skip intro" (top-right) or Esc goes straight in without sound. Afterwards a
small player sits bottom-left on every page: play/pause (click the record),
change song (list icon), mute, volume. Volume, mute and the chosen song are
remembered.

To see the intro again while testing: close the tab and open the site again
(or run `sessionStorage.clear()` in the browser console and reload).

SONGS live in the `TRACKS` list at the top of js/vinyl.js:
- "Linen Days" (ambient pads) and "Lamplight Waltz" (jazz-piano waltz) are
  original music written as code (the PIECES section of vinyl.js), generated
  live in the browser: no files, no copyright issues. These are the two
  records on the intro vinyl.
- Mia & Sebastian's Theme and My Green Light are YouTube songs marked
  `intro: false`: they're only in the mini player's song list (list icon).
  YouTube requires its player to stay visible while it plays, so when one is
  chosen its video plays in the footer's "Now playing" spot, with a link to the
  song on YouTube. The YouTube button in the mini player scrolls down to it.
  Don't hide it: that breaks YouTube's terms.
- Don't upload MP3s of commercial songs to the site; that isn't licensed.

ADDING YOUR OWN AUDIO FILES (no video, previews on the intro):
1. Create a folder called `audio` next to index.html and put the MP3 in it,
   e.g. audio/morning-waltz.mp3 (short lowercase names, no spaces).
2. In js/vinyl.js, at the end of TRACKS, copy the commented example, remove
   the // and fill it in:
     ,{ id: 'morning-waltz', source: 'file', file: 'audio/morning-waltz.mp3',
        title: 'Morning Waltz', from: 'Piano', artist: 'Composer · Pixabay',
        label: '#7A4E8C' }
3. Only use music you're allowed to put online:
   - Pixabay Music (pixabay.com/music): free for websites, no credit needed.
   - Free Music Archive / ccMixter: Creative Commons; if the licence says
     "BY", put the credit in `artist`. Avoid "NC" tracks for job-hunting use
     if unsure.
   - Musopen (musopen.org): public-domain recordings of classical pieces.
   - Your own recording of your own composition, or of a classical piece
     that's out of copyright. (A cover of a modern song still needs permission.)
   Keep files small (a 2-4 minute MP3 at 128 kbps is about 2-4 MB); the song
   loops.
If a file can't load, the player switches to Linen Days and the browser
console says which file was missing.

Music keeps playing between pages: js/script.js loads the next page's <main>
in place instead of reloading ("soft navigation"). Page features (filters,
skill showcase, contact form, scroll reveal) live in init functions that re-run
for each new page; if you add a new feature that works on page content, call it
from `initPage()`. On a file:// preview, links do normal full reloads.

YouTube doesn't work from file://. To test songs locally, serve the folder
(e.g. `npx serve .`) and open http://localhost.

To see the intro again while testing, open a new tab/window or run
`sessionStorage.clear()` in the console.

---

## DEPLOY

Any static host works: drag the folder into Netlify, or push to GitHub and
enable GitHub Pages (Settings → Pages → Deploy from branch).

Project archives (`*.zip`) are git-ignored on purpose. They contain private
DOST code and secrets and must never be committed or uploaded.
