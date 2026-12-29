# Shivendra Srivastava

My personal portfolio and twelve-frame counting illustration. Open `index.html` in a browser. All assets are local. No install, build step or server is needed.

## Editing the site

- Edit the introduction, project articles, timeline and contact links in the commented sections of `index.html`. Keep the heading IDs so existing links still work. Use direct project links only.
- For a public résumé, put the approved PDF in `assets/resume.pdf`. Change the second introduction button to link to `./assets/resume.pdf`, change its text to “View résumé” and remove its LinkedIn aria-label. Keep the LinkedIn contact below. Check the PDF link after deployment.
- Edit type, colors and responsive rules in `styles.css`. Edit the illustration in `index.html` and the twelve centre positions in `script.js`. Keep the frame 8 SVG, readout and visible code sample in sync. Check frames 1, 6, 7, 12, 6, 7 for counts 0, 0, 1, 1, 0, 1.
- The sharing image is `assets/preview.png` (1200 × 630). If the site moves, update absolute addresses in `index.html`, `robots.txt`, `sitemap.xml` and the image.

## Hosting

Configure GitHub Pages to serve this site from the root of `main` in `shivendraaaa.github.io`. Keep `index.html`, `.nojekyll`, the discovery files and `assets/` at the repository root. Commit edits to the publishing branch to update the site.
