import express from "express";
import fs from "fs";
import path from "path";

import {
  createFoodLog,
  getFoodLogsByUserId,
  getFoodLogById,
  updateFoodLog,
  deleteFoodLog,
} from "../db/queries/food_logs.js";

import getUserFromToken from "../middleware/getUserFromToken.js";
import requireUser from "../middleware/requireUser.js";

const router = express.Router();
router.use(getUserFromToken);
router.use(requireUser);

// Load foods JSON once
const foodsFile = path.join(process.cwd(), "data", "food_items.json");
let foodData = [];
try {
  foodData = JSON.parse(fs.readFileSync(foodsFile, "utf-8"));
} catch (err) {
  console.error("Failed to read foods.json:", err.message);
}

// Helper: calculate nutrition
function calculateNutrition(food_item, quantity) {
  const qty = Number(quantity);
  const food = foodData.find(
    (f) => f.food_item.toLowerCase() === food_item.toLowerCase()
  );
  if (!food) return { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  return {
    calories: food.calories * qty,
    protein: food.protein * qty,
    carbs: food.carbs * qty,
    fat: food.fat * qty,
    fiber: food.fiber * qty,
  };
}

// GET all food logs for current user
router.get("/", async (req, res) => {
  try {
    const logs = await getFoodLogsByUserId(req.user.id);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST: create new food log
router.post("/", async (req, res) => {
  let { date, food_item, quantity, calories, protein, carbs, fat, fiber } =
    req.body;

  if (!date || !food_item || !quantity) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  // Auto-calculate nutrition if not provided
  if (
    calories == null ||
    protein == null ||
    carbs == null ||
    fat == null ||
    fiber == null
  ) {
    const calc = calculateNutrition(food_item, quantity);
    calories = calc.calories;
    protein = calc.protein;
    carbs = calc.carbs;
    fat = calc.fat;
    fiber = calc.fiber;
  }

  try {
    const log = await createFoodLog(
      req.user.id,
      date,
      food_item,
      quantity,
      "piece", // default unit, optional
      calories,
      protein,
      carbs,
      fat,
      fiber
    );
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT: update existing food log
router.put("/:id", async (req, res) => {
  try {
    const log = await getFoodById(req.params.id);
    if (!log) return res.status(404).json({ error: "Food log not found" });
    if (req.user.id !== log.user_id)
      return res.status(403).json({ error: "Forbidden" });

    let { date, food_item, quantity, calories, protein, carbs, fat, fiber } =
      req.body;

    if (!date || !food_item || !quantity) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Auto-calculate nutrition if not provided
    if (
      calories == null ||
      protein == null ||
      carbs == null ||
      fat == null ||
      fiber == null
    ) {
      const calc = calculateNutrition(food_item, quantity);
      calories = calc.calories;
      protein = calc.protein;
      carbs = calc.carbs;
      fat = calc.fat;
      fiber = calc.fiber;
    }

    const updated = await updateFood(
      req.params.id,
      date,
      food_item,
      quantity,
      "piece",
      calories,
      protein,
      carbs,
      fat,
      fiber
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE: remove food
router.delete("/:id", async (req, res) => {
  try {
    const log = await getFoodLogById(req.params.id);
    if (!log) return res.status(404).json({ error: "Food not found" });
    if (req.user.id !== log.user_id)
      return res.status(403).json({ error: "Forbidden" });

    const deleted = await deleteFoodLog(req.params.id);
    res.json(deleted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
