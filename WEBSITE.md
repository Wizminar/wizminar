# wizminar.com

Source for [wizminar.com](https://wizminar.com), my personal site, styled as a noir comic, Issue #1.

## Structure

```
index.html        page markup
css/style.css     all styles (black + burnt orange theme)
js/main.js        speech bubble, cursor, nav, scroll reveals
js/terminal.js    the projects terminal: commands and project list live here
js/rain.js        rain, splashes and bottle bubbles on the landing screen
js/walk.js        Wiz in his coat walking down the street at the end (street art: assets/street.webp)
assets/           character art and images
```

Plain HTML, CSS and JavaScript. No build step and no dependencies apart from Google Fonts (Archivo, Martian Mono and Permanent Marker).

## Run locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Editing

- **Projects:** `PROJECTS` in `js/terminal.js`, plus the `ls` list in the `#work` section of `index.html`
- **Lore timeline:** the `#lore` section in `index.html`
- **Things Wiz says when you click the bubble:** the `lines` array in `js/main.js`
- **Colors:** the `:root` tokens at the top of `css/style.css`
