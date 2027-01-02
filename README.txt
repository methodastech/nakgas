NakGas website: files to upload
Built 10 December 2026 by Brand Method for VIN Industries. Static files only: no build step, no server code.

WHAT IS INSIDE
  index.html               Home
  cara-ia-berfungsi.html   How it works
  pengedar.html            For dealers, with the dealer sign up form
  tentang-kami.html        About
  hubungi.html             Contact, with the contact form
  muat-turun.html          Waitlist, with the waitlist form (the app is not in the stores yet)
  privasi.html             Privacy policy
  app.html                 How the app works: the clickable app prototype
  404.html                 Shown for any missing address
  site.css, site.js        Styles and script for every page
  gl3d.js, map-gl.js       The 3D cylinders and the live map
  assets/, img/, vid/      Shared code, logos, app screens, photos and the hero videos
  _headers, robots.txt     Netlify headers and the crawler rule (see SEARCH ENGINES)

Every page is English first with a Bahasa Melayu switch in the header. Keep the folder structure as it is.
File names are case sensitive on most hosts.

HOW TO UPLOAD
  Netlify: drag the unzipped folder onto app.netlify.com/drop, or create a site from a folder or repository with
  no build command and the publish directory set to the root.
  Any other static host: upload everything to the web root. _headers is read by Netlify and Cloudflare Pages only;
  on other hosts set the same headers in the server config if you need them.

FORMS
  Since 2 Jan 2027 all three forms send to the NakGas API (https://api.nakgas.com), not FormSubmit, which
  went offline at the end of December 2026. Nobody has to confirm anything by email.
  - Dealer form (pengedar.html, with the licence upload): saved in the admin portal (admin.nakgas.com,
    Suppliers) for review, then the API emails a short notice with a link to the portal. dealer-form.js.
  - Waitlist (muat-turun.html) and contact (hubungi.html): the API emails the details to the team. Replying
    to a contact email goes straight to the person who wrote. Nothing is stored for these two.
  The emails go out from the mailbox set on the API (SMTP_* settings, password in Key Vault) to the
  addresses in DEALER_ALERT_TO and FORMS_ALERT_TO. Changing who gets them is an API setting, not a website change.
  The API only answers forms sent from www.nakgas.com and nakgas.com. A failed send shows the form's error line,
  never a false "received". On a local preview the forms are only checked and nothing is sent.

SEARCH ENGINES
  Open to search engines (10 Dec 2026): robots.txt allows every crawler and _headers no longer sends noindex.
  Only 404.html and app.html keep a noindex tag. After the domain is live, add it to Google Search Console.

OUTSIDE SERVICES THE PAGES LOAD (no keys needed)
  Google Fonts (Inter, Plus Jakarta Sans)
  Three.js 0.165.0 and MapLibre GL 4.7.1 from cdn.jsdelivr.net
  OpenFreeMap vector tiles for the map, OpenStreetMap data, credited on the map
  Two photos from images.unsplash.com (Unsplash licence, credited in the footer)

STILL TO CONFIRM BEFORE LAUNCH
  The App Store and Google Play links: until the apps are live, every store button is a Join the waitlist button.
  On launch day the builder brings the store buttons and the Download page back (stores_old, download_old).
  The company name and SSM number (the footer says "(c) 2026 NakGas" until Navin confirms them), the registered
  address, the data protection officer and retention periods on the Privacy page (its draft note stays until a
  legal review). The domain.
