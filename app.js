"use strict";

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const motion = matchMedia("(prefers-reduced-motion: reduce)");

function themeSwitch() {
  const root = document.documentElement;
  const control = one(".theme-switch");
  const themeColor = one('meta[name="theme-color"]');
  const key = "pathum-portfolio-theme";
  function apply(value) {
    const dark = value === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    control.setAttribute("aria-checked", String(dark));
    themeColor.content = dark ? "#101b2b" : "#fefafa";
  }
  apply(root.dataset.theme);
  control.hidden = false;
  control.addEventListener("click", () => {
    apply(root.dataset.theme === "dark" ? "light" : "dark");
    try {
      localStorage.setItem(key, root.dataset.theme);
    } catch { /* Storage may be unavailable in local previews. */ }
  });
  window.addEventListener("storage", (e) => {
    if (e.key === key || e.key === null) apply(e.newValue);
  });
}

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

function projectGallery() {
  const gallery = one(".gallery");
  const cards = all(".project-card", gallery);
  const dialog = one("#project-dialog");
  if (typeof dialog.showModal !== "function") return;
  const filters = all(".filter");
  const toggle = one("#project-collection-toggle");
  let expanded = false;
  let opener;
  function showProject(card, back, source) {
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
    if (back) {
      one("#dialog-content").prepend(back);
      back.focus({ preventScroll: true });
    } else {
      opener = source || one(".details", card);
      dialog.showModal();
    }
    dialog.scrollTop = 0;
  }
  one(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => opener?.focus({ preventScroll: true }));
  // Keep the original text links for the dialog and the no-JavaScript layout.
  // Derive matches from every project, including cards outside the current filter.
  // data-tools stores additional technologies documented in the project repositories.
  const aliases = new Map([
    ["Java 21", "Java"], ["Express.js", "Express"], ["Shiny", "R Shiny"],
    ["AWS EC2", "AWS"], ["Netlify Functions", "Netlify"], ["Netlify Blobs", "Netlify"]
  ]);
  const projectsByTool = new Map();
  for (const card of cards) {
    const stack = new Set(all(".tags span", card).map(tag => {
      const name = tag.textContent.trim();
      return aliases.get(name) || name;
    }));
    if (card.dataset.tools) card.dataset.tools.split("|").forEach(name => stack.add(name));
    for (const link of all(".project-links a[href]", card)) {
      const host = new URL(link.href).hostname;
      if (host === "github.com") stack.add("GitHub");
      if (host.endsWith(".vercel.app")) stack.add("Vercel");
      if (host.endsWith(".streamlit.app")) stack.add("Streamlit Community Cloud");
      if (host.endsWith(".connect.posit.cloud")) stack.add("Posit Connect Cloud");
    }
    if (stack.has("GitHub Actions")) stack.add("GitHub");
    if (stack.has("GitHub")) stack.add("Git");
    for (const name of stack) {
      if (!projectsByTool.has(name)) projectsByTool.set(name, []);
      projectsByTool.get(name).push(card);
    }
  }
  const element = (tag, className, text) => {
    const el = document.createElement(tag);
    el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const countText = n => n === 1 ? "1 project" : n + " projects";
  function showTool(name, matches, trigger, returnIndex) {
    const heading = element("h2", "tool-heading", name);
    heading.id = "dialog-title";
    const list = element("ul", "tool-results");
    for (const [index, card] of matches.entries()) {
      const row = element("li", "tool-result");
      const open = element("button", "tool-result-open");
      open.type = "button";
      const title = one("h3", card).textContent.trim();
      open.setAttribute("aria-label", "View details for " + title);
      const image = one(".cover img", card).cloneNode(false);
      image.alt = "";
      image.loading = "eager";
      const info = element("span", "tool-result-info");
      info.append(element("strong", "", title),
        element("span", "", one(".project-detail .subtitle", card).textContent.trim()));
      open.append(image, info, element("span", "tool-chevron", "›"));
      open.addEventListener("click", () => {
        const back = element("button", "tool-back", "← " + name + " projects");
        back.type = "button";
        back.addEventListener("click", () => showTool(name, matches, trigger, index));
        showProject(card, back);
      });
      const links = element("div", "tool-result-links");
      for (const link of all(".project-links a[href]", card)) {
        const a = link.cloneNode(false);
        const label = new URL(link.href).hostname === "github.com" ? "GitHub" : "Live demo";
        a.textContent = label;
        a.setAttribute("aria-label", title + " — " + label);
        links.append(a);
      }
      row.append(open, links);
      list.append(row);
    }
    opener = trigger;
    one("#dialog-content").replaceChildren(element("p", "meta", countText(matches.length)), heading, list);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    if (returnIndex !== undefined) {
      const button = all(".tool-result-open", list)[returnIndex];
      button.focus({ preventScroll: true });
      button.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }
  for (const tile of all("#skills .tool-tile")) {
    const name = one("span", tile).textContent.trim();
    const matches = projectsByTool.get(name);
    if (!matches) continue;
    const trigger = element("button", "tool-open", countText(matches.length));
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", dialog.id);
    trigger.setAttribute("aria-label", name + " · " + countText(matches.length));
    trigger.addEventListener("click", () => showTool(name, matches, trigger));
    tile.classList.add("has-projects");
    tile.append(trigger);
  }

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
  // Footer shortcuts open the same details, even when a project filter is active.
  for (const link of all("[data-footer-project]")) {
    const card = document.getElementById(link.hash.slice(1));
    if (!card) continue;
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", dialog.id);
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showProject(card, null, link);
    });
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
  all(".section-heading,.story,.focus-item,.tool-tile,.timeline article,.credential,.contact-layout").forEach(
    (el) => {
      if (el.matches("article"))
        el.style.setProperty("--delay", (Array.from(el.parentNode.children).indexOf(el) % 3) * 100 + "ms");
      observer.observe(el);
    },
  );
}

function educationLights() {
  const map = one(".education-map");
  if (!map) return;
  const pins = all(".edu-pin", map);
  let active = null;
  function light(pin) {
    if (active === pin) return;
    active = pin;
    for (const item of pins) {
      const on = item === pin;
      item.classList.toggle("is-lit", on);
      document.getElementById(item.getAttribute("aria-controls")).classList.toggle("is-lit", on);
    }
  }
  for (const pin of pins) {
    pin.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "touch") light(pin);
    });
    pin.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "touch" && active === pin) light(null);
    });
    pin.addEventListener("focus", () => {
      if (pin.matches(":focus-visible")) light(pin);
    });
    pin.addEventListener("blur", () => {
      if (active === pin) light(null);
    });
    pin.addEventListener("click", (event) => {
      if (event.pointerType === "mouse") light(pin);
      else light(active === pin ? null : pin);
    });
  }
  document.addEventListener("pointerdown", (event) => {
    if (active && !event.target.closest(".edu-pin")) light(null);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") light(null);
  });
}

