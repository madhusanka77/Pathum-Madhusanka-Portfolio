"use strict";

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function navigation() {
  const header = one(".site-header"),
    menu = one(".menu-toggle"),
    nav = one("#navigation");
  const links = all("a[href^='#']", nav);
  const sections = links.map((link) => one(link.hash));
  function setOpen(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("open", open);
  }
  function update() {
    let current = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= header.offsetHeight + innerHeight * 0.23) current = i;
    });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = links.length - 1;
    links.forEach((link, i) => {
      if (i === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  menu.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setOpen(false);
      menu.focus();
    }
  });
  for (const type of ["pointerdown", "focusin"]) {
    document.addEventListener(type, (event) => {
      if (!header.contains(event.target)) setOpen(false);
    });
  }
  matchMedia("(max-width: 960px)").addEventListener("change", () => setOpen(false));
  header.classList.add("interactive");
  let queued = false;
  function track() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      update();
      queued = false;
    });
  }
  addEventListener("scroll", track, { passive: true });
  addEventListener("resize", track);
  update();
}

// Keep the full accessible label and the space for both lines during deletion.
function typeHeading() {
  const heading = one("#hero-heading");
  heading.innerHTML = heading.innerHTML.trim();
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [],
    letters = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const spans = Array.from(node.textContent, (letter) => {
      const span = document.createElement("span");
      span.className = "letter typed";
      span.textContent = letter;
      return span;
    });
    letters.push(...spans);
    node.replaceWith(...spans);
  }
  let timer,
    count = letters.length,
    deleting = true;
  function step() {
    letters[count - 1]?.classList.remove("cursor");
    if (deleting) letters[--count].classList.remove("typed");
    else letters[count++].classList.add("typed");
    letters[count - 1]?.classList.add("cursor");
    if (count === 0 || count === letters.length) {
      deleting = count > 0;
      timer = setTimeout(step, deleting ? 2450 : 250);
    } else timer = setTimeout(step, deleting ? 56 : 105);
  }
  function reset() {
    clearTimeout(timer);
    count = letters.length;
    deleting = true;
    letters.forEach((letter) => (letter.className = "letter typed"));
    if (!motion.matches && !document.hidden) timer = setTimeout(step, 2450);
  }
  motion.addEventListener("change", reset);
  document.addEventListener("visibilitychange", reset);
  reset();
}

function technologyList() {
  const band = one(".tech-band"),
    pills = one("#tech-pills"),
    toggle = one(".tech-toggle");
  const strip = one(".tech-marquee"),
    track = one(".tech-track"),
    pause = one(".pause");
  const row = document.createElement("div");
  row.className = "tech-row";
  function labels(selector, tag, parent) {
    const names = new Set(all(selector).map((item) => item.textContent.trim()));
    for (const name of names) {
      const label = document.createElement(tag);
      label.textContent = name;
      parent.append(label);
    }
  }
  labels("#skills .tags span", "li", pills);
  labels("#skills .skill-group:not([data-nontechnical]) .tags span", "span", row);
  track.append(row, row.cloneNode(true));
  band.hidden = toggle.hidden = false;
  function speed() {
    if (row.offsetWidth) track.style.animationDuration = Math.max(156, row.offsetWidth / 34) + "s";
  }
  speed();
  if ("ResizeObserver" in window) new ResizeObserver(speed).observe(row);
  toggle.addEventListener("click", () => {
    const expand = pills.hidden;
    pills.hidden = !expand;
    strip.hidden = pause.hidden = expand;
    toggle.setAttribute("aria-expanded", String(expand));
    toggle.textContent = expand ? "Show less" : "See all skills";
    if (!expand) band.scrollIntoView({ block: "nearest" });
  });
  pause.addEventListener("click", () => {
    const paused = track.style.animationPlayState !== "paused";
    track.style.animationPlayState = paused ? "paused" : "running";
    pause.textContent = paused ? "▶" : "Ⅱ";
    pause.title = paused ? "Resume scrolling" : "Pause scrolling";
    pause.setAttribute("aria-label", pause.title);
  });
}

