const axios = require("axios");
const fs = require("fs");
const csv = require("csv-parser");
require("dotenv").config();

// --- CONFIGURATION ---
const SHOP_NAME = process.env.SHOP_NAME;
const CLIENT_ID = process.env.CLIENT_ID;
const CLIENT_SECRET = process.env.CLIENT_SECRET;
const CSV_FILE = process.env.CSV_FILE;
const API_VERSION = process.env.API_VERSION;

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
