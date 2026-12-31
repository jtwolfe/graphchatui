import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { extname } from "node:path";
const server = createServer(async (req, res) => {
  const file = req.url.slice("/demo/".length) || "index.html";
  if (!req.url.startsWith("/demo/") || !/^((assets\/)?[\w.-]+)$/.test(file))
    return res.writeHead(404).end();
  try {
    const data = await readFile("dist/" + file);
    res.setHeader(
      "Content-Type",
      {
        ".js": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".html": "text/html",
      }[extname(file)] || "text/plain",
    );
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (!r.url().startsWith(origin + "/demo/") && !r.url().startsWith("data:"))
      errors.push(r.url());
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click();
  const snap = async (name) => {
    if (process.env.CAPTURE)
      await page.screenshot({ path: "docs/" + name + ".png" });
  };
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin + "/demo/");
    await button("Focus 2 Trip briefing").waitFor();
    await page.waitForFunction(
      () => document.querySelectorAll(".react-flow__edge").length === 6,
    );
    await page.waitForTimeout(400);
    await snap(width === 390 ? "phone" : "overview");
    await click("Reset demo");
    await click("Play");
    await page.getByText("2 / 17", { exact: true }).waitFor();
    await click("Pause");
    await click("Previous step");
    assert(await button("Previous step").isDisabled());
    for (let i = 1; i < 17; i++) await click("Next step");
    await button("Focus 17 Final answer").waitFor();
    await page.waitForTimeout(300);
    if (width === 1440) await snap("answer");
    await click("Run memory");
    await page.getByText(/Superseded at #8/).waitFor();
    if (width === 1440) await snap("memory");
    await page.getByLabel("Search memory").fill("dome");
    assert.equal(await page.locator("article").count(), 2);
    await page.getByLabel("Include superseded facts").uncheck();
    assert.equal(await page.locator("article").count(), 1);
    await click("#5 venue.search");
    await click("Select 5");
    await click("Details 5");
    await click("Branch here");
    if (width === 390) await click("Timeline");
    await page.locator(".timeline:visible button").first().click();
    await page.getByLabel("Attach image").setInputFiles("docs/phone.png");
    await button("Remove image").waitFor();
    await page.getByLabel("Message").fill("Check a second night");
    await click("Send");
    await click("Details 18");
    await button("Reference #5 venue.search").waitFor();
    assert(
      await page
        .locator("dialog img")
        .evaluate((img) => img.naturalWidth === 390),
    );
    await click("Close");
    await click("Select 18");
    await click("Previous step");
    await click("Next step");
    await click("Select 18");
    if (width === 390) await click("Timeline");
    await page.locator(".timeline:visible button").nth(1).click();
    await click("Select 2");
    await click("Merge");
    await button("Focus 19 Joined branches").waitFor();
    await click("Details 19");
    assert.equal(await page.getByRole("dialog").locator(".chip").count(), 2);
    await click("Close");
    await click("Fit graph");
    await click("Center current step");
    await click("Guide");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByText("Export run").click(),
    ]);
    const exported = JSON.parse(await readFile(await download.path(), "utf8"));
    assert.equal(exported.length, 19);
    assert.deepEqual(exported[17].refs, [5]);
    assert.deepEqual(exported[18].parents, [18, 2]);
    await page.keyboard.press("Escape");
    await click("Replay");
    await click("Pause");
    assert(await button("Previous step").isDisabled());
    console.log("Passed", width, height);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.close();
}