function skillsTree() {
  const tree = one("#skills-tree");
  if (!tree) return;

  const view = one("#tree-viewport");
  const zoom = one("#tree-zoom");
  const toggle = one("#tree-toggle");
  const small = matchMedia("(max-width: 960px)");
  function setZoom(on) {
    view.classList.toggle("is-zoomed", on);
    zoom.setAttribute("aria-pressed", String(on));
    zoom.title = on ? "Fit tree to screen" : "Zoom in";
    if (on) {
      view.tabIndex = 0;
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
    } else {
      view.removeAttribute("tabindex");
      view.scrollLeft = 0;
    }
  }
  zoom.addEventListener("click", () => setZoom(!view.classList.contains("is-zoomed")));
  small.addEventListener("change", () => setZoom(false));
  zoom.hidden = false;

  if (!tree.pauseAnimations) return;
  let paused = false;
  let visible = !("IntersectionObserver" in window);
  function sync() {
    if (paused || motion.matches || !visible || document.hidden) tree.pauseAnimations();
    else tree.unpauseAnimations();
  }
  tree.pauseAnimations();
  tree.setCurrentTime(0);
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.title = paused ? "Resume animation" : "Pause animation";
    sync();
  });
  motion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(view);
  }
  sync();
}

function footerClock() {
  const clock = one(".footer-time");
  const time = one("time", clock);
  const format = new Intl.DateTimeFormat("en-US", {
    hour: "numeric", minute: "2-digit", timeZone: "Asia/Colombo"
  });
  function update() {
    const now = new Date();
    time.dateTime = now.toISOString();
    time.textContent = format.format(now);
  }
  update();
  clock.hidden = false;
  setInterval(update, 30000);
}

themeSwitch();
skillsTree();
educationLights();
navigation();
typeHeading();
projectGallery();
contact();
scrollReveals();
footerClock();
