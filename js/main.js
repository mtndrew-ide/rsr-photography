// =====================================================================
// RSR PHOTOGRAPHY: main.js
// ---------------------------------------------------------------------
// This file controls how things BEHAVE: what happens when you click,
// scroll, or send the form. (Looks are in css/style.css; words and
// photos are in index.html.)
//
// HOW TO READ JAVASCRIPT
//   // ...                    A comment. The browser ignores it.
//   const menu = ...;         Gives something a name so we can use it later.
//   document.querySelector(".nav-list")
//                             Finds the first thing in index.html with
//                             class="nav-list" (same naming as CSS).
//   x.addEventListener("click", () => { ... })
//                             "When x is clicked, run the code in { }."
//   x.classList.add("open")   Adds a class, which switches on the CSS
//                             rule for it (e.g. .nav-list.open).
//   if (something) { ... }    Only runs the code if something is true.
//
// The file has 7 parts:
//   1. Phone menu (☰)
//   2. Underline that follows your scrolling
//   3. Green header bar
//   4. Portfolio category filters
//   5. Full-screen photo viewer
//   6. "Book a session" buttons
//   7. Contact form
// =====================================================================


// =====================================================================
// 1. PHONE MENU (☰)
// =====================================================================

// Find the ☰ button and the list of links in the HTML
const toggle = document.querySelector(".menu-toggle");
const menu = document.querySelector(".nav-list");

// Only run this if both were found (protects against typos in the HTML)
if (toggle && menu) {

  // When ☰ is tapped: open the menu if it's closed, close it if it's open
  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");   // adds/removes "open"; CSS shows/hides the menu
    toggle.setAttribute("aria-expanded", String(isOpen));                  // tells screen readers
    toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu"); // what the button says to them
  });

  // When any menu link is tapped, close the menu so you can see where you landed
  menu.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    })
  );
}


// =====================================================================
// 2. UNDERLINE FOLLOWS THE SECTION YOU'RE LOOKING AT
//    The CSS draws the underline under whichever link has
//    "aria-current". This code moves "aria-current" as you scroll.
// =====================================================================

// All the menu links (Home, About, Services, Portfolio, Contact)
const navLinks = Array.from(document.querySelectorAll(".nav-list a"));

// The section each link points to (href="#about" → the section with id="about")
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);   // skips any link whose section doesn't exist

// Puts the underline on the link for the given section, and removes it from the others
function markCurrent(id) {
  navLinks.forEach((link) => {
    if (link.getAttribute("href") === "#" + id) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}

// Works out which section you're looking at.
// Imagine a line one-third of the way down the screen: the current
// section is the last one whose top has scrolled up past that line.
// (Change 0.33 to move the line: smaller = higher up the screen.)
function updateCurrent() {
  const line = window.innerHeight * 0.33;
  let currentId = sections.length ? sections[0].id : null;
  sections.forEach((s) => {
    if (s.getBoundingClientRect().top <= line) currentId = s.id;
  });

  // At the very bottom of the page, always underline the last section
  // (Contact), since it may be too short to reach the line.
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom && sections.length) currentId = sections[sections.length - 1].id;

  if (currentId) markCurrent(currentId);
}

// Re-check whenever the page scrolls or the window is resized.
// requestAnimationFrame waits for the next screen refresh, so this
// runs at most once per frame and scrolling stays smooth.
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { updateCurrent(); ticking = false; });
}
window.addEventListener("scroll", onScroll, { passive: true });   // "passive" keeps scrolling smooth
window.addEventListener("resize", onScroll);
updateCurrent();   // run once when the page first loads


// =====================================================================
// 3. GREEN HEADER BAR
//    Hidden while the Home photo is under the header; appears once
//    you scroll past it.
// =====================================================================
const header = document.querySelector(".site-header");
const hero = document.querySelector(".hero");   // the Home section

if (header && hero) {
  new IntersectionObserver(
    // When Home is no longer under the header, add the "bar" class (CSS makes it green)
    ([entry]) => header.classList.toggle("bar", !entry.isIntersecting),
    // -90px: ignore the top 90px of the screen (roughly the header's height),
    // so the bar appears as soon as Home is fully behind the header
    { rootMargin: "-90px 0px 0px 0px" }
  ).observe(hero);
}


// =====================================================================
// 4. PORTFOLIO CATEGORY FILTERS
//    Clicking "Wildlife" (etc.) hides every photo that isn't in that
//    category. "All" shows everything. Each photo's category is in its
//    data-cat="..." and each button's in data-filter="..." (index.html).
// =====================================================================

// Every photo on the wall
const items = Array.from(document.querySelectorAll(".gallery-item"));
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

filterButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    const chosen = btn.dataset.filter;   // "all", or e.g. "cat-2"

    // Highlight the clicked button, un-highlight the others
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));

    // Show or hide each photo
    items.forEach((item) => {
      const show = chosen === "all" || item.dataset.cat === chosen;
      item.hidden = !show;
      // Replay the fade-in on the photos that are showing
      item.classList.remove("fade-in");
      if (show) { void item.offsetWidth; item.classList.add("fade-in"); }
    });
  })
);


// =====================================================================
// 5. FULL-SCREEN PHOTO VIEWER ("lightbox")
//    Click a portfolio photo to open it big. Arrows, keyboard and
//    swiping move between photos, but only the photos currently
//    showing (so if "Ocean" is selected, it flips through Ocean only).
// =====================================================================
const lightbox = document.querySelector(".lightbox");

