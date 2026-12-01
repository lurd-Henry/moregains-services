const express = require("express");
const router = express.Router();

const { query } = require("../config/db");

router.get("/database", async (req, res, next) => {
  try {
    const result = await query(
      "SELECT NOW() AS database_time, current_database() AS database_name"
    );

    res.status(200).json({
      success: true,
      message: "Database connection successful.",
      database: result.rows[0].database_name,
      timestamp: result.rows[0].database_time,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
