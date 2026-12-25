# RSR Photography website (MK-6)

**First time? Read SETUP-GUIDE.md** to put the site online and turn on admin mode.

## What's in here

| File / folder | What it does |
|---|---|
| `_data/site.yml` | **All the content**: every word, photo and link. The admin page edits this. |
| `index.html` | The page **template**: where each piece of content goes. |
| `css/style.css` | How everything **looks**: colors, fonts, sizes, spacing. |
| `js/main.js` | How things **behave**: menu, scrolling underline, portfolio filters, photo viewer, booking buttons, contact form. |
| `images/` | All the photos. New uploads from the admin page land here too. |
| `.pages.yml` | Sets up the **admin page** (which fields Ridge can edit). |
| `_config.yml` | GitHub Pages settings. |
| `preview.py` | Shows the site on your own computer (see SETUP-GUIDE.md). |

Every file is commented, so you can see what each part does.

## Common changes

- **Text, photos, links, prices, categories:** use the admin page
  (or edit `_data/site.yml`).
- **Colors and spacing:** the settings at the top of `css/style.css` (`:root`).
- **Divider lines:** `--divider-color` and `--section-gap` in `css/style.css`.
- **Services width:** `.svc-wrap` in `css/style.css` (4vw side margins, 1720px max).
