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
  const gallery = one(".gallery"),
    grid = one("#project-grid"),
    viewport = one(".viewport");
  const cards = all(".project-card", grid),
    dialog = one("#project-dialog");
  if (typeof dialog.showModal !== "function") return;
  const controls = one(".controls"),
    dots = one(".dots");
  const prev = one(".prev"),
    next = one(".next"),
    filters = all(".filter");
  const toggle = one("#project-collection-toggle");
  let expanded = false,
    matches = [],
    page = 0,
    size = 1,
    pages = 0;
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
      clone(".project-links"),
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
  for (const card of cards) {
    one(".details", card).hidden = false;
    one(".project-detail", card).hidden = true;
  }
  let swiped = false;
  grid.addEventListener("dragstart", (event) => {
    if (event.target.matches("img")) event.preventDefault();
  });
  grid.addEventListener("click", (event) => {
    if (swiped) {
      event.preventDefault();
      return;
    }
    const trigger = event.target.closest(".details,.cover,h3");
    if (trigger) showProject(trigger.closest(".project-card"));
  });
  // The final page may overlap the preceding page to avoid empty slots.
  function go(index) {
    page = Math.max(0, Math.min(pages - 1, index));
    viewport.scrollLeft = 0;
    const first = Math.max(0, Math.min(page * size, matches.length - size));
    const stride = matches[0].getBoundingClientRect().width + parseFloat(getComputedStyle(grid).columnGap);
    grid.style.transform = "translateX(" + -first * stride + "px)";
    matches.forEach((card, i) => (card.inert = i < first || i >= first + size));
    prev.setAttribute("aria-disabled", String(page === 0));
    next.setAttribute("aria-disabled", String(page === pages - 1));
    const start = Math.max(0, Math.min(page - 2, pages - 5));
    all("button", dots).forEach((dot, i) => {
      dot.hidden = i < start || i >= start + 5;
      if (i === page) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    one("#filter-count").textContent =
      "Showing projects " +
      (first + 1) +
      " to " +
      Math.min(first + size, matches.length) +
      " of " +
      matches.length +
      ".";
  }
  function layout(reset = false) {
    const oldIndex = page * size;
    size = Number(getComputedStyle(gallery).getPropertyValue("--shown"));
    pages = Math.ceil(matches.length / size);
    controls.hidden = pages <= 1;
    dots.replaceChildren();
    for (let i = 0; i < pages; i++) {
      const dot = document.createElement("button");
      dot.setAttribute("aria-label", "Show project page " + (i + 1) + " of " + pages);
      dot.addEventListener("click", () => go(i));
      dots.append(dot);
    }
    go(reset ? 0 : Math.floor(oldIndex / size));
  }
  function filter(category = "all") {
    matches = cards.filter((card, i) => {
      const selected = category === "all" || card.dataset.categories.split(" ").includes(category);
      card.hidden = !selected || (!expanded && i >= 6);
      return !card.hidden;
    });
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === category)));
    one(".filter-row").hidden = !expanded;
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "Back to Featured Projects" : "View All Projects";
    layout(true);
  }
  gallery.classList.add("carousel");
  gallery.setAttribute("role", "region");
  gallery.setAttribute("aria-roledescription", "carousel");
  gallery.setAttribute("aria-label", "Project gallery");
  gallery.tabIndex = 0;
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    expanded = !expanded;
    filter();
    (expanded ? filters[0] : gallery).focus({ preventScroll: true });
    one("#projects").scrollIntoView();
  });
  filters.forEach((button) => button.addEventListener("click", () => filter(button.dataset.filter)));
  prev.addEventListener("click", () => go(page - 1));
  next.addEventListener("click", () => go(page + 1));
  gallery.addEventListener("keydown", (event) => {
    const target = { ArrowLeft: page - 1, ArrowRight: page + 1, Home: 0, End: pages - 1 }[event.key];
    if (typeof target !== "number") return;
    event.preventDefault();
    const cardFocus = grid.contains(document.activeElement);
    go(target);
    if (cardFocus) one(".project-card:not([hidden]):not([inert]) .details", grid).focus({ preventScroll: true });
    else if (dots.contains(event.target)) one("[aria-current]", dots).focus();
  });
  let start;
  viewport.addEventListener("pointerdown", (event) => {
    swiped = false;
    if (event.isPrimary) start = { x: event.clientX, y: event.clientY };
  });
  viewport.addEventListener("pointercancel", () => (start = null));
  viewport.addEventListener("pointerup", (event) => {
    if (!start) return;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped = true;
      go(page + (dx < 0 ? 1 : -1));
      setTimeout(() => (swiped = false), 350);
    }
  });
  filter();
  let width = viewport.clientWidth;
  addEventListener("resize", () => {
    if (viewport.clientWidth !== width) {
      width = viewport.clientWidth;
      layout();
    }
  });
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
