const { chromium } = require("playwright");
(async () => {
  let b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  const root = process.argv[2] || "http://127.0.0.1:3000";
  const paths = (await (await fetch(root + "/sitemap.xml")).text())
    .match(/<loc>(.*?)<\/loc>/g)
    .map((l) => new URL(l.slice(5, -6)).pathname);
  console.log("pages", paths.length);
  let bad = new Set();
  await Promise.all(
    [320, 390, 768, 1440].map(async (width) => {
      let p = await b.newPage({
        viewport: { width, height: 884 },
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(20000);
      p.on("pageerror", (e) => bad.add(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) bad.add(r.url() + ":" + r.status());
      });
      for (let path of paths) {
        await p.goto(root + path);
        let issues = await p.evaluate(async () => {
          await document.fonts.ready;
          return [
            document.body.scrollWidth - window.innerWidth,
            document.querySelectorAll("h1").length,
            [...document.links]
              .filter((a) => a.origin === location.origin)
              .map((x) => x.pathname),
            [...document.images]
              .filter((x) => x.src && x.complete && !x.naturalWidth)
              .map((x) => x.src),
          ];
        });
        if (issues[0] > 0 || issues[1] != 1 || issues[3].length)
          bad.add(
            JSON.stringify([path, width, issues[0], issues[1], issues[3]]),
          );
        for (let l of issues[2])
          if (l.startsWith("/static/")) {
            const asset = await fetch(root + l);
            if (!asset.ok || !asset.headers.get("Content-Type").startsWith("image/")) bad.add(l);
          } else if (!paths.includes(l) && l != "/feed.xml") bad.add(l);
        if (
          (width === 1440 || width === 390) &&
          [
            "/services/seo/",
            "/work/bluarmor/",
            "/contact/",
            "/labs/savings/",
            "/services/",
            "/work/",
          ].includes(path)
        ) {
          await p.screenshot({
            path: "/tmp/p" + width + path.replaceAll("/", "_") + ".png",
            fullPage: true,
          });
        }
      }
      await p.close();
    }),
  );
  console.log([...bad]);
  if (bad.size) process.exitCode = 1;
  await b.close();
})();
