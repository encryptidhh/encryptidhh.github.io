// Honorable Hummingbird site scripts.
// Feature 1: slideshow (home). Feature 2: product filter (products).
// Feature 3: live "open now" status (hours). Feature 4: light/dark theme toggle (every page).
// The header and footer are loaded by HTMLInclude (scripts/HTMLInclude.min.js).
// No classes or ids are used; elements are found with data- attributes
// (Source: MDN, data-* attributes
// https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/Use_data_attributes).

// --- Waiting for the header -------------------------------------------------
// HTMLInclude adds the header after the page loads, so this watches the body
// and runs the callback once the nav has arrived.
// Source: MDN, MutationObserver https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
function whenHeaderLoaded(callback) {
  if (document.querySelector("header nav")) {
    callback();
    return;
  }
  const observer = new MutationObserver(() => {
    if (document.querySelector("header nav")) {
      observer.disconnect();
      callback();
    }
  });
  observer.observe(document.body, { childList: true });
}

// Marks the nav link for the current page so visitors know where they are.
// Source: MDN, aria-current https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current
function markCurrentPage() {
  const currentFile = location.pathname.split("/").pop() || "index.html";
  const link = document.querySelector(`nav a[href="${currentFile}"]`);
  if (link) link.setAttribute("aria-current", "page");
}

// --- Feature 4: light/dark theme toggle --------------------------------------
// The choice is saved in localStorage so it carries across pages; storage can
// be blocked (e.g. private windows), so reads and writes are wrapped in try/catch.
// Sources: MDN, Window.localStorage https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
// MDN, Window.matchMedia https://developer.mozilla.org/en-US/docs/Web/API/Window/matchMedia
const themeStorageKey = "hummingbird-theme";

function readSavedTheme() {
  try {
    return localStorage.getItem(themeStorageKey);
  } catch (error) {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch (error) {
    // Storage unavailable: the theme still changes for this page.
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    toggle.textContent = theme === "dark" ? "Turn the lights on" : "Turn the lights off";
  }
}

function startingTheme() {
  const saved = readSavedTheme();
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// One click listener on the document works even before the header button exists.
// Source: MDN, Element.closest() https://developer.mozilla.org/en-US/docs/Web/API/Element/closest
function initThemeToggle() {
  document.addEventListener("click", (event) => {
    if (!event.target.closest("[data-theme-toggle]")) return;
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  });
}

// --- Feature 1: slideshow (placehold.co images, swap in real photos later) --
const slides = [
  { src: "https://placehold.co/800x450/02020B/FFD60A/png?text=Pendant+Lights", alt: "Placeholder: pendant lights hanging over a workbench", caption: "Pendant lights, approved for kitchens." },
  { src: "https://placehold.co/800x450/02020B/FFD60A/png?text=Workshop+Tools", alt: "Placeholder: hand tools on a pegboard", caption: "Hand tools, ruled fit for the workshop." },
  { src: "https://placehold.co/800x450/02020B/FFD60A/png?text=LED+Bulbs", alt: "Placeholder: a display of LED bulbs", caption: "LED bulbs in every shade of warm." }
];

function initSlideshow() {
  const slideshow = document.querySelector("[data-slideshow]");
  if (!slideshow) return;
  const image = slideshow.querySelector("img");
  const caption = slideshow.querySelector("figcaption");
  let slideIndex = 0;

  function showSlide(newIndex) {
    // Modulo wraps around at both ends of the array.
    slideIndex = (newIndex + slides.length) % slides.length;
    image.src = slides[slideIndex].src;
    image.alt = slides[slideIndex].alt;
    caption.textContent = slides[slideIndex].caption;
  }

  document.querySelector('[data-slide="previous"]').addEventListener("click", () => showSlide(slideIndex - 1));
  document.querySelector('[data-slide="next"]').addEventListener("click", () => showSlide(slideIndex + 1));
}

// --- Feature 2: product filter ---------------------------------------------
// Uses the hidden attribute to show/hide items.
// Source: MDN, hidden https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/hidden
function initProductFilter() {
  const buttons = document.querySelectorAll("[data-filter]");
  const products = document.querySelectorAll("[data-category]");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const chosenCategory = button.dataset.filter;
      buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
      products.forEach((product) => {
        product.hidden = chosenCategory !== "all" && product.dataset.category !== chosenCategory;
      });
    });
  });
}

// --- Feature 3: "open now?" status -----------------------------------------
// Source: MDN, Date.getDay() (0 = Sunday)
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/getDay
// Opening and closing hours in 24-hour time, indexed by day of week.
const openingHours = [null, [7, 18], [7, 18], [7, 18], [7, 18], [7, 18], [8, 16]];

function initOpenStatus() {
  const status = document.querySelector("[data-open-status]");
  if (!status) return;
  const now = new Date();
  const todaysHours = openingHours[now.getDay()];
  const isOpen = todaysHours && now.getHours() >= todaysHours[0] && now.getHours() < todaysHours[1];
  status.textContent = isOpen
    ? "We’re open right now. Come on in!"
    : "We’re closed right now. See the hours below for when we’re back.";
}

// --- Start-up ---------------------------------------------------------------
// The theme is applied straight away so the page doesn't flash the wrong colors.
applyTheme(startingTheme());
initThemeToggle();

document.addEventListener("DOMContentLoaded", () => {
  initSlideshow();
  initProductFilter();
  initOpenStatus();
  whenHeaderLoaded(() => {
    markCurrentPage();
    applyTheme(document.documentElement.getAttribute("data-theme"));
  });
});
