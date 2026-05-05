import express from "express";
const router = express.Router();

import Category from "./models/category.js";

router.post("/save", async (req, res) => {
  try {
    const { userId, category } = req.body;

    if (!userId || !category) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const data = await Category.create({
      userId,
      category,
    });

    res.json({ success: true, data });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;