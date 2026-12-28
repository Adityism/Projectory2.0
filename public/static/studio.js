const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const toggle = $("#toggle"),
  nav = $("#navigation"),
  expander = $("#expand"),
  mega = $("#mega"),
  header = $("#header");
function menu(open) {
  toggle.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
  if (!open) services(false);
}
function services(open) {
  expander.setAttribute("aria-expanded", open);
  mega.hidden = !open;
}
toggle.onclick = () => menu(!nav.classList.contains("open"));
expander.onclick = () => services(mega.hidden);
document.addEventListener("click", (e) => {
  if (!header.contains(e.target)) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!mega.hidden) {
      services(false);
      expander.focus();
    } else if (nav.classList.contains("open")) {
      menu(false);
      toggle.focus();
    }
  }
});
header.addEventListener("focusout", (e) => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) menu(false);
});
let last = scrollY;
addEventListener(
  "scroll",
  () => {
    if (Math.abs(scrollY - last) < 10) return;
    header.classList.toggle(
      "away",
      scrollY > last &&
        scrollY > 240 &&
        mega.hidden &&
        !nav.classList.contains("open"),
    );
    last = scrollY;
  },
  { passive: true },
);
if ($("#filters")) {
  const box = $("#filters"),
    entries = all("[data-filter]");
  for (const tag of new Set(entries.map((el) => el.dataset.filter))) {
    let btn = document.createElement("button");
    btn.textContent = tag;
    box.append(btn);
  }
  function show(tag) {
    const valid = entries.some((x) => x.dataset.filter === tag);
    entries.forEach((el) => (el.hidden = valid && el.dataset.filter !== tag));
    all("#filters button").forEach((btn) =>
      btn.setAttribute(
        "aria-pressed",
        btn.textContent === (valid ? tag : "All"),
      ),
    );
  }
  box.onclick = (e) => {
    if (!e.target.matches("button")) return;
    const tag = e.target.textContent;
    history.pushState(
      {},
      "",
      location.pathname +
        (tag === "All" ? "" : "?category=" + encodeURIComponent(tag)),
    );
    show(tag);
  };
  window.onpopstate = () =>
    show(new URLSearchParams(location.search).get("category"));
  window.onpopstate();
}
all("dialog").forEach((dialog) => {
  const img = dialog.querySelector("img");
  const size = document.createElement("button");
  size.type = "button";
  dialog.querySelector("form").prepend(size);
  function resize(actual) {
    img.classList.toggle("actual", actual);
    size.textContent = actual ? "Fit to window" : "Original size";
    dialog.scrollTo(0, 0);
  }
  img.onclick = size.onclick = () => resize(!img.classList.contains("actual"));
  dialog.addEventListener("close", () => resize(false));
  resize(false);
});
if ($(".zoom")) {
  const shots = all("#thumbs button"),
    box = $("#lightbox");
  let n = 0;
  function slide(i) {
    n = (i + shots.length) % shots.length;
    const img = shots[n].firstElementChild;
    for (const target of all(".zoom img,#lightbox img")) {
      target.src = img.src;
      target.alt = img.alt;
    }
    $("#counter").textContent = n + 1 + " / " + shots.length + "   " + img.alt;
    shots.forEach((s, i) => s.setAttribute("aria-pressed", n === i));
    box.scrollTo(0, 0);
  }
  shots.forEach((s, i) => (s.onclick = () => slide(i)));
  if ($("#prev")) {
    $("#prev").onclick = () => slide(n - 1);
    $("#next").onclick = () => slide(n + 1);
  }
  $(".zoom").onclick = () => box.showModal();
  window.addEventListener("keydown", (e) => {
    if (box.open || document.activeElement.closest(".viewer")) {
      if (e.key === "ArrowLeft") slide(n - 1);
      if (e.key === "ArrowRight") slide(n + 1);
    }
  });
  slide(0);
}
if ($("#enquiry")) {
  const form = $("#enquiry"),
    interest = new URLSearchParams(location.search).get("interest");
  if (interest && !$("#id_brief").value)
    $("#id_brief").value = "I’m interested in " + interest.slice(0, 150) + ". ";
  const meeting = $("#meeting");
  function followCallLink() {
    if (location.hash === "#meeting") meeting.open = true;
  }
  followCallLink();
  window.addEventListener("hashchange", followCallLink);
  form.addEventListener("invalid", (event) => {
    const group = event.target.closest("details");
    if (group) group.open = true;
  }, true);
  if (!form.hasAttribute("data-delivery")) form.addEventListener("submit", () => form.querySelector(".btn").disabled = true);
  window.addEventListener("pageshow", () => form.querySelector(".btn").disabled = false);
}
if ($(".capture")) {
  const capture = $(".capture"), img = $(".capture img"), box = $("#full-capture");
  const buttons = all("button[data-show]");
  function display(button) {
    const slide = button.dataset.show;
    capture.dataset.slide = slide;
    img.src = "/static/work/" + slide + ".webp";
    buttons.forEach((b) => b.setAttribute("aria-pressed", b === button));
    all("[data-description]").forEach((el) => {
      el.hidden = el.dataset.description !== slide;
      if (!el.hidden) img.alt = el.textContent;
    });
  }
  buttons.forEach((button,i) => {
    button.onclick = () => display(button);
    button.onkeydown = (e) => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      e.preventDefault();
      const next = buttons[(i+(e.key==="ArrowRight"?1:buttons.length-1))%buttons.length];
      next.focus();
      display(next);
    };
  });
  capture.onclick = $(".enlarge").onclick = () => {
    const full = box.querySelector("img");
    full.src = img.src;
    full.alt = img.alt;
    box.showModal();
    box.scrollTo(0, 0);
  };
}
if (location.pathname === "/" || location.pathname === "/index.html") {
  const legacy = new Map([
    ["#pricing", "/contact/"],
    ["#startup-plan", "/services/saas-mvp/"],
    ["#GetInTouch", "/contact/"],
    ["#services", "/services/"],
    ["#OurServicesWhatWeBuild", "/services/"],
    ["#WhatOurClientsSay", "/work/"],
    ["#WhyChooseProjectory", "/about/"],
  ]);
  if (legacy.has(location.hash)) location.replace(legacy.get(location.hash));
}
