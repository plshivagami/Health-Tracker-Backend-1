import db from "../client.js";

// Create a new food log
export async function createFoodLog(
  userId,
  date,
  food_item,
  quantity,
  unit,
  calories,
  protein,
  carbs,
  fat,
  fiber
) {
  const sql = `
    INSERT INTO food_logs
      (user_id, date, food_item, quantity, unit, calories, protein, carbs, fat, fiber)
    VALUES
      ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
    RETURNING *
  `;
  const {
    rows: [foodLog],
  } = await db.query(sql, [
    userId,
    date,
    food_item,
    quantity,
    unit,
    calories,
    protein,
    carbs,
    fat,
    fiber,
  ]);
  return foodLog;
}

// Get all logs for a user
export async function getFoodLogsByUserId(userId) {
  const sql = `
    SELECT *
    FROM food_logs
    WHERE user_id = $1
    ORDER BY date DESC
  `;
  const { rows: logs } = await db.query(sql, [userId]);
  return logs;
}

// Get a single food log by ID
export async function getFoodLogById(id) {
  const sql = `
    SELECT *
    FROM food_logs
    WHERE id = $1
  `;
  const {
    rows: [foodLog],
  } = await db.query(sql, [id]);
  return foodLog;
}

// Update a food log
export async function updateFoodLog(
  id,
  date,
  food_item,
  quantity,
  unit,
  calories,
  protein,
  carbs,
  fat,
  fiber
) {
  const sql = `
    UPDATE food_logs
    SET date=$1, food_item=$2, quantity=$3, unit=$4,
        calories=$5, protein=$6, carbs=$7, fat=$8, fiber=$9
    WHERE id=$10
    RETURNING *
  `;
  const {
    rows: [foodLog],
  } = await db.query(sql, [
    date,
    food_item,
    quantity,
    unit,
    calories,
    protein,
    carbs,
    fat,
    fiber,
    id,
  ]);
  return foodLog;
}

// Delete a food log
export async function deleteFoodLog(id) {
  const sql = `
    DELETE FROM food_logs
    WHERE id=$1
    RETURNING *
  `;
  const {
    rows: [foodLog],
  } = await db.query(sql, [id]);
  return foodLog;
}
