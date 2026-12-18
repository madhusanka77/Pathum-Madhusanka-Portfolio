"use strict";

// Animate the hero heading in both directions: type left → right, then erase right → left.
function animateHeroHeading() {
  const heading = document.getElementById("hero-heading");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!heading || reducedMotion.matches) return;

  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  const characters = [];
  for (const node of nodes) {
    const fragment = document.createDocumentFragment();
    for (const letter of node.textContent) {
      const char = document.createElement("span");
      char.className = "typing-char is-untyped";
      char.textContent = letter;
      fragment.append(char);
      characters.push(char);
    }
    node.replaceWith(fragment);
  }

  const typingSpeed = 120;
  const deletingSpeed = 90;
  const startDelay = 220;
  const turnDelay = 700;
  const restartDelay = 380;
  let visibleCount = 0;
  let direction = 1;

  function clearCursor() {
    characters.forEach(char => char.removeAttribute("data-typing-cursor"));
  }

  function showAllCharacters() {
    characters.forEach(char => {
      char.classList.remove("is-untyped");
      char.removeAttribute("data-typing-cursor");
    });
  }

  function placeCursor() {
    clearCursor();
    if (!characters.length) return;

    if (direction === 1) {
      const target = characters[visibleCount] || characters[characters.length - 1];
      target.setAttribute("data-typing-cursor", "start");
      return;
    }

    if (visibleCount > 0) {
      characters[visibleCount - 1].setAttribute("data-typing-cursor", "end");
      return;
    }

    characters[0].setAttribute("data-typing-cursor", "start");
  }

  function step() {
    if (reducedMotion.matches) {
      showAllCharacters();
      return;
    }

    if (direction === 1) {
      if (visibleCount < characters.length) {
        characters[visibleCount].classList.remove("is-untyped");
        visibleCount++;
        placeCursor();
        window.setTimeout(step, typingSpeed);
        return;
      }
      direction = -1;
      placeCursor();
      window.setTimeout(step, turnDelay);
      return;
    }

    if (visibleCount > 0) {
      characters[visibleCount - 1].classList.add("is-untyped");
      visibleCount--;
      placeCursor();
      window.setTimeout(step, deletingSpeed);
      return;
    }

    direction = 1;
    placeCursor();
    window.setTimeout(step, restartDelay);
  }

  placeCursor();
  window.setTimeout(step, startDelay);
}
animateHeroHeading();

