# Aishthetic Portfolio — Setup Instructions
## by Aishley Lazaro Bundalian

---

## FOLDER STRUCTURE

```
/portfolio
│── index.html          → Home
│── about.html          → About
│── projects.html       → Projects
│── contact.html        → Contact
│── blog.html           → Blog listing
│── blog1.html          → Blog Article 1
│── blog2.html          → Blog Article 2
│── css/
│   └── style.css       → All styles
│── js/
│   └── script.js       → All JavaScript
│── images/             ← PUT ALL IMAGES HERE
│   ├── logo.jpg        ← YOUR LOGO (required)
│   ├── project1.jpg
│   ├── project2.jpg
│   ├── project3.jpg
│   ├── project4.jpg
│   ├── blog1.jpg
│   ├── blog2.jpg
│   ├── cert1.jpg       ← FreeCodeCamp logo
│   ├── cert2.jpg       ← FreeCodeCamp logo
│   ├── cert3.jpg       ← FreeCodeCamp logo
│   ├── cert4.jpg       ← Coursera logo
│   └── profile.jpg     ← Your profile photo
│── resume.pdf          ← Your resume PDF
```

---

## STEP 1 — ADD YOUR IMAGES

Place all your images inside the `/images/` folder:

- **logo.jpg** → Your "aishthetic" logo (saved from the PDF)
- **project1–4.jpg** → Screenshots of your projects
- **blog1–2.jpg** → Blog cover images
- **cert1–4.jpg** → Certification company logos
- **profile.jpg** → Your profile photo

---

## STEP 2 — ADD YOUR PROFILE PHOTO

In `index.html` and `about.html`, find the placeholder text `ALB` and replace with:

```html
<img src="images/profile.jpg" alt="Aishley Bundalian profile photo" />
```

---

## STEP 3 — ADD YOUR PROJECT IMAGES

In `index.html` and `projects.html`, find the placeholder divs like:
```html
<div class="thumb-ph thumb-g1">01</div>
```
Replace with:
```html
<img src="images/project1.jpg" alt="Screenshot of Project One" />
```

---

## STEP 4 — UPDATE YOUR SOCIAL LINKS

In all files, find `href="#"` on social icons and replace with your actual URLs:
- LinkedIn: `https://linkedin.com/in/your-username`
- GitHub: `https://github.com/your-username`
- Twitter/X: `https://twitter.com/your-username`
- Facebook: `https://facebook.com/your-profile`

---

## STEP 5 — ADD YOUR RESUME PDF

Place your resume file as `resume.pdf` in the root `/portfolio` folder.

---

## STEP 6 — DEPLOY

### Option A — GitHub Pages (Free)
1. Create a GitHub repository
2. Upload all files keeping the folder structure
3. Go to Settings → Pages → Deploy from main branch
4. Your site will be live at: `https://yourusername.github.io/portfolio`

### Option B — Netlify (Free, Easiest)
1. Go to netlify.com
2. Drag and drop your entire `/portfolio` folder
3. Your site is live instantly

### Option C — Vercel (Free)
1. Go to vercel.com
2. Import your GitHub repo
3. Deploy with one click

---

## FEATURES INCLUDED ✅

- ✅ 7 HTML pages (index, about, projects, contact, blog, blog1, blog2)
- ✅ Shared CSS (css/style.css) and JS (js/script.js)
- ✅ Dark/Light mode toggle (persistent via localStorage)
- ✅ Sticky navbar with scroll effect
- ✅ Mobile hamburger menu with animation
- ✅ Active nav link highlighting
- ✅ Typing effect on hero tagline
- ✅ Floating hero image animation
- ✅ Scroll reveal animations
- ✅ Reading progress bar on blog articles
- ✅ Back to top button
- ✅ Contact form with JS validation
- ✅ SEO meta tags on all pages
- ✅ Open Graph tags
- ✅ Semantic HTML5 (header, nav, main, section, article, footer)
- ✅ ARIA labels and roles
- ✅ Alt text for all images
- ✅ Keyboard navigability and focus states
- ✅ Certifications with "Show Credential" button
- ✅ 4 projects with Live Demo + GitHub links
- ✅ 2 blog articles with full content
- ✅ Logo in navbar and footer
- ✅ Resume download button
- ✅ Rose gold & cream "aishthetic" branding
