# PagePilot Builder

Choose Bakery, Freelancer Portfolio or Local Business, enter a name, and click **Generate Website**. Edit the responsive site while seeing it in a desktop or phone preview. Then click **Download Website** to get the actual independent HTML/CSS/JavaScript site, not a screenshot.

## Try locally

No install, account, API key or backend. Serve the static builder from this directory:

    python3 -m http.server 8000 --directory dist

Open http://localhost:8000. A one-page example: choose Bakery, enter “Doon Bakes,” then Generate Website. Edit its headline, change the accent, replace the starter illustration with a local photo, or move/hide a section. A WhatsApp contact link is only included when you supply a valid international number. Default examples use original vector art and have no live shop, payment system, or contact destination.

**Export:** Unzip the download and open its index.html directly, or upload all files together to a static host. The exported site has no PagePilot dependency, no required web fonts, and no network calls unless a visitor follows the WhatsApp link. Hosting and domains are separate.

Your last design is saved in your browser when storage is available. The builder does not send your draft, image, or phone number to a server. An exported contact number or photo becomes part of your site source; review it before publishing. The starter gallery uses decorative crops of the selected hero artwork or photo.

## Code layout

- dist/core.mjs: starter data, validation, safe HTML rendering, and export
- dist/zip.mjs: dependency-free ZIP archive with CRC32
- dist/builder.mjs: editing, browser storage, and preview
- test/: Node test cases

Run tests with Node 20+:

    node --test test/*.mjs

The HTML export is static and does not provide hosted forms, ecommerce, payments, analytics, or account features.
