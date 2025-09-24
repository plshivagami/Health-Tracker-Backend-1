// src/api/encouragements.js
import express from "express";
import db from "../db/client.js";

const router = express.Router();

// Helper to get the latest milestone for a category
async function getEncouragement(category, userId) {
  try {
    let milestone = null;

    if (category === "Water") {
      const result = await db.query(
        `SELECT SUM(amount_oz) AS total 
         FROM water_logs 
         WHERE user_id = $1 AND DATE(date) = DATE(NOW())`,
        [userId]
      );
      const total = Number(result.rows[0]?.total) || 0;

      if (total >= 68) milestone = "68oz";
      else if (total >= 32) milestone = "32oz";
      else if (total > 0) milestone = "FirstLog";
    } else if (category === "Food") {
      const result = await db.query(
        `SELECT COUNT(*) AS count 
         FROM food_logs 
         WHERE user_id = $1 AND DATE(date) = DATE(NOW())`,
        [userId]
      );
      const count = Number(result.rows[0]?.count) || 0;

      if (count >= 20) milestone = "20Logs";
      else if (count >= 10) milestone = "10Logs";
      else if (count >= 5) milestone = "5Logs";
      else if (count >= 3) milestone = "3Meals";
      else if (count > 0) milestone = "FirstLog";
    }
    if (category === "Exercise") {
      const result = await db.query(
        `SELECT exercise_type, SUM(duration) AS total 
     FROM exercise_logs 
     WHERE user_id = $1 AND DATE(date) = DATE(NOW())
     GROUP BY exercise_type`,
        [userId]
      );

      const rows = result.rows;
      // rows: [{exercise_type: "Cardio", total: 20}, ...]
      for (const row of rows) {
        const type = row.exercise_type;
        const total = Number(row.total);
        if (type === "Cardio" && total >= 20) milestone = "Cardio20";
        else if (type === "Strength Training" && total >= 30)
          milestone = "Strength30";
        else if (type === "Flexibility Training" && total >= 15)
          milestone = "Flexibility15";
        else if (type === "Balance Training" && total >= 10)
          milestone = "Balance10";
        else if (total > 0) milestone = "5Logs"; // fallback for any type
      }
    } else if (category === "Sleep") {
      const result = await db.query(
        `SELECT COUNT(*) AS count 
         FROM sleep_logs 
         WHERE user_id = $1 AND DATE(date) = DATE(NOW())`,
        [userId]
      );
      const count = Number(result.rows[0]?.count) || 0;

      if (count >= 20) milestone = "20Logs";
      else if (count >= 10) milestone = "10Logs";
      else if (count >= 5) milestone = "5Logs";
      else if (count > 0) milestone = "FirstLog";
    }

    if (!milestone) return null;

    const msgRes = await db.query(
      "SELECT message FROM encouragements WHERE category = $1 AND milestone = $2",
      [category, milestone]
    );
    return msgRes.rows[0]?.message || null;
  } catch (err) {
    console.error(`Error fetching ${category} encouragement:`, err);
    return null; // fail gracefully
  }
}

// GET /api/encouragements/all/:userId
router.get("/all/:userId", async (req, res) => {
  const { userId } = req.params;
  const categories = ["Water", "Food", "Exercise", "Sleep"];
  const results = {};

  try {
    for (const cat of categories) {
      results[cat] = await getEncouragement(cat, userId);
    }
    res.json(results);
  } catch (err) {
    console.error("Error fetching all encouragements:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
