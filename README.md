# Firebirds AZ website

A rebuild of the Scottsdale Firebirds Baseball website that keeps the look of the original GoDaddy site — same logo, black/white/gray layout, Righteous and Josefin Sans fonts, square buttons, the club's own photos and wording — but with every page working, mobile-friendly layouts and SEO. Plain HTML, CSS and JavaScript — no build step, free to host on GitHub Pages. A free Supabase database powers the contact/tryout/subscribe forms and the admin page.

Images: `img/firebirds-logo.svg` and `img/firebirds-logo-yellow.svg` (the club logo redrawn as sharp vectors from the old site's small logo files — crisp at any size), `img/firebirds-logo.png` (512px, used for Google/AI logo data), `img/apple-touch-icon.png` and `img/favicon-48.png` (browser and phone icons) and `img/photos/` (the club's own photos from the old site, resized for the web; `-sm` versions are for phones). The old site's two GoDaddy stock photos were not reused.

## Pages

| File | Page |
|---|---|
| `index.html` | Home, in the same order as the old site: welcome, USA Prime, connect with us, photos, Youth/High School/Development, contact band, mission and philosophy, game schedule, subscribe, FAQ, contact |
| `programs.html` | Youth travel (10U–14U), high school (15U–18U), training and clinics |
| `youth.html` | 10U–14U teams: their events and assigned coaches |
| `high-school.html` | High school 15U–18U: their events and assigned coaches |
| `development.html` | Private lessons (coaches who give lessons, with specialties) and clinics |
| `tryouts.html` | 10U-18U Tryout: dates, how tryouts work, what to bring, sign-up form |
| `schedule.html` | All events, filterable by team |
| `coaches.html` | Coaching staff |
| `about.html` | Mission, philosophy, USA Prime affiliation |
| `contact.html` | Phone, location, contact form |
| `admin.html` | Admin dashboard (not linked from the site, hidden from search): messages, schedule and tryout dates, coaches, banner, admin users |

## Everyday updates — use the admin page

Once Supabase is set up (below), go to **`yoursite/admin.html`** and sign in. From there you can:

- **Messages:** read contact messages, tryout sign-ups and newsletter subscribers; mark them read, delete them, or download them as a spreadsheet (CSV).
- **Schedule & Tryouts:** add, edit and delete games, tournaments, clinics and tryouts. Times are Arizona time. Events with type "Tryout" also appear on the Tryout page; each group page (10U–14U, High School, Development) shows events for that team plus club-wide "All" events. Past events drop off the site automatically.
- **Coaches:** add coaches with role, bio and a photo link; tick which pages they appear on (10U–14U, High School, Development), whether they give private lessons, and their specialties.
- **Banner:** change or hide the announcement bar at the top of every page.
- **Admins:** add or remove who can use the admin page.

To look around before Supabase is set up, open `admin.html?demo` (changes stay in your browser only).

`data/site-data.js` holds contact details and the built-in backup content: the site shows it until Supabase is connected, and if Supabase can't be reached. Text that should be found by Google and AI assistants (programs, FAQ, about) is written directly in the HTML pages, so edit those files for that copy.

## Preview locally

```powershell
python -m http.server 8080
```
Then open http://localhost:8080.

## Admin and forms setup (Supabase, free) — one time, about 10 minutes

**Already done for this site:** project `firebirds-az` (https://caildosmenxssvvqquzh.supabase.co), database set up, `js/config.js` filled in, sign-in addresses set for https://rinterdonatos.github.io/firebirds-az/. The steps below are for reference or for setting up a new project.

1. Create a free account at https://supabase.com and click **New project** (any name, e.g. `firebirds`; save the database password somewhere safe; pick the **West US** region).
2. Open **SQL Editor → New query**. Open `supabase/setup.sql` from this folder, change `you@example.com` on the last line to your own email, paste the whole file in and click **Run**.
3. Open **Project Settings → API**. Copy the **Project URL** and the **anon public** key into `js/config.js`. (Never use the `service_role` key on the website.)
4. Open **Authentication → URL Configuration** and set **Site URL** to your site's address (for example `https://yourname.github.io/firebirds-az/`). Add the same address followed by `admin.html` under **Redirect URLs**.
5. Go to `admin.html` on your site, type your email and a password, click **Create account**, confirm the email Supabase sends you, then sign in.

To add another admin: on the **Admins** tab add their email; they then open `admin.html` and click **Create account**. Removing someone from the list takes away their access immediately.

Notes:
- Anyone can send a form, but only people on the admin list can read messages or change content. Those rules are enforced by the database (`supabase/setup.sql`), not just the page.
- Supabase's built-in email (confirmations and password resets) is limited to a few emails per hour. That is fine for a handful of admins; for more, connect an email service under **Authentication → Emails → SMTP Settings**.
- Free Supabase projects pause after a week with no visits. Normal site traffic keeps it awake; if it pauses, click **Restore** in the Supabase dashboard.

## Email alerts for new messages

Already set up in Supabase: the `notify-message` Edge Function (code in `supabase/functions/notify-message/index.ts`) and a Database Webhook named `email_on_new_message` that runs it whenever a form is sent. It emails the alert address through Resend (free, 100 emails a day). To turn it on:

1. Sign up at https://resend.com **using the email address that should receive the alerts** (on the free plan Resend only sends to your own account email until you verify a domain).
2. In Resend, open **API Keys → Create API key** (permission "Sending access") and copy it.
3. In Supabase open **Edge Functions → Secrets** and add two secrets:
   - `RESEND_API_KEY` = the key from Resend
   - `NOTIFY_EMAIL` = the same email you signed up to Resend with
4. Send a test message from the Contact page. The email arrives from "Firebirds Website", and hitting Reply answers the person who wrote in.

Until the secrets are added, messages still save and show on the admin page; only the email is skipped.

## Deploy on GitHub Pages (free)

1. Create a repository on GitHub and push this folder to it.
2. In the repository: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`, then **Save**.
3. The site appears at `https://<your-username>.github.io/<repository-name>/` within a minute or two. To use a custom domain such as `firebirdsaz.org`, enter it under **Settings → Pages → Custom domain** and follow GitHub's DNS instructions.

The empty `.nojekyll` file tells GitHub to serve the files as-is.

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
