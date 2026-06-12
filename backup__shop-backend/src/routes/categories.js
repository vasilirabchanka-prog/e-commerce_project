import { Router } from "express";
import * as categoryService from "../services/categoryService.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const categories = await categoryService.listCategories();
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
});

router.get("/tree", async (req, res, next) => {
  try {
    const tree = await categoryService.listCategoryTree();
    res.json({ success: true, data: tree });
  } catch (err) {
    next(err);
  }
});

router.get("/slug/:slug", async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryBySlug(req.params.slug);
    if (!category) {
      return res.status(404).json({ success: false, error: "Category not found" });
    }
    res.json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const category = await categoryService.getCategoryById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, error: "Category not found" });
    }
    res.json({ success: true, data: category });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const category = await categoryService.createCategory(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (err) {
    if (err.message.includes("required") || err.message.includes("exists")) {
      return res.status(400).json({ success: false, error: err.message });
    }
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const result = await categoryService.deleteCategory(req.params.id);
    res.json({ success: true, data: result });
  } catch (err) {
    if (err.message.includes("not found")) {
      return res.status(404).json({ success: false, error: err.message });
    }
    if (err.message.includes("Cannot delete")) {
      return res.status(409).json({ success: false, error: err.message });
    }
    next(err);
  }
});

export default router;
