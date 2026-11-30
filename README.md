# Entrance Test Practice: installable app (PWA) + Microsoft Store

## 1. Put it online (free)
GitHub Pages: create a public repo, upload everything in this folder, then
Settings → Pages → Deploy from branch → main / root.
You get https://<you>.github.io/<repo>/ (HTTPS is required).
(Cloudflare Pages or Netlify drag-and-drop work too.)

## 2. Microsoft Store (free for individual developers)
1. Create a developer account: https://storedeveloper.microsoft.com → "Get started for free"
   → Individual developer (personal Microsoft account + ID check, no fee in the new flow).
2. Partner Center → Apps and games → New product → reserve a name.
   Use your OWN name, e.g. "Entrance Test Practice". Don't put "CISIA" or "CEnT-S"
   in the app name; mention CEnT-S only in the description.
3. Partner Center → your app → Product identity: copy Package ID, Publisher ID,
   Publisher display name.
4. https://www.pwabuilder.com → paste your site URL → Package for stores → Windows
   → paste those three values → Generate → download the zip.
5. Partner Center → Start submission: upload the .msixbundle (NOT the .sideload one),
   pricing Free, category Education, age rating questionnaire, screenshots,
   privacy policy URL = https://<your-site>/privacy.html.
   If asked why it needs "runFullTrust": "Needed for PWA Hosted App model, created by pwabuilder.com".
6. Submit. Review usually takes a few days.

Store description, suggested last line:
"Unofficial study tool. Not affiliated with or endorsed by CISIA. All questions are original."

## Updating
Edit pages → if you changed a subject page, run `python3 tools/build_mock.py .`
→ bump VERSION in sw.js → upload. The Store app is a wrapper around your
website, so it updates on its own; no new Store submission is needed unless you change the name or icon.

## Content rules (to stay clear of CISIA)
- Never paste CISIA's questions, passages, figures or answer explanations, even reworded.
- Don't use their logo, the name "CISIA" as branding, or screenshots of their platform.
- Saying the app prepares for the CEnT-S is fine; claiming to be official is not.
