# PagePilot Studio

A browser-first visual builder for small, single-page websites. Generate a responsive starter, edit it on the canvas, and export the real static website. No dependency installation, AI API or account is required when you run the source yourself.

- Three starter designs: Bakery, Portfolio, and Local Business. Hero art is AI-generated demo imagery; replace it with your own photos before publishing if appropriate.
- Click headlines, paragraphs, FAQ answers, and offer cards to edit their text in place. Enter saves and Esc cancels. Site details are also available in the Design panel.
- Switch hero layout, heading type, palette, and button accent. Desktop and 390px phone previews use the same generated HTML and CSS.
- Add a process, FAQ, or call-to-action section. Drag a section's handle or use Up/Down; hide sections without deleting them. Upload up to three gallery images. The starter gallery shows illustration crops until replaced.
- Undo and redo are available within the current editor session. One draft saves in this browser's local storage where allowed. Browser storage is not cloud backup.
- Export a standalone ZIP: `index.html`, `styles.css`, `script.js`, and `README.txt`. Open the generated index directly after extracting the ZIP, or upload the extracted files to static hosting.

## Open the builder

```sh
python3 -m http.server 8000 --directory dist
```

Visit http://localhost:8000 in a browser. The [hosted editor](https://pagepilot-builder.ashish-kumar-9429.chatgpt.site) is owner-only; it is not the public GitHub repo.

## Test

```sh
node --test
```

This is a static builder, not a hosting service or ecommerce system. Email and WhatsApp buttons are real links when configured. It does not include AI prompt generation, a form backend, custom domains, or drag-and-drop placement of individual elements.
