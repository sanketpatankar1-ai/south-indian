# Sanket’s Kitchens

Run `python3 -m http.server 8000 --bind 127.0.0.1` here and open http://127.0.0.1:8000/.
Use `?intro` to replay the opening or `?nointro` to work on the page directly.

## Editing the site

- **index.html** contains the visible content, images, page title, social metadata and structured data. Search for a section ID such as `menu`, `why`, `story` or `visit`. Edit the six journey articles inside `#jrTrack` and their matching button labels in `#jrDots`. Keep their zero-based data-jr values aligned.
- **css/site.css** starts with the colours, fonts and spacing. Use the existing section selectors for layout. Change a section's reveal delay through its `--d` value.
- **js/intro.js** and **css/intro.css** control the opening. The TOTAL and OPEN constants set the duration and reveal time in seconds.
- **js/journey.js** measures the card positions and draws the path. **css/journey.css** controls pinning and the grid for short screens and reduced motion.
- **js/motion.js** controls smooth scrolling, section reveals, hover effects, trivia and parallax. The scripts under assets/ashaskitchensj_com are capture originals and are not loaded by the page.

## Before publishing

Replace the captured restaurant contact details, map, social accounts and placeholder reviews with verified content. Set the canonical link, og:url and an absolute og:image URL once the public domain and preview image are known. The capture does not include the original live menu database or ordering backend.

## Ask Anna and table requests

Anna reads the specials in #rail. Edit their titles, prices, photos and descriptions in index.html. The suggestion categories live in js/guest.js. The reservation panel uses the phone and email in #visit (#tel and #mail). Update the hours in #reservation if service changes. The email action prepares a draft for the visitor to send. The restaurant confirms reservations directly.
