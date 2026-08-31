import cors from "cors";
import express from "express";
import { products } from "./products.js";

const app = express();
const port = process.env.PORT || 3001;
const orders = [];

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/products", (_req, res) => {
  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const product = products.find((item) => item.id === req.params.id);
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }
  res.json(product);
});

app.get("/api/orders", (_req, res) => {
  res.json(orders);
});

app.post("/api/orders", (req, res) => {
  const { customerName, email, address, items } = req.body ?? {};

  if (!customerName || !email || !address) {
    res.status(400).json({ error: "Name, email, and address are required." });
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: "Add at least one bouquet to your order." });
    return;
  }

  const lineItems = [];
  for (const item of items) {
    const product = products.find((entry) => entry.id === item.productId);
    if (!product) {
      res.status(400).json({ error: `Unknown product: ${item.productId}` });
      return;
    }
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      res.status(400).json({ error: "Each item needs a quantity of 1 or more." });
      return;
    }
    lineItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
    });
  }

  const total = lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    id: `FS-${String(orders.length + 1).padStart(4, "0")}`,
    customerName: String(customerName).trim(),
    email: String(email).trim(),
    address: String(address).trim(),
    items: lineItems,
    total,
    createdAt: new Date().toISOString(),
  };

  orders.push(order);
  res.status(201).json(order);
});

app.listen(port, () => {
  console.log(`Flower Shop API on http://localhost:${port}`);
});
