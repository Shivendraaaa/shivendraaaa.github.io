# Shivendra Srivastava

[Shivendra Srivastava’s software engineering portfolio](https://shivendraaaa.github.io/) features my [Python object tracking project](https://shivendraaaa.github.io/#object-tracking) and [GitHub Explorer](https://shivendraaaa.github.io/#github-explorer). Move the slider from frame 6 to 7 to see why a parcel detected in twelve frames counts only once.

Open `index.html` in a browser. All assets are local. No install, build step or server is needed.

## Interactions

The WebGL robot follows the pointer and responds to touch. Focus it and use arrow keys, Home or Enter. Edge detection runs a Sobel shader on the rendered model. A compressed local illustration and a CPU filter support browsers without WebGL. The project filters select relevant work for each role. The cache example uses simulated request times. The production application and code are linked separately.

## Editing the site

- Edit the introduction, project articles, timeline and contact links in the commented sections of `index.html`. Keep the heading IDs so existing links still work. Use direct project links only.
- Keep the email link and its visible text in sync. The copy button reads the address from the link. Test it on HTTPS. To add a public résumé later, use only an approved PDF and link it from the introduction.
- Edit type, colors and responsive rules in `styles.css`. Edit the illustration in `index.html` and the twelve centre positions in `script.js`. Keep the frame 8 SVG, readout and visible code sample in sync. Check frames 1, 6, 7, 12, 6, 7 for counts 0, 0, 1, 1, 0, 1.
- The sharing image is `assets/preview.png` (1200 × 630). If the site moves, update absolute addresses in `index.html`, `robots.txt`, `sitemap.xml` and the image. The social preview is a separate 1200 × 630 export.

## Hosting

Keep the canonical homepage URL in both sitemap files and advertise the XML file in `robots.txt`. Update `lastmod` only for significant changes to the page. Section anchors share one page. Keep the profile links in the Person data consistent with the contact section.

GitHub Pages serves this site from the root of `main` in `shivendraaaa.github.io`. Keep `index.html`, `.nojekyll`, the discovery files and `assets/` at the repository root. Keep the Google site verification tag in the homepage head. Commit edits to the publishing branch to update the site.
