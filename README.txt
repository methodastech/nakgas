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
  The three forms send through FormSubmit (formsubmit.co) to navindranr@nakgas.com, on any host:
  the waitlist form (muat-turun.html: name, phone, area, optional email, consent), the contact form
  (hubungi.html) and the dealer form (pengedar.html, with the licence upload).
  1. After upload, send one test entry from the live site. FormSubmit emails navindranr@nakgas.com a
     confirmation link: click it once. Until then the waitlist and contact forms show their error line.
  2. Optional: FormSubmit's confirmation email also gives a random-string address. Put it in place of the
     email in each form's action attribute so the address is not in the page code.
  The waitlist and contact forms send in the background (formsubmit.co/ajax/...) and stay on the page.
  The dealer form is a normal post because of the file upload: FormSubmit shows its spam check, then
  returns to pengedar.html and shows the "received" message.
  Each email arrives as a table with the subject "NakGas waitlist: new sign-up", "NakGas website: new
  message" or "NakGas: new dealer sign-up". The hidden _honey field catches spam bots.
  On localhost the forms run in sample mode and send nothing.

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
