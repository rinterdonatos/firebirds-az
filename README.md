# Firebirds AZ website

A rebuild of the Scottsdale Firebirds Baseball website that keeps the look of the original GoDaddy site — same logo, black/white/gray layout, Righteous and Josefin Sans fonts, square buttons, the club's own photos and wording — but with every page working, mobile-friendly layouts and SEO. Plain HTML, CSS and JavaScript — no build step, free to host.

Images: `img/firebirds-logo.svg` and `img/firebirds-logo-yellow.svg` (the club logo redrawn as sharp vectors from the old site's small logo files — crisp at any size), `img/firebirds-logo.png` (512px, used for Google/AI logo data), `img/apple-touch-icon.png` and `img/favicon-48.png` (browser and phone icons) and `img/photos/` (the club's own photos from the old site, resized for the web; `-sm` versions are for phones). The old site's two GoDaddy stock photos were not reused.

## Pages

| File | Page |
|---|---|
| `index.html` | Home, in the same order as the old site: welcome, USA Prime, connect with us, photos, Youth/High School/Development, contact band, mission and philosophy, game schedule, subscribe, FAQ, contact |
| `programs.html` | Youth travel (10U–14U), high school (15U–18U), training and clinics |
| `tryouts.html` | 10U-18U Tryout: dates, how tryouts work, what to bring, sign-up form |
| `schedule.html` | All events, filterable by team |
| `coaches.html` | Coaching staff |
| `about.html` | Mission, philosophy, USA Prime affiliation |
| `contact.html` | Phone, location, contact form |

## Everyday updates — edit `data/site-data.js`

Tryout dates, the schedule, coaches, the home-page banner and contact links all live in **`data/site-data.js`**.

- Write every time with the Arizona offset: `"2027-01-16T09:00:00-07:00"` (Arizona is MST all year).
- Past events disappear from the site automatically.
- Entries marked `sample: true` show a **Sample** tag. Replace them with real info and delete the flag.
- Coach photos: put the image in `img/` and set `photo: "img/coach-name.jpg"`.

Text that should be found by Google and AI assistants (programs, FAQ, about) is written directly in the HTML pages, so edit those files for that copy.

## Preview locally

```powershell
python -m http.server 8080
```
Then open http://localhost:8080.

## Deploy (free)

Recommended: **Netlify** — drag this folder onto https://app.netlify.com/drop, or connect a GitHub repo. The tryout, contact and subscribe forms use Netlify Forms and start working automatically once deployed there (submissions show in the Netlify dashboard; set up email notifications under Forms → Notifications). Cloudflare Pages or GitHub Pages also work, but the forms would need another service.

## SEO and AI-search setup

Built in so Google, ChatGPT, Claude, Perplexity and others can find and describe the club accurately:

- **Structured data (JSON-LD)** on every page: `SportsOrganization` with name, address, phone, ages, areas served, social profiles and USA Prime membership, plus breadcrumbs. The home page also has `FAQPage` data.
- **FAQ section** on the home page answering the questions parents ask AI assistants ("youth travel baseball Scottsdale", "Firebirds tryouts", etc.).
- **`llms.txt`** — a plain-text summary of the club for AI assistants.
- **`robots.txt`** — explicitly allows search and AI crawlers (GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others) and points to the sitemap.
- **`sitemap.xml`**, canonical URLs, Open Graph tags and descriptive titles on each page.
- Menus, footer, programs and FAQ are plain HTML (not JavaScript), because most AI crawlers don't run JavaScript.

### Before launch

1. **Domain:** the site assumes `https://firebirdsaz.org`. That domain currently isn't registered to anything. If you use a different domain, find-and-replace `https://firebirdsaz.org` across all files.
2. After launch, add the site to **Google Search Console** and **Bing Webmaster Tools** and submit `sitemap.xml` (Bing feeds ChatGPT search and Copilot).
3. Create or claim a **Google Business Profile** for the club with the same name, address and phone — this matters a lot for local and AI answers.
4. Keep the name, address and phone identical everywhere (site, Google, Instagram, Facebook, USA Prime listings).
5. Add real photos (with descriptive `alt` text), coach bios and tryout dates — specific, current facts are what AI answers quote.
