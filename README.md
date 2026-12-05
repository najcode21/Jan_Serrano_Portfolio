# JSON-Driven Personal Portfolio

**Author:** Jan Rowell B. Serrano (BSIT, Caraga State University)
**Course:** IT 110 Final Project (Section AIBJ1)

## Description
A personal portfolio site where every piece of content (profile, skills, education, projects, contact links) lives in `data/portfolio.json`. JavaScript fetches the file and builds the page. Adding a project to the JSON makes it appear after a refresh, with no HTML or rendering changes.

## Technologies
HTML5, CSS3 (Flexbox and Grid), vanilla JavaScript, JSON, GitHub Pages

## Features
- JSON loaded with `fetch()`, with loading and error states
- Skills, projects, education, social links, interests, and goals rendered from arrays
- Project filter built from the technologies in the JSON
- Dark and light theme toggle (remembered between visits)
- Mobile menu, back-to-top button, and active nav highlighting
- Scroll progress bar, fade-in on scroll, and count-up stats calculated from the JSON
- Project cards with View project and Demo buttons, built from optional JSON fields
- Responsive layout with keyboard focus styles

## Links
- Repository: https://github.com/najcode21/Jan_Serrano_Portfolio
- Live site: https://najcode21.github.io/Jan_Serrano_Portfolio/

## Screenshots
Captured from the deployed site.

**Desktop**

![Desktop view of the portfolio](screenshots/desktop.png)

**Mobile**

![Mobile view of the portfolio](screenshots/mobile.png)

## Run locally
Use a local server, since `fetch()` does not work from `file://`. For example: `python -m http.server`, then open http://localhost:8000.
