const express = require("express");
const expressLayouts = require("express-ejs-layouts");
const { fetchBrands, extractCustomerNames } = require("./services/brands.js");

const app = express();
app.use(express.json());
app.use(express.static("public"));
app.set("view engine", "ejs");
app.use(expressLayouts);

// app.get("/", async (req, res) => {
//   try {
//     const brands = await fetchBrands();
//     const extractedNames = extractCustomerNames(brands);
//     console.log(extractedNames);
//     res.render("index", {
//       names: extractedNames,
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(400).render("status", {
//       error: "Bad Request",
//       message: "The request had bad syntax or could not be read.",
//     });
//   }
// });

app.get("/", (req, res) => res.render("index"));

app.get("/api/names", async (req, res) => {
  try {
    const brands = await fetchBrands();
    res.json({ names: extractCustomerNames(brands) });
  } catch (error) {
    res.status(502).json({ error: "Could not load brands." });
  }
});

app.use((req, res) => {
  res.status(404).render("status", {
    error: "Page not found",
    message: "That route doesn't exist on this server.",
  });
});

app.listen(3000, () => {
  console.log("running on :3000");
  console.log(new Date());
});