function projectGallery() {
  const gallery = one(".gallery");
  const cards = all(".project-card", gallery);
  const dialog = one("#project-dialog");
  if (typeof dialog.showModal !== "function") return;
  const filters = all(".filter");
  const toggle = one("#project-collection-toggle");
  let expanded = false;
  let opener;
  function showProject(card) {
    const clone = (selector) => one(selector, card).cloneNode(true);
    const title = document.createElement("h2");
    title.id = "dialog-title";
    title.textContent = one("h3", card).textContent;
    const image = clone("img");
    image.loading = "eager";
    image.className = "dialog-image";
    const detail = clone(".project-detail");
    one("#dialog-content").replaceChildren(
      one(".meta", detail),
      title,
      one(".subtitle", detail),
      one(".role", detail),
      image,
      clone(".summary"),
      ...all("h4:not(.subtitle), ul", detail),
      clone(".tags"),
      ...all(".project-links", card).map((links) => links.cloneNode(true)),
    );
    opener = one(".details", card);
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  one(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => opener?.focus({ preventScroll: true }));
  // Keep the original text links for the dialog and the no-JavaScript layout.
  const githubIcon = one('.socials a[href*="github.com"] svg');
  function addActions(card) {
    const links = all(".project-links a[href]", card).filter((link) => link.href.startsWith("https://"));
    if (!links.length) return;
    const actions = document.createElement("div");
    actions.className = "cover-actions";
    for (const link of links) {
      const action = link.cloneNode(false);
      const github = new URL(link.href).hostname === "github.com";
      const icon = (github && githubIcon ? githubIcon : one("svg", link)).cloneNode(true);
      if (!github) {
        one("path", icon).setAttribute("d", "M9 2h5v5m0-5L7 9M6 3H2v11h11v-4");
        icon.setAttribute("stroke-width", "1.35");
        icon.setAttribute("stroke-linejoin", "round");
        icon.setAttribute("stroke-linecap", "round");
      }
      icon.setAttribute("aria-hidden", "true");
      action.title = github ? "GitHub" : "Live demo";
      action.append(icon);
      actions.append(action);
    }
    one(".cover", card).append(actions);
  }
  for (const card of cards) {
    const button = one(".details", card);
    button.textContent = "+";
    button.hidden = false;
    button.setAttribute("aria-controls", dialog.id);
    button.addEventListener("click", () => showProject(card));
    one("h3", card).after(button);
    one(".project-detail", card).hidden = true;
    addActions(card);
  }
  gallery.classList.add("enhanced");
  gallery.tabIndex = -1;
  function filter(category = "all") {
    const matches = cards.filter((card, i) => {
      const selected = category === "all" || card.dataset.categories.split(" ").includes(category);
      card.hidden = !selected || (!expanded && i >= 6);
      return !card.hidden;
    });
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === category)));
    one(".filter-row").hidden = !expanded;
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "Back to Featured Projects" : "View All Projects";
    one("#filter-count").textContent = "Showing " + matches.length + " projects.";
  }
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    expanded = !expanded;
    filter();
    (expanded ? filters[0] : gallery).focus({ preventScroll: true });
    one("#projects").scrollIntoView();
  });
  filters.forEach((button) => button.addEventListener("click", () => filter(button.dataset.filter)));
  filter();
}

function contact() {
  const form = one("#contact-form"),
    copy = one(".copy");
  const email = one(".contact-info a[href^='mailto:']").href.slice(7);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = data.get("message") + "\n\nFrom: " + data.get("name") + "\nEmail: " + data.get("email");
    one("#form-note").textContent = "Your email draft is ready to open. Review it and send from your email app.";
    location.href =
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent("Portfolio enquiry from " + data.get("name")) +
      "&body=" +
      encodeURIComponent(message);
  });
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    const status = one(".copy-status");
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = "Email copied.";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(one(".contact-item strong"));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = "Email selected. Use Copy to save it.";
    }
  });
}

function scrollReveals() {
  if (!("IntersectionObserver" in window) || motion.matches) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("reveal");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08 },
  );
  all(".section-heading,.story,.focus-item,.skill-group,.timeline article,.credential,.contact-layout").forEach(
    (el) => {
      if (el.matches("article"))
        el.style.setProperty("--delay", (Array.from(el.parentNode.children).indexOf(el) % 3) * 100 + "ms");
      observer.observe(el);
    },
  );
}

navigation();
typeHeading();
technologyList();
projectGallery();
contact();
scrollReveals();
