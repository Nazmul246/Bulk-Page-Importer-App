const axios = require("axios");
const fs = require("fs");
const csv = require("csv-parser");

// --- CONFIGURATION ---
const SHOP_NAME = "giftsnorway"; // e.g., 'everhygienic'
const CLIENT_ID = "place your client id here";
const CLIENT_SECRET = "place your client secret here";
const CSV_FILE = "test_main_clean_pages.csv";
const API_VERSION = "2026-04";

// --- 1. GET ACCESS TOKEN ---
async function getAccessToken() {
  try {
    const response = await axios.post(
      `https://${SHOP_NAME}.myshopify.com/admin/oauth/access_token`,
      {
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        grant_type: "client_credentials",
      },
    );
    return response.data.access_token;
  } catch (error) {
    console.error(
      "❌ Token Error:",
      error.response ? error.response.data : error.message,
    );
    return null;
  }
}

// --- 2. UPLOAD PAGES ---
async function run() {
  const token = await getAccessToken();
  if (!token) return;

  const url = `https://${SHOP_NAME}.myshopify.com/admin/api/${API_VERSION}/pages.json`;
  const results = [];

  // Read CSV file
  fs.createReadStream(CSV_FILE)
    .pipe(csv())
    .on("data", (data) => results.push(data))
    .on("end", async () => {
      console.log(`🚀 Starting upload for ${results.length} pages...`);

      for (const row of results) {
        const payload = {
          page: {
            title: row.Title,
            handle: row.Handle,
            body_html: row.Content || "",
            template_suffix: row.Template,
          },
        };

        try {
          await axios.post(url, payload, {
            headers: {
              "X-Shopify-Access-Token": token,
              "Content-Type": "application/json",
            },
          });
          console.log(`✅ Created: ${row.Title}`);
        } catch (err) {
          console.error(
            `❌ Failed: ${row.Title} - ${err.response?.data?.errors || err.message}`,
          );
        }

        // Wait 500ms to stay under Shopify's rate limit
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
      console.log("🎉 All done!");
    });
}

run();
