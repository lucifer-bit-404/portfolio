# Rohan Pradhan — Portfolio

Personal developer portfolio for **Rohan Pradhan**, a Python developer and BSc Computer Applications student based in New Delhi, India.

## Structure

```text
.
├── index.html          # Semantic HTML markup and page sections
├── css/
│   ├── base.css        # Theme variables (light/dark), reset, typography, accessibility
│   ├── layout.css      # Header, navigation, grid layouts, sections, and footer
│   └── components.css  # Cards, spotlight hover, code block, chips, bars, form, motion
├── js/
│   ├── main.js         # Scroll reveal, scrollspy, progress bar, theme toggle, copy & mailto
│   └── background.js   # Three.js interactive 3D wireframe & particle field background
├── assets/
│   └── favicon.svg     # Vector favicon
└── .gitignore          # Excludes local backups, IDE/OS files, and sensitive files
```

## Features

- **Light & Dark Theme**: Respects `prefers-color-scheme` automatically with a manual header toggle.
- **Interactive 3D Canvas**: Scroll-reactive Three.js wireframe core, particle field, and geometric depth layers.
- **Accessible & Motion-Safe**: Skip link, keyboard focus outlines, ARIA live regions, and `prefers-reduced-motion` support.
- **Zero Build Step**: Pure HTML, CSS, and vanilla JS — works directly via static hosting (GitHub Pages, Netlify, Vercel) or locally.

## Local Preview

Open `index.html` in any modern browser, or serve locally with Python:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.
