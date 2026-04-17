const axios = require("axios");
const cheerio = require("cheerio");
const fs = require("fs");
const { Parser } = require("json2csv");

// Base URL prefix
const BASE_URL = "https://www.delikatematgaver.no";

// All 156 handles - static list
const HANDLES = [
  "/video/17-mai-bukett-med-fruktkurv",
  "/17-mai-fruktkurv",
  "/17-mai-gave-og-premier",
  "/no-route",
  "/503-service-unavailable",
  "/video/alternativ-til-blomster",
  "/argento-home",
  "/bedrift-julegaver",
  "/bedriftsgaver",
  "/bedriftsgaver-jul",
  "/bedriftsgaver-med-logo",
  "/video/bedriftsgaver-som-fruktkurv",
  "/bedriftsgaver-til-ansatte",
  "/bestill-blomster-og-fruktkurv-pa-nett",
  "/bestill-blomster-og-matkurv-pa-nett",
  "/bestill-matgaver-utland",
  "/betalingsmaater",
  "/betingelser-og-vilkar",
  "/video/blomster-levering",
  "/blomster-og-gaver",
  "/blomster-online",
  "/blomster-paa-dora",
  "/blomster-paa-nett",
  "/blomster-til-sykehuset",
  "/brus-pa-nett",
  "/brus-til-17-mai-levert-til-skolen",
  "/bursdagsgave-paa-dora",
  "/bursdagsgave-pa-nett-til-den-som-har-alt",
  "/video/bursdagsgaver-paa-nett",
  "/corporate-and-bulk-orders",
  "/create-acount",
  "/drikkevarebestilling-bedrifter-oslo-omegn",
  "/du-er-registrert",
  "/easter-hamper-delivered-in-norway",
  "/eid-gaver-til-barn",
  "/eid-fitr-gave",
  "/farsdagsgaver-2025-delikate-matgaver-opplevelser",
  "/enable-cookies",
  "/faq",
  "/ferdig-fylte-paskeegg",
  "/video/firma-julegaver",
  "/firamagaver",
  "/video/firmagaver-som-julegaver",
  "/firmagaver-til-ansatte",
  "/firmagaver-til-jul",
  "/forslag-til-gave-til-ansatte",
  "/frakt",
  "/frakt-og-levering-hvor-og-nar",
  "/frktkurv-gaver-paa-dora",
  "/fruktkurv-gaver",
  "/video/levering-av-fruktkurver-og-matgaver-i-norge-trondheim",
  "/fruktkurv-og-blomster-paa-nett",
  "/fruktkurv-paa-dora",
  "/video/fruktkurv-pa-dora",
  "/fruktkurv-som-gaver",
  "/fruktkurv-som-julegaver",
  "/video/gave-ansatte",
  "/gave-i-stedet-for-blomster",
  "/gave-paa-doren",
  "/gaver-ansatte",
  "/gaver-levert-pa-dora",
  "/gaver-til-ansatte",
  "/gift-delivery-oslo-norway",
  "/god-bedring",
  "/god-berdring-gave",
  "/googlec30c0405e9fcb804.html",
  "/grosistpris",
  "/blomsterlevering-norge-rask",
  "/video/hva-kan-man-sende-som-gave-pa-dora-online",
  "/hvordan-bestille-blomster-pa-nett",
  "/hvordan-kjope-en-gave-pa-nett",
  "/hvordan-sende-blomster-paa-doren",
  "/video/hvordan-sende-blomster",
  "/ingredienser",
  "/julegave-til-kollega",
  "/video/julegaver",
  "/julegaver-firmagaver",
  "/julegaver-matkurv",
  "/julegaver/julegaver-med-mat-b2b",
  "/julegaver-pa-nett",
  "/julegaver-til-ansatte",
  "/julekurv-matgaver",
  "/kondolanse-gave-velge-den-perfekte-gaven",
  "/video/send-kondolanse-gave-til-familien",
  "/kondolansekurv-frukt-sjokolade",
  "/video/konfekteske",
  "/konfekt-gaver-paa-nett",
  "/konfekt-paa-dora",
  "/konferanse-gavepakke",
  "/konferanse-gavepakker",
  "/konfirmasjonsgave-sjokolade",
  "/kontakt",
  "/levering-av-drikkevarer-til-bedrifter-i-oslo-og-omegn",
  "/levering-gave",
  "/levering-matgaver-hele-norge",
  "/luksuriose-gaver",
  "/julegaver-levert-pa-doren",
  "/matgave-til-jul",
  "/matskatten-norske-matgaver",
  "/morsdagsgave-levert-pa-dora",
  "/morsdagsgave-pa-dora",
  "/om-oss",
  "/opprett-konto",
  "/video/gi-en-god-bedring-overraskelse",
  "/overraskelse-pa-dora-med-matkurv",
  "/overraskelse-pa-doren",
  "/paskeegg-hjem-til-ansatte",
  "/baerekraftige-paskeegg-mindre-miljofotavtrykk",
  "/paaskeegg-til-ansatte",
  "/paskegaver",
  "/personvernaerklaring",
  "/privacy-policy-cookie-restriction-mode",
  "/registrer-bedriftskonto-volum",
  "/registreringen-er-komplett",
  "/returrett",
  "/send-blomster-i-norge",
  "/send-blomster-online",
  "/send-gaver",
  "/send-gaver-paa-dora",
  "/send-gift-basket-or-flower-for-new-parents-in-norway",
  "/send-julegaver",
  "/sende-blomster-og-sjokolade-gaver",
  "/sende-frkutkurv-gaver-paa-dora",
  "/sende-sjokolade-paa-dora",
  "/site-map",
  "/sjokolade-gaver",
  "/sjokolade-gaver-nettbutikk",
  "/sjokolade-konfekt-nettbutikk",
  "/sjokolade-som-firmagaver",
  "/sjokolade-som-gaver",
  "/sjokolade-til-bryllup",
  "/sjokoladekurv-som-gaver",
  "/sommeravslutningengaver",
  "/sommergave-for-forbindelser",
  "/sommergaver",
  "/sommergaver-levert-hjem",
  "/sommergaver-for-bedrifter",
  "/sommergaver-til-ansatte",
  "/sommergaver-til-ansatte-i-barnehagen",
  "/sommergaver-til-de-ansatte",
  "/sommergaver-til-kunder-og-ansatte",
  "/spiselige-gavepakker",
  "/spiselige-gaver",
  "/sympathy-and-holiday-gifts-norway",
  "/takkegave",
  "/send-blomster-oslo-norge-guide",
  "/swissupamp-typography",
  "/utforsk-sjokoladekreasjoner-skulpturer-kaker-levert-hele-norge",
  "/valentinesgave-paa-dora",
  "/valentines-gave-til-han",
  "/vanligste-sporsmal-om-paaske",
  "/vann_og_brus_paa_jobben",
  "/vi-har-fatt-din-beskjed",
  "/wine-and-champagne-gifts-norway",
  "/we-have-got-your-message",
  "/why-delikate-matgaver",
];

