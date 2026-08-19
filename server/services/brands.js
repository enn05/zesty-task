const url = "https://www.zesty.io/-/gql/customer_brands.json";

async function fetchBrands() {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const error = new Error(`GET ${url} failed: ${response.status}`);
    throw error;
  }

  const data = await response.json();
  return data;
}

const ASSET_VARIANT =
  /[-\s](white|grey|gray|black|homepage|fullcolor|icon|logo)$|[-\s]\d+x\d+(-\w+)?$/i;

function isValidName(value) {
  if (typeof value !== "string") return false;
  const name = value.trim();
  if (name === "") return false;
  if (ASSET_VARIANT.test(name)) return false;
  return true;
}

function extractCustomerNames(records) {
  if (!Array.isArray(records)) {
    throw new Error("Expected the feed to be an array of records.");
  }

  const seen = new Set();
  const names = [];

  for (const record of records) {
    const value = record?.customer_name;
    if (!isValidName(value)) continue;

    const name = value.trim();
    const key = name.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    names.push(name);
  }

  return names;
}

module.exports = {
  fetchBrands,
  isValidName,
  extractCustomerNames,
};
