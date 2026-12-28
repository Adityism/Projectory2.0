const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
const root = process.env.CHECK_URL || "http://127.0.0.1:3000";
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    for (const width of [390, 1400]) {
      const p = await b.newPage({
        viewport: { width, height: 930 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(15000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 100));
      });
      const visit = async (path) => {
        const r = await p.goto(root + path);
        assert.equal(r.status(), 200);
        await p.evaluate(() => document.fonts.ready);
      };
      const click = (s) => p.locator(s).first().click();
      await visit("/");
      if (width < 850) await click("#toggle");
      await click("#expand");
      await click('#mega a[href="/services/seo/"]');
      await p.waitForURL("**/services/seo/");
      await visit("/");
      await click(".flip");
      assert.equal(await p.locator(".show-ui").count(),1);
      await click("[data-step='1']");
      assert.equal(await p.innerText("#now"), "Chronex");
      await click(".scene:visible");
      await p.waitForURL("**/work/chronex/");
      const frame=p.frameLocator(".lab-frame iframe");
      await frame.locator("#all").click();
      assert.equal(await frame.locator("output").innerText(),"3 of 3 approved");
      await visit("/");
      await click(".palette button:nth-child(2)");
      await click(".disciplines button:nth-child(2)");
      await click(".quantity button:last-child");
      assert.equal(await p.innerText(".quantity output"),"2");
      await click(".disciplines button:nth-child(3)");
      await p.fill(".search input","SEO example");
      assert.equal(await p.innerText(".result strong"),"SEO example");
      await click(".disciplines button:nth-child(4)");
      await click(".workflow button");
      await p.locator(".flow .done").nth(2).waitFor();
      await visit("/careers/");
      assert.equal(await p.locator(".jobs details a[href^='mailto:contact@projectory.in']").count(),2);
      await visit("/privacy/");
      await click(".disclose");
      assert.equal(await p.locator(".law details:not([open])").count(),0);
      await visit("/labs/content-planner/");
      await p.waitForURL("**/labs/content-planner/");
      await p.fill("[name=offer]", "Wheel throwing");
      await p.fill("[name=detail]", "Six places");
      await click("#tool button");
      assert.match(
        await p.locator("#result textarea").first().inputValue(),
        /Wheel/,
      );
      const download = p.waitForEvent("download");
      await click("#download");
      assert.match((await download).suggestedFilename(), /planner/);
      for (const t of ["seo", "technology", "health", "savings", "brief"]) {
        await visit("/labs/" + t + "/");
        if (t === "brief")
          for (let input of await p.locator("#tool input,#tool textarea").all())
            await input.fill("Brief for QA");
        else if (t !== "savings")
          await p.fill(
            "#raw",
            '<title>Read me</title><h1>Home</h1><script src="/_next/test"><\/script><img src="/no-network">',
          );
        await click("#tool button");
        assert.match(
          await p.innerText("#result"),
          /Read me|Next.js|Mobile viewport|97,000|Brief for QA|184,000/,
        );
        await click("#reset");
      }
      await visit("/work/");
      await click('#filters button:text("Software")');
      assert.equal(await p.locator(".folio:visible").count(), 3);
      await click(".f-recall:visible");
      await p.waitForURL("**/work/recall/");
      await click("#next");
      await click(".zoom");
      await p.keyboard.press("ArrowRight");
      await p.keyboard.press("Escape");
      assert.equal(await p.locator("dialog[open]").count(), 0);
      await visit("/contact/");
      if (
        process.env.TEST_FORMS === "yes" &&
        root === "http://127.0.0.1:4044"
      ) {
        if (width > 850) {
          await click("#enquiry summary");
          await click("#id_services input");
          await p.fill("#id_country", "India");
        }
        await p.fill("#id_name", "QA");
        await p.fill("#id_email", "qa@example.org");
        await p.fill("#id_brief", "Testing");
        await p.check("#id_consent");
        await click("#enquiry button");
        await p.waitForURL("**/thank-you/");
      }
      assert.deepEqual(errors, []);
      console.log("OK", width);
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