if (items.length && lightbox) {
  const bigImg = lightbox.querySelector("img");          // the big photo
  const caption = lightbox.querySelector("figcaption");  // the "3 / 14" counter
  let showing = items;      // the photos the viewer flips through
  let current = 0;          // which of those is showing (0 = the first one)
  let lastFocused = null;   // what was selected before opening, to go back to it

  // Show photo number "index" in the viewer
  function show(index) {
    // Wraps around: going past the last photo returns to the first, and vice versa
    current = (index + showing.length) % showing.length;
    const thumb = showing[current].querySelector("img");
    bigImg.src = thumb.src;   // same file as the small one
    bigImg.alt = thumb.alt;
    caption.textContent = `${current + 1} / ${showing.length}`;   // e.g. "3 / 14"
  }

  // Open the viewer on the photo that was clicked
  function open(item) {
    lastFocused = document.activeElement;
    showing = items.filter((i) => !i.hidden);   // only photos in the current category
    show(showing.indexOf(item));
    lightbox.hidden = false;                    // un-hide it
    document.body.style.overflow = "hidden";    // stop the page scrolling behind it
    lightbox.querySelector(".lb-close").focus(); // keyboard users start on the ✕ button
  }

  // Close the viewer
  function close() {
    lightbox.hidden = true;
    document.body.style.overflow = "";          // allow scrolling again
    if (lastFocused) lastFocused.focus();       // go back to the photo that was clicked
  }

  // Clicking a photo opens the viewer on it
  items.forEach((item) => item.addEventListener("click", () => open(item)));

  // The ✕, ‹ and › buttons
  lightbox.querySelector(".lb-close").addEventListener("click", close);
  lightbox.querySelector(".lb-prev").addEventListener("click", () => show(current - 1));
  lightbox.querySelector(".lb-next").addEventListener("click", () => show(current + 1));

  // Clicking the dark area around the photo closes the viewer
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });

  // Keyboard: Esc closes, ← and → move between photos
  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;   // ignore keys when the viewer isn't open
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  // Phones: swipe left for the next photo, right for the previous one
  let startX = null;   // where the finger first touched
  lightbox.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;    // how far the finger moved sideways
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1)); // only counts if it moved 50px+
    startX = null;
  });
}


// =====================================================================
// 6. "BOOK A SESSION" BUTTONS (Services section)
//    Each button jumps down to the Contact form (because its link is
//    href="#contact") and writes a starter message naming the package,
//    e.g. "Hi! I'd like to book the Casual Package." Which package is
//    read from data-package="..." on the button in index.html.
// =====================================================================
const messageBox = document.querySelector("#message");
const starter = "Hi! I'd like to book the ";   // beginning of the starter message

document.querySelectorAll(".svc-book").forEach((btn) =>
  btn.addEventListener("click", () => {
    if (!messageBox) return;
    // Only fill it in if the box is empty or still has an earlier starter
    // message, so we never erase something the visitor already typed
    if (messageBox.value.trim() === "" || messageBox.value.startsWith(starter)) {
      messageBox.value = starter + btn.dataset.package + ".";
    }
  })
);


// =====================================================================
// 7. CONTACT FORM
//    Checks the form is filled in, then sends it through Formspree,
//    a free service that emails form messages to you.
//
//    TO TURN IT ON:
//      1. Make a free account at formspree.io and create a form.
//      2. It gives you a form ID (looks like "xyzabcd").
//      3. Paste it into "Formspree form ID" on the admin page
//         (or contact → formspree_id in _data/site.yml).
// =====================================================================
const form = document.querySelector(".contact-form");

if (form) {
  const status = form.querySelector(".form-status");   // the message line under the button
  const button = form.querySelector(".send-btn");

  // Shows a message under the button. kind = "ok" (green) or "error" (red)
  function setStatus(text, kind) {
    status.textContent = text;
    status.className = "form-status" + (kind ? " " + kind : "");
  }

  // Runs when "Send message" is clicked (or Enter is pressed in a box)
  form.addEventListener("submit", async (e) => {
    e.preventDefault();          // stop the browser's default behavior (reloading the page)
    form.classList.add("tried"); // from now on, CSS outlines problem fields in red

    // Check required fields and the email format
    if (!form.checkValidity()) {
      setStatus("Please fill in your name, a valid email, and a message.", "error");
      const firstBad = form.querySelector(":invalid");
      if (firstBad) firstBad.focus();   // put the cursor in the first problem field
      return;                            // stop here; don't send
    }

    // Not connected to Formspree yet? Say so instead of pretending to send.
    const id = form.dataset.formspreeId;   // reads data-formspree-id from the HTML
    if (!id || id === "YOUR_FORM_ID") {
      setStatus("The form isn't connected to an inbox yet. Add the Formspree form ID on the admin page.", "error");
      return;
    }

    // Send it
    button.disabled = true;   // prevent double-clicking while sending
    setStatus("Sending…");
    try {
      const res = await fetch(`https://formspree.io/f/${id}`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),   // packs up everything typed into the form
      });
      if (!res.ok) throw new Error("Bad response");   // Formspree said something went wrong
      form.reset();                                   // clear the boxes
      form.classList.remove("tried");
      setStatus("Thanks! Your message was sent.", "ok");
    } catch {
      // No internet, Formspree down, etc.
      setStatus("Something went wrong. Please try again, or reach out on Instagram.", "error");
    } finally {
      button.disabled = false;   // re-enable the button either way
    }
  });
}