const CONTENT_SELECTOR = ".column.main";

// Attributes to always keep regardless of tag
const ALWAYS_KEEP = new Set(["class", "id", "style"]);

/**
 * Recursively removes empty elements (no text, no images, no meaningful children).
 */
function removeEmptyElements($, element) {
  $(element)
    .find("*")
    .each(function () {
      const el = $(this);
      const tag = el.prop("tagName").toLowerCase();

      // Skip tags that are meaningful even when "empty"
      if (["img", "br", "hr", "input", "textarea", "select"].includes(tag))
        return;

      const html = el.html() ? el.html().trim() : "";
      const text = el.text() ? el.text().trim() : "";

      if (html === "" && text === "") {
        el.remove();
      }
    });
}

/**
 * Cleans the HTML:
 * - Keeps: class, id, style, href (links), src/alt (images)
 * - Removes: all data-* attributes, event handlers, and any other attributes
 * - Removes: script, style tags, UI noise, product widgets, inputs, empty elements
 */
function cleanHTML($, selector) {
  const content = $(selector);
  if (!content.length) return "";

  // Remove Magento Product Widgets & dynamic blocks
  content.find('[data-content-type="products"]').remove();
  content.find('[data-content-type="block"]').remove();

  // Remove UI noise
  content
    .find(
      "script, style, button, .breadcrumbs, .page-title-wrapper, .action, .messages, .toolbar",
    )
    .remove();

  // Remove all input/form tags
  content.find("input, textarea, select, form").remove();

  // Strip unwanted attributes — keep class, id, style, and tag-specific ones
  content.find("*").each(function () {
    const el = $(this);
    const tagName = el.prop("tagName");
    const attributes = { ...el[0].attribs }; // clone to avoid mutation issues

    Object.keys(attributes).forEach((attr) => {
      // Always keep class, id, style
      if (ALWAYS_KEEP.has(attr)) return;

      // Keep href for links
      if (tagName === "A" && attr === "href") return;

      // Keep src and alt for images
      if (tagName === "IMG" && (attr === "src" || attr === "alt")) return;

      // Remove everything else (data-*, on*, role, aria-*, etc.)
      el.removeAttr(attr);
    });
  });

  // Remove empty divs/spans/p/section/article etc. (run twice to catch nested empties)
  removeEmptyElements($, content);
  removeEmptyElements($, content);

  return content.html() ? content.html().trim() : "";
}

async function scrapeAllPages() {
  try {
    console.log(`🎯 Starting scrape of ${HANDLES.length} pages...`);
    const results = [];
    let successCount = 0;
    let failCount = 0;

    for (let i = 0; i < HANDLES.length; i++) {
      const handle = HANDLES[i];
      const url = `${BASE_URL}${handle}`;

      try {
        console.log(`[${i + 1}/${HANDLES.length}] 🌐 Fetching: ${url}`);
        const { data: pageHtml } = await axios.get(url, {
          timeout: 15000,
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          },
        });

        const $ = cheerio.load(pageHtml);

        const title = $("h1").first().text().trim() || $("title").text().trim();

        // Derive clean handle slug (last segment)
        const slug = handle
          .split("/")
          .filter(Boolean)
          .pop()
          .replace(".html", "");

        const cleanContent = cleanHTML($, CONTENT_SELECTOR);

        results.push({
          Title: title,
          Handle: handle,
          Slug: slug,
          URL: url,
          Content: cleanContent,
          Template: "page",
        });

        successCount++;
        console.log(`   ✅ "${title}"`);
      } catch (e) {
        console.log(`   ❌ Error at ${url}: ${e.message}`);
        results.push({
          Title: "",
          Handle: handle,
          Slug: handle.split("/").filter(Boolean).pop(),
          URL: url,
          Content: "",
          Template: "page",
          Error: e.message,
        });
        failCount++;
      }

      // Small delay to prevent rate-limiting
      await new Promise((r) => setTimeout(r, 400));
    }

    // Generate CSV
    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(results);
    fs.writeFileSync("clean_pages3.csv", csv);

    console.log(`\n🎉 Done! "clean_pages3.csv" created.`);
    console.log(`   ✅ Success: ${successCount} pages`);
    console.log(`   ❌ Failed : ${failCount} pages`);
  } catch (error) {
    console.error("Scraper failed:", error.message);
  }
}

scrapeAllPages();
