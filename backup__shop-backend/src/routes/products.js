import { Router } from "express";
import * as productService from "../services/productService.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const result = await productService.listProducts(req.query);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.post("/search", async (req, res, next) => {
  try {
    const result = await productService.searchProducts(req.body);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

router.get("/slug/:slug", async (req, res, next) => {
  try {
    const product = await productService.getProductBySlug(req.params.slug);
    if (!product) {
      return res.status(404).json({ success: false, error: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const product = await productService.getProductById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, error: "Product not found" });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const product = await productService.createProduct(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    if (
      err.message.includes("required") ||
      err.message.includes("not found") ||
      err.message.includes("exists") ||
      err.message.includes("Valid") ||
      err.message.includes("SKU")
    ) {
      return res.status(400).json({ success: false, error: err.message });
    }
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await productService.deleteProduct(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err.message.includes("not found")) {
      return res.status(404).json({ success: false, error: err.message });
    }
    next(err);
  }
});

export default router;