const projects = [
  {
    "id": "oceanlens",
    "title": "OceanLens",
    "subtitle": "Ocean Activity Intelligence Platform",
    "date": "Dec 2026",
    "type": "Individual project",
    "role": "Geospatial analytics, machine learning, full-stack engineering & DevOps",
    "categories": [
      "ai",
      "fullstack"
    ],
    "summary": "I built an ocean activity intelligence platform focused on Sri Lanka, combining fishing activity exploration, marine environmental analytics, interactive maps and machine learning tools.",
    "details": [
      "Developed interactive geospatial dashboards for exploring fishing activity and marine environmental conditions around Sri Lanka.",
      "Integrated historical analytics, marine weather exploration, machine learning experiments and optimization tools.",
      "Built a React and TypeScript frontend with a Python backend, PostgreSQL, Docker Compose and automated GitHub Actions workflows.",
      "Published a Vercel showcase and a GitHub repository. The full local stack provides backend and database functionality."
    ],
    "tags": [
      "Python",
      "React",
      "TypeScript",
      "FastAPI",
      "PostgreSQL",
      "Machine Learning",
      "Geospatial Analytics",
      "Docker",
      "GitHub Actions",
      "Vercel"
    ],
    "cover": "assets/projects/oceanlens.webp",
    "liveUrl": "https://ocean-lens-platform.vercel.app/",
    "url": "https://github.com/madhusanka77/OceanLens-Platform",
    "button": "View GitHub repository"
  },
 {
   "id": "ipo-lens",
   "title": "IPO Lens",
   "subtitle": "AI-Powered IPO Analytics & Research Platform",
   "date": "Dec 2026",
   "type": "Individual project",
   "role": "Machine learning, explainable AI, full-stack engineering & DevOps",
   "categories": ["ai", "fullstack"],
   "summary": "I built an interactive IPO research platform combining machine learning, explainable AI and market analytics. The public demo uses fictional data and precomputed model results for educational purposes.",
   "details": [
     "Compared Logistic Regression, Random Forest, XGBoost and an artificial neural network using chronological data splits and balanced accuracy for model selection.",
     "Implemented feature importance, permutation importance and individual Shapley explanations to interpret model classifications.",
     "Built a six-page React dashboard, FastAPI REST API and PostgreSQL database, with Docker Compose and automated GitHub Actions testing.",
     "Deployed a static Vercel showcase with 319 fictional IPO records, 64 precomputed classifications and 64 explanations. The live API and database run locally; this demo is not investment guidance."
   ],
   "tags": ["Python", "React", "FastAPI", "PostgreSQL", "Scikit-learn", "Explainable AI", "TensorFlow", "Keras", "Random Forest", "Docker", "GitHub Actions", "Vercel"],
   "cover": "assets/projects/ipo-lens.webp",
   "liveUrl": "https://ipo-lens-demo-lr9t.vercel.app/#/"
 },
 {
   "id": "deployx",
   "title": "DeployX",
   "subtitle": "Automated Cloud Deployment & CI/CD Platform",
   "date": "Nov 2026",
   "type": "Individual project",
   "role": "Full-stack engineering, cloud deployment & DevOps automation",
   "categories": ["fullstack", "mobile"],
   "summary": "I built a cloud deployment workspace that connects GitHub repositories, runs Docker-based builds, validates CI/CD pipelines with Jenkins and publishes static websites to Cloudflare Pages.",
   "details": [
     "Developed a React and Express workspace with GitHub authentication, repository import, project configuration and PostgreSQL-backed deployment history.",
     "Implemented Docker-based builds for trusted static and React/Vite projects, GitHub webhook-triggered automation and Jenkins validation before automated publishing to Cloudflare Pages.",
     "Added verified production version rollback, build and publication logs, deployment analytics and backend performance monitoring.",
     "Released v1.0.0 on GitHub and hosted a read-only public showcase on Cloudflare Pages. The functional backend and build workers run locally; showcase metrics are sample data."
   ],
   "tags": ["React", "Node.js", "PostgreSQL", "Docker", "Jenkins", "CI/CD", "Express.js", "GitHub API", "Cloudflare Pages", "REST APIs", "DevOps", "Webhooks"],
   "cover": "assets/projects/deployx.webp",
   "liveUrl": "https://deployx-showcase.pages.dev/",
   "url": "https://github.com/madhusanka77/DeployX",
   "button": "View GitHub repository"
 },
 {
   "id": "agrovision",
   "title": "AgroVision AI",
   "subtitle": "Intelligent Plant Disease Detection & Explainable AI",
   "date": "Nov 2026",
   "type": "Individual project",
   "role": "Deep learning, computer vision, explainable AI & dashboard development",
   "categories": ["ai"],
   "summary": "I built a deep learning dashboard that classifies plant leaf diseases, explains predictions with Grad-CAM, and provides crop management guidance and downloadable PDF reports.",
   "details": [
     "Prepared a 4,652-image PlantVillage subset covering 10 healthy and disease classes across tomato, potato and bell pepper, with data augmentation, class weighting and leaf-group leakage checks.",
     "Trained and fine-tuned MobileNetV2 and EfficientNetB0 using transfer learning. Selected EfficientNetB0 based on validation loss; it achieved 91.80% accuracy and 91.89% macro F1-score on 707 held-out test images.",
     "Implemented Grad-CAM heatmaps, class probability analysis, model comparison charts and confusion matrices to help interpret predictions.",
     "Built and deployed a Streamlit application with a disease library, treatment and prevention guidance, and downloadable PDF analysis reports. Real-world field-image performance requires further validation."
   ],
   "tags": ["Python", "TensorFlow", "Keras", "Computer Vision", "Deep Learning", "Grad-CAM", "EfficientNetB0", "MobileNetV2", "Transfer Learning", "Streamlit", "Plotly", "ReportLab"],
   "cover": "assets/projects/agrovision.webp",
   "liveUrl": "https://agrovision-ai-7.streamlit.app/",
   "url": "https://github.com/madhusanka77/AgroVision-AI",
   "button": "View GitHub repository"
 },
 {
   "id": "energywise",
   "title": "EnergyWise AI",
   "subtitle": "Intelligent Building Energy Analytics & Optimization System",
   "date": "2026",
   "type": "Individual project",
   "role": "Energy analytics, regression modeling and dashboard development",
   "categories": ["ai"],
   "summary": "I built an R Shiny dashboard to predict how much heating and cooling a building needs. Users can change design inputs, compare the predictions and rank building designs.",
   "details": [
     "Built a machine learning pipeline using 768 simulated building configurations to predict heating and cooling loads.",
     "Explored relationships between design features and energy loads using hypothesis tests, ANOVA, correlation analysis and principal component analysis (PCA).",
     "Trained and evaluated 12 models across six regression algorithms using grouped cross-validation and hyperparameter tuning.",
     "Deployed a dashboard on Posit Connect Cloud with 21 visualizations, model explanations, what-if simulations, bulk predictions and weighted design rankings."
   ],
   "tags": ["R", "Shiny", "ggplot2", "Plotly", "Random Forest", "XGBoost", "dplyr", "glmnet", "PCA"],
   "liveUrl": "https://01a21c4e-cd7a-35ee-4f51-074caae3c925.share.connect.posit.cloud/",
   "url": "https://github.com/madhusanka77/EnergyWise-AI",
   "button": "View GitHub repository"
 },
 {
   id: "cardiopredict",
   title: "CardioPredict AI",
   subtitle: "Heart Disease Prediction System",
   date: "2026",
   type: "Individual project",
   role: "Machine learning, model evaluation & explainable AI",
   categories: ["ai"],
   summary: "I built a Streamlit dashboard to explore heart disease predictions. It compares classification models and uses SHAP to show how individual features contribute to a prediction.",
   details: [
     "Built an end-to-end pipeline for data preprocessing, feature engineering and feature selection.",
     "Compared Logistic Regression, Random Forest and SVM using stratified 5-fold cross-validation. Logistic Regression achieved 88.52% accuracy and 92.86% recall on the test set.",
     "Integrated SHAP to visualize global feature importance and explain individual predictions.",
     "Built an interactive prediction and model analytics dashboard and deployed it on Streamlit Community Cloud."
   ],
   tags: ["Python", "Scikit-learn", "SHAP", "Streamlit", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
   cover: "assets/projects/CardioPredict AI Dashboard.png",
   liveUrl: "https://cardiopredict-ai-777.streamlit.app/",
   url: "https://github.com/madhusanka77/CardioPredict-AI",
   button: "View GitHub repository"
 },
 {id:"eliteauto",title:"EliteAuto",subtitle:"AI-powered dealership management",date:"2026",type:"Individual project",role:"AI, machine learning & full-stack development",categories:["ai","fullstack"],summary:"I built a dealership app that estimates used-car prices from vehicle features. A Python service runs the Random Forest model and sends its estimate to the web app.",details:["Developed and integrated a Random Forest regression model with Python, Pandas and Scikit-learn to estimate vehicle market prices from vehicle attributes.","Built a dedicated Flask AI microservice for model inference and Gemini-powered negotiation, intent analysis and lead scoring.","Extracted structured vehicle information from unstructured advertisements; implemented inventory valuation analytics and PDF brochure generation."],tags:["Python","Scikit-learn","Pandas","Flask","Gemini 2.5 Flash","Java","Spring Boot","React","MySQL","ReportLab"],url:"https://github.com/madhusanka77/EliteAuto-AI-System",button:"View source"},
 {id:"medisafe",title:"MediSafe AI",subtitle:"AI pharmacy & clinical assistant",date:"Nov 2026",type:"Individual project",role:"Generative AI & document processing",categories:["ai","fullstack"],summary:"I built a chatbot that answers questions in Sinhala and English. It supports voice input and lets users ask questions about an uploaded PDF.",details:["Integrated the Google Gemini large language model with a React and Spring Boot application.","Implemented English and Sinhala natural language conversations, voice-based input, and AI-assisted PDF report analysis.","Created exportable conversation records for structured information management."],tags:["Java","Spring Boot","React","Gemini API","REST APIs","NLP","Generative AI"],url:"https://github.com/madhusanka77/medisafe-ai-chatbot",button:"View source"},
 {id:"ridelink",title:"RideLink",subtitle:"Microservices ride-sharing system",date:"2026",type:"Group project · 4 members",role:"My contribution: Account Service",categories:["fullstack"],summary:"I built the account service for our ride-sharing project. It handles registration, sign-in and role-based access for the other services.",details:["Developed the Account Service microservice for registration, authentication and user account management.","Implemented JWT-based authentication, role-based access control, REST APIs and MongoDB persistence.","Worked with independent service boundaries and inter-service integration, using feature branches and pull requests."],tags:["Java 21","Spring Boot","Spring Security","MongoDB","JWT","REST APIs","Swagger/OpenAPI","Git"],url:"https://github.com/SachithUdaKara65/AD-RIde-Link/tree/main/account-service",button:"View my module"},
 {id:"gps",title:"Real-Time GPS Tracking",subtitle:"Cross-platform location tracking",date:"2026",type:"Individual project",role:"Mobile development & serverless cloud",categories:["mobile","fullstack"],summary:"I built a GPS tracker for Android and the web. It shows live locations on a map and uses location updates to calculate distance, speed and arrival times.",details:["Built a shared Android and web application using React Native and Expo with interactive OpenStreetMap/Leaflet maps.","Implemented GPS updates, geospatial speed, distance and ETA calculations, plus signal-loss detection.","Integrated a serverless location-history backend using Netlify Functions and Blobs; deployed a web app and Android APK."],tags:["React Native","Expo","JavaScript","OpenStreetMap","Leaflet","Netlify Functions","Netlify Blobs"],url:"https://github.com/madhusanka77/bus-transit-tracker",button:"View source"},
 {id:"lifedrop",title:"LifeDrop",subtitle:"Smart blood bank management",date:"Feb – Mar 2026",type:"Group project",role:"My contribution: Blood Inventory Management",categories:["fullstack"],summary:"I developed the blood inventory module for our blood bank system. The frontend is deployed on Vercel; login, registration and live inventory operations require the backend API to be deployed and connected.",details:["Implemented stock monitoring, collection and expiry date tracking and low-stock alerts as part of the blood inventory module.","Developed REST APIs and MySQL database integration for blood inventory operations.","Collaborated with team members to integrate the inventory module into the overall application.","Deployed the React frontend to Vercel. The current public deployment provides the frontend UI; backend-powered features are not yet connected to a production backend."],tags:["Java","Spring Boot","React","MySQL","Spring Data JPA","REST APIs"],liveUrl:"https://blood-bank-management-system-livid.vercel.app/",url:"https://github.com/madhusanka77/blood-bank-management-system",button:"View repository"},
 {id:"assignment",title:"Assignment Service",subtitle:"Web application & software quality",date:"Dec 2025 – Feb 2026",type:"Team project · 2 members",role:"My contribution: Quality Assurance & Code Review",categories:["qa","fullstack"],summary:"A teammate and I worked on this assignment service. My role was quality management. I checked the frontend and backend code and discussed fixes with my teammate.",details:["Reviewed frontend and backend code to identify defects, maintainability issues and improvement opportunities.","Collaborated with the developer to improve code quality and application reliability.","Worked with a project stack including Spring Boot, React, PostgreSQL and cloud deployment technologies."],tags:["Code review","Software QA","Java","Spring Boot","React","PostgreSQL","AWS EC2","Azure","Oracle Cloud","Nginx","Vercel"],liveUrl:"https://www.assignmentservice.net",button:"Visit website"},
 {id:"orbit",title:"Orbit",subtitle:"Project management system",date:"Feb 2026",type:"Individual project",role:"Full-stack MERN development",categories:["fullstack"],summary:"I built a shared workspace for organizing projects and tasks. The dashboard calculates progress from task statuses so people can see what’s still open.",details:["Developed a full-stack project and workspace management platform with RESTful APIs.","Implemented JWT authentication, Bcrypt password hashing, automated email verification and role-based access.","Built a dynamic task dashboard with project completion calculations, task statuses and a glassmorphism interface."],tags:["React","Node.js","Express","MongoDB","Mongoose","JWT","Nodemailer","CSS"],liveUrl:"https://orbit-project-management-system-eight.vercel.app/",url:"https://github.com/madhusanka77/Orbit-Project-Management-System",button:"View source"},
 {id:"smartcampus",title:"SmartCampus",subtitle:"Campus management system",date:"2025",type:"Individual project",role:"Full-stack MERN development",categories:["fullstack"],summary:"I built a campus app where students can download course materials and book lecture halls. Administrators have a separate dashboard to manage resources.",details:["Built separate student and admin dashboards using the MERN stack.","Implemented academic resource uploads, categorization and downloads, lecture hall booking and profile management.","Integrated email verification, notifications, password hashing, JWT and role-based authentication."],tags:["React","Node.js","Express","MongoDB","JavaScript","HTML","CSS","JWT","Bcrypt"],liveUrl:"https://smart-campus-psi-two.vercel.app/",url:"https://github.com/madhusanka77/SmartCampus",button:"View source"}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const grid=document.getElementById("project-grid");
const dialog=document.getElementById("project-dialog");
const dialogContent=document.getElementById("dialog-content");
const linkIcon='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 13a4 4 0 0 0 6 .5l3.5-3.5a4 4 0 0 0-5.7-5.7L12 6M14 11a4 4 0 0 0-6-.5L4.5 14a4 4 0 0 0 5.7 5.7L12 18"/></svg>';
function tags(arr){return arr.map(v=>'<span>'+esc(v)+'</span>').join("")}
const liveIcon = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M14 3h7v7m0-7L10 14"/><path d="M11 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/></svg>';
function projectLink(project, url, label, icon, withText) {
  const classes = withText ? ' class="button ghost"' : "";
  return `<a${classes} href="${esc(url)}" target="_blank" rel="noopener noreferrer" title="${esc(label)}" aria-label="${esc(project.title)} — ${esc(label)}">${icon}${withText ? esc(label) : ""}</a>`;
}
function projectLinks(project, withText = false) {
  const links = [];
  if (project.liveUrl) links.push(projectLink(project, project.liveUrl, "Open live app", liveIcon, withText));
  if (project.url) {
    const icon = project.url.startsWith("https://github.com/") ? githubIcon : linkIcon;
    links.push(projectLink(project, project.url, project.button, icon, withText));
  }
  return links.join("");
}
const infoIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 10.5v6m0-9v1"/></svg>';
const githubIcon = document.querySelector('.socials a[aria-label="GitHub profile"] svg').outerHTML.replace("<svg", '<svg class="icon" aria-hidden="true"');
const featuredCount = 6;
function renderProjects() {
  grid.innerHTML = projects.map((p, index) => {
    const title = esc(p.title);
    const id = esc(p.id);
    const detailsButton = p.liveUrl ? "" : `<button type="button" data-project="${id}" aria-label="Project details for ${title}" title="Project details">${infoIcon}</button>`;
    return `
      <article class="project-card" id="project-${id}" data-categories="${p.categories.join(" ")}" ${index >= featuredCount ? "hidden" : ""}>
        <div class="project-cover">
          <img src="${esc(p.cover || `assets/projects/${p.id}.webp`)}" width="800" height="450" alt="" loading="lazy">
          <div class="cover-actions">
            ${detailsButton}
            ${projectLinks(p)}
          </div>
        </div>
        <div class="project-body">
          <h3><button type="button" data-project="${id}">${title}<span aria-hidden="true">＋</span></button></h3>
          <p class="project-desc">${esc(p.summary)}</p>
          <div class="tags">${tags(p.tags.slice(0, 6))}</div>
        </div>
      </article>`;
  }).join("");
}
renderProjects();
let lastFocused=null;
grid.addEventListener("click",e=>{
 const b=e.target.closest("button[data-project]");
 if(!b)return;
 const p=projects.find(item=>item.id===b.dataset.project);
 if(!p)return;
 lastFocused=b;
 dialogContent.innerHTML='<span class="type-badge">'+esc(p.type)+' · '+esc(p.date)+'</span><h2 class="dialog-content-heading" id="dialog-title">'+esc(p.title)+' — '+esc(p.subtitle)+'</h2><p class="project-role">'+esc(p.role)+'</p><p class="dialog-summary">'+esc(p.summary)+'</p><h4>Technical highlights</h4><ul>'+p.details.map(d=>'<li>'+esc(d)+'</li>').join("")+'</ul><h4>Technology stack</h4><div class="tags">'+tags(p.tags)+'</div><div class="project-links">'+projectLinks(p, true)+'</div>';
 dialog.setAttribute("aria-labelledby","dialog-title");
 dialog.showModal();
 document.body.style.overflow="hidden";
});
dialog.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener("close",()=>{document.body.style.overflow="";if(lastFocused)lastFocused.focus()});
const filterRow = document.querySelector(".filter-row");
const filters = Array.from(filterRow.querySelectorAll(".filter"));
const allProjectsCount = filterRow.querySelector('[data-filter="all"] span');
if (allProjectsCount) allProjectsCount.textContent = String(projects.length);
const collectionToggle = document.getElementById("project-collection-toggle");
let showAll = false;
function updateProjectView(category = "all") {
  let count = 0;
  Array.from(grid.children).forEach((card, index) => {
    const matches = category === "all" || card.dataset.categories.split(" ").includes(category);
    card.hidden = !(matches && (showAll || index < featuredCount));
    if (!card.hidden) count++;
  });
  filters.forEach(button => {
    const selected = button.dataset.filter === category;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  filterRow.hidden = !showAll;
  collectionToggle.setAttribute("aria-expanded", String(showAll));
  collectionToggle.textContent = showAll ? "Back to Featured Projects" : "View All Projects";
  document.getElementById("filter-count").textContent = `Showing ${count} ${showAll ? "" : "featured "}${count === 1 ? "project" : "projects"}.`;
}
filters.forEach(button => button.addEventListener("click", () => updateProjectView(button.dataset.filter)));
collectionToggle.hidden = false;
collectionToggle.addEventListener("click", () => {
  showAll = !showAll;
  updateProjectView();
  const destination = showAll ? filters[0] : grid.querySelector("h3 button");
  destination.focus({preventScroll:true});
  document.getElementById("projects").scrollIntoView({block:"start"});
});
const menu=document.querySelector(".menu-toggle"),nav=document.getElementById("navigation");
function hideMenu(){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");menu.setAttribute("aria-label","Open navigation")}
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Close navigation":"Open navigation")});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",hideMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){hideMenu();menu.focus()}});
if("IntersectionObserver" in window){
 const navLinks=Array.from(nav.querySelectorAll("a"));
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id));}}},{rootMargin:"-25% 0px -55% 0px"});
 document.querySelectorAll("main section[id]").forEach(section=>observer.observe(section));
}
const form=document.getElementById("contact-form");
form.addEventListener("submit",e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const data=new FormData(form);
 const message=data.get("message")+"\n\nFrom: "+data.get("name")+"\nEmail: "+data.get("email");
 document.getElementById("form-note").textContent="Your email draft is ready to open. Review it and send from your email app.";
 window.location.href="mailto:madhusanka.path@gmail.com?subject="+encodeURIComponent("Portfolio enquiry from " + data.get("name"))+"&body="+encodeURIComponent(message);
});

