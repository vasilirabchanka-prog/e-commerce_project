import { Router } from "express";
import * as searchService from "../services/searchService.js";

const router = Router();

router.get("/suggest", async (req, res, next) => {
  try {
    const data = await searchService.suggest(req.query.q || "");
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.get("/facets", async (req, res, next) => {
  try {
    const data = await searchService.getFacets(req.query);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
