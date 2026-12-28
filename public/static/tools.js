const form = $("#tool"),
  result = $("#result"),
  tool = form.dataset.tool;
const query = new URLSearchParams(location.search);
if ($("#local"))
  $("#local").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2000000) {
      $("#raw").value = "";
      result.textContent = "Choose an HTML file under 2 MB.";
      $(".drops").hidden = true;
      return;
    }
    $("#raw").value = await file.text();
  };
function inspect(raw) {
  // Template content is inert. Never attach user markup to a browsing context.
  const template = document.createElement("template");
  template.innerHTML = raw;
  const doc = template.content;
  const nodes = (sel) => Array.from(doc.querySelectorAll(sel)),
    get = (sel) => doc.querySelector(sel);
  if (!get("*")) return "No elements found. Paste an HTML document.";
  if (tool === "seo") {
    const title = get("title")?.textContent.trim() || "";
    const description = get('meta[name="description" i]')?.content.trim() || "";
    const canonical = get('link[rel~="canonical"]')?.getAttribute("href") || "";
    const h = nodes("h1");
    return [
      "Page title (" +
        title.length +
        " characters)\n" +
        (title || "Missing. Give the page a descriptive name."),
      "Description (" +
        description.length +
        " characters)\n" +
        (description || "Missing. Summarise the page in a sentence."),
      "Canonical URL\n" +
        (canonical || "None declared. Check for duplicate URLs."),
      "H1 count: " +
        h.length +
        "\n" +
        (h.map((n) => n.textContent.trim()).join(", ") ||
          "Add a clear main heading."),
      "Images without alt attributes: " + nodes("img:not([alt])").length,
      "Robots directive: " +
        (get('meta[name="robots"]')?.content || "No HTML directive found"),
    ].join("\n\n");
  }
  if (tool === "health") {
    const imgs = nodes("img");
    return [
      "Language attribute: " +
        (/<html\b[^>]*\slang\s*=/i.test(raw)
          ? "Found"
          : "Check the html element"),
      "Mobile viewport: " +
        (get('meta[name="viewport"]') ? "Found" : "Missing"),
      "Main landmark: " + (get("main,[role=main]") ? "Found" : "Missing"),
      imgs.length +
        " images, " +
        nodes("img:not([alt])").length +
        " without alt attributes.",
      imgs.filter((i) => !i.width || !i.height).length +
        " images missing explicit dimensions. Check layout shifts.",
      nodes("script[src]:not([async]):not([defer]):not([type=module])").length +
        " external scripts without async or defer. Check whether they block rendering.",
      nodes("button").filter(
        (b) =>
          !b.textContent.trim() &&
          !b.getAttribute("aria-label") &&
          !b.getAttribute("aria-labelledby"),
      ).length + " buttons to review for accessible names.",
    ].join("\n\n");
  }
  const assets = nodes("[src],[href],meta[name=generator]")
    .map((n) => n.getAttribute("src") || n.getAttribute("href") || n.content)
    .join(" ");
  const tests = {
    WordPress: /wp-content|wordpress/i,
    Shopify: /cdn.shopify.com|shopifycloud/i,
    "Next.js": /\/_next\//,
    Nuxt: /\/_nuxt\//,
    Webflow: /webflow/i,
    Wix: /wixstatic|wix.com/i,
    Squarespace: /squarespace/i,
    "Google Tag Manager": /googletagmanager.com/,
    Bootstrap: /bootstrap[.-]/,
    jQuery: /jquery[.-]/,
  };
  const match = Object.keys(tests).filter((k) => tests[k].test(assets));
  return (
    (match.length
      ? "Visible clues\n" + match.join("\n")
      : "No recognised markers in the supplied HTML.") +
    "\n\nOnly public asset names and generator tags were checked. A reference does not prove the software is active."
  );
}
function run() {
  const f = Object.fromEntries(new FormData(form));
  result.replaceChildren();
  if (tool === "savings") {
    const hrs = ((f.people * f.hours * f.share) / 100 - f.review) * 52,
      net = hrs * f.rate - f.fees * 12;
    const money = (n) =>
      new Intl.NumberFormat("en", {
        style: "currency",
        currency: f.currency,
        maximumFractionDigits: 0,
      }).format(n);
    result.textContent = [
      "Net hours saved per year: " + hrs.toFixed(1),
      "Annual labour value: " + money(hrs * f.rate),
      "Annual savings after recurring costs: " + money(net),
      "First year after setup: " + money(net - f.setup),
      "Estimated payback: " +
        (net > 0
          ? ((12 * f.setup) / net).toFixed(1) + " months"
          : "No positive annual savings"),
      "Assumes 52 weeks. Labour value is time freed, not guaranteed cash savings.",
    ].join("\n\n");
  } else if (tool === "brief") {
    result.textContent = [
      f.project,
      "Audience\n" + f.audience,
      "Problem\n" + f.problem,
      "First release\n" + f.scope,
      "Success measure\n" + f.measure,
      "Constraints\n" + (f.limits || "To discuss"),
    ].join("\n\n");
  } else if (tool === "content-planner") {
    const offer = f.offer.trim(),
      detail = f.detail.trim().replace(/[.!]+$/, "");
    const drafts = {
      Direct: [
        offer + ". " + detail + ".",
        detail + ". That’s one reason to consider " + offer + ".",
        offer + " — " + f.action,
      ],
      Conversational: [
        "Thinking about " +
          offer +
          "? Here’s a detail worth knowing. " +
          detail +
          ".",
        "What would you like to know about " +
          offer +
          "? Leave a question below.",
        "Before you plan next week, a quick note about " +
          offer +
          ". " +
          detail +
          ". " +
          f.action,
      ],
      Formal: [
        "Introducing " + offer + ". " + detail + ".",
        "A practical detail about " +
          offer +
          " for anyone planning ahead. " +
          detail +
          ".",
        "For further information about " +
          offer +
          ", please contact our team. " +
          f.action,
      ],
    };
    ["Monday · Introduce", "Wednesday · Explain", "Friday · Invite"].forEach(
      (d, i) => {
        let label = document.createElement("label"),
          area = document.createElement("textarea");
        label.textContent = d;
        area.value = drafts[f.voice][i];
        label.append(area);
        result.append(label);
      },
    );
    result.append("Editable templates for review. Nothing is published.");
  } else result.textContent = inspect($("#raw").value);
  $(".drops").hidden = false;
  if (innerWidth <= 850) result.parentNode.scrollIntoView({ block: "start" });
}
form.onsubmit = (e) => {
  e.preventDefault();
  run();
};
$("#download").onclick = () => {
  const text =
    tool === "content-planner"
      ? all("#result label")
          .map((x) => x.textContent + "\n" + x.querySelector("textarea").value)
          .join("\n\n")
      : result.textContent;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = "projectory-" + tool + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("#reset").onclick = () => {
  form.reset();
  result.replaceChildren();
  $(".drops").hidden = true;
  form.querySelector("input,textarea").focus();
};
if (tool === "content-planner" && sessionStorage.getItem("plan")) {
  const data = JSON.parse(sessionStorage.getItem("plan"));
  sessionStorage.removeItem("plan");
  form.elements.offer.value = data.offer;
  form.elements.detail.value = data.detail;
  run();
}
if (tool === "savings") run();