// Keep the full skills list in sync with the CV cards; only technical skills scroll.
const skillNames = [...new Set(Array.from(
  document.querySelectorAll("#skills .tags span"), tag => tag.textContent.trim()
))];
const technicalSkillNames = [...new Set(Array.from(
  document.querySelectorAll("#skills .skill-group:not([data-nontechnical]) .tags span"),
  tag => tag.textContent.trim()
))];
const marquee = document.querySelector(".tech-marquee");
const track = marquee.querySelector(".tech-track");
const pills = document.getElementById("tech-pills");
const toggleSkills = document.querySelector(".tech-toggle");
const row = document.createElement("div");
row.className = "tech-row";
for (const name of skillNames) {
  const pill = document.createElement("li");
  pill.textContent = name;
  pills.append(pill);
}
for (const name of technicalSkillNames) {
  const label = document.createElement("span");
  label.textContent = name;
  row.append(label);
}
track.append(row, row.cloneNode(true));
// Cap the scrolling speed even when new skills lengthen the marquee.
function updateMarqueeDuration() {
  const width = row.getBoundingClientRect().width;
  if (width > 0) track.style.animationDuration = `${Math.max(156, width / 40)}s`;
}
updateMarqueeDuration();
if ("ResizeObserver" in window) {
  const marqueeObserver = new ResizeObserver(updateMarqueeDuration);
  marqueeObserver.observe(row);
} else {
  window.addEventListener("resize", updateMarqueeDuration);
}
toggleSkills.hidden = false;
toggleSkills.addEventListener("click", () => {
  const expanding = pills.hidden;
  marquee.hidden = expanding;
  pills.hidden = !expanding;
  toggleSkills.setAttribute("aria-expanded", String(expanding));
  toggleSkills.textContent = expanding ? "Show less" : "See all skills";
});
// Reveal the five section headings once as they enter the viewport.
function initSectionScrollReveal() {
  if (!("IntersectionObserver" in window)) return;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reducedMotion.matches) return;

  const groups = [
    document.querySelector("#about .about-story"),
    ...document.querySelectorAll("#projects .section-heading, #skills .section-heading, #journey .section-heading, #contact .section-heading")
  ].filter(Boolean);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const group = entry.target.parentElement;
      group.classList.add("scroll-reveal-visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });

  for (const group of groups) {
    const heading = group.querySelector("h2");
    if (!heading) continue;
    group.classList.add("scroll-reveal");
    observer.observe(heading);
  }

  // Never hide content again if reduced motion is enabled mid-session.
  reducedMotion.addEventListener("change", event => {
    if (!event.matches) return;
    observer.disconnect();
    groups.forEach(group => group.classList.remove("scroll-reveal"));
  });
}
initSectionScrollReveal();
