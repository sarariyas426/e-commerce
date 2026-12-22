require("dotenv").config();

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const mongoose = require("mongoose");
const Product = require("./models/Product");

const legacyCategoryMap = {
  Coffee: "Hot Coffee",
  Tea: "Tea & Other Drinks",
  Juices: "Tea & Other Drinks",
  Snacks: "Food & Snacks",
};

const seedMenu = async () => {
  const menuPath = path.join(__dirname, "../frontend/src/pages/Menu.jsx");
  const source = fs.readFileSync(menuPath, "utf8");
  const catalogMatch = source.match(
    /export const products = (\[[\s\S]*?\n\]);/
  );

  if (!catalogMatch) {
    throw new Error("Could not find the existing menu catalog to import");
  }

  const catalog = vm.runInNewContext(catalogMatch[1]);
  await mongoose.connect(
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/brew_haven"
  );

  const existingProducts = await Product.find().select("name category");
  const existingKeys = new Set(
    existingProducts.map((product) => {
      const category = legacyCategoryMap[product.category] || product.category;
      return `${category.toLowerCase()}|${product.name.trim().toLowerCase()}`;
    })
  );

  const productsToInsert = catalog
    .map((product) => ({
      ...product,
      category: legacyCategoryMap[product.category] || product.category,
    }))
    .filter((product) => {
      const key = `${product.category.toLowerCase()}|${product.name.trim().toLowerCase()}`;
      if (existingKeys.has(key)) {
        return false;
      }
      existingKeys.add(key);
      return true;
    })
    .map((product) => ({
      name: product.name,
      description: product.description || "",
      price: Math.round(Number(product.price) * 100),
      category: product.category,
      image: product.image || "",
      status: "Active",
    }));

  if (productsToInsert.length > 0) {
    await Product.insertMany(productsToInsert);
  }

  console.log(
    `Menu import complete. Added ${productsToInsert.length} products; existing products were preserved.`
  );
};

seedMenu()
  .catch((error) => {
    console.error("Menu import failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
