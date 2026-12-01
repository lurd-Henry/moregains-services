const { Pool } = require("pg");

let pool = null;

function getPool() {
  if (!process.env.DATABASE_URL) {
    const error = new Error(
      "Database configuration is missing."
    );

    error.statusCode = 503;
    throw error;
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,

      ssl: {
        rejectUnauthorized: false,
      },

      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on("error", (error) => {
      console.error(
        "Unexpected PostgreSQL pool error:",
        error.message
      );
    });
  }

  return pool;
}

async function query(text, params) {
  const database = getPool();
  return database.query(text, params);
}

module.exports = {
  query,
  getPool,
};
