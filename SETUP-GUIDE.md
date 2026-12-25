# Putting the site online + turning on admin mode

About 20 minutes, one time. Every click is listed.

---

## Step 1: Make a GitHub repository (the site's home)

1. Go to **github.com** and sign in.
2. Click **+** (top-right) → **New repository**.
3. **Repository name:** something like `rsr-photography`
   (this becomes part of the web address).
4. Choose **Public**. GitHub Pages is free only for public repositories.
5. Click **Create repository**.

## Step 2: Upload the site

1. On the new repository's page, click **uploading an existing file**
   (or **Add file → Upload files**).
2. Open the unzipped `rsr-site-mk6` folder, select **everything inside it**
   (not the folder itself), and drag it onto the GitHub page.
   - ⚠️ Make sure **`.pages.yml`** goes too. Its name starts with a dot,
     so some file browsers hide it. On Fedora (Dolphin), press
     **Ctrl+H** to show hidden files.
   - The `_data` folder must go too (it holds all the content).
3. Scroll down and click **Commit changes**.

## Step 3: Turn on GitHub Pages (make it live)

1. In the repository, click **Settings** → **Pages** (left side).
2. Under **Build and deployment → Source**, choose **Deploy from a branch**.
3. **Branch:** `main`, folder: `/ (root)` → **Save**.
4. Wait 1–2 minutes and refresh. The address appears at the top, like
   `https://YOUR-USERNAME.github.io/rsr-photography/`

Open it. That's the live site! (The **Actions** tab shows each build;
a green check means it worked.)

## Step 4: Connect the admin page (Pages CMS)

1. Go to **app.pagescms.org** → **Sign in with GitHub**.
2. When asked, allow Pages CMS to access the **rsr-photography** repository.
3. Open the repository. On the left you'll see **Website content**.
   That's every editable photo, text and link, grouped by section.

**Try it:** change the Home headline, click **Save**, wait 1–2 minutes,
then refresh the live site.

## Step 5: Hand it to Ridge

Two options (you can do both):
- **Invite him to the admin page:** Pages CMS can invite collaborators by
  email, so he edits forms without touching GitHub.
- **Give him the whole thing on his birthday:** in the repository,
  **Settings → General → Danger Zone → Transfer ownership** to his
  GitHub account. The live address will change to his username.

## Step 6 (optional): Make the contact form send emails

1. Make a free account at **formspree.io** → create a form.
2. Copy its ID (the code at the end of its address, like `xyzabcd`).
3. Admin page → **Website content → Contact → Formspree form ID** → paste → Save.

---

## Previewing changes on your own computer (optional)

Opening `index.html` directly now shows raw `{{ ... }}` tags, because the
page is a template that GitHub fills in. To see the real page locally:

1. One time, in a terminal: `pip install python-liquid pyyaml`
2. In a terminal inside the site folder: `python preview.py`
   (on Fedora it may be `python3 preview.py`)
3. Your browser opens the site. Save a change, refresh to see it,
   and press **Ctrl+C** in the terminal to stop.

## If something goes wrong

- **Site shows a 404:** wait a few more minutes; check Settings → Pages
  shows the `main` branch and `/ (root)`.
- **A red ✗ in the Actions tab:** click it to see the error, and send it to Claude.
- **Admin page shows no "Website content":** `.pages.yml` probably
  didn't upload (Step 2). Upload it on its own.
