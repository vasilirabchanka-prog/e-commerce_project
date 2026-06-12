import { Router } from "express";
import * as savedSearchService from "../services/savedSearchService.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const data = await savedSearchService.listSavedSearches(req.query.guestId);
    res.json({ success: true, data });
  } catch (err) {
    if (err.message.includes("required")) {
      return res.status(400).json({ success: false, error: err.message });
    }
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const data = await savedSearchService.createSavedSearch(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    if (err.message.includes("required")) {
      return res.status(400).json({ success: false, error: err.message });
    }
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const data = await savedSearchService.deleteSavedSearch(
      req.params.id,
      req.query.guestId
    );
    res.json({ success: true, data });
  } catch (err) {
    if (err.message.includes("not found") || err.message.includes("Not allowed")) {
      return res.status(404).json({ success: false, error: err.message });
    }
    next(err);
  }
});

export default router;
