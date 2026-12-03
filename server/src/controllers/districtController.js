const { query } = require("../config/db");

// GET ALL DISTRICTS
async function getDistricts(req, res, next) {
  try {
    const result = await query(`
      SELECT
        d.id,
        d.name,
        d.state,
        d.country,
        d.description,
        d.status,
        d.created_at,
        COUNT(DISTINCT ada.agent_id)::int AS agent_count
      FROM districts d
      LEFT JOIN agent_district_assignments ada
        ON ada.district_id = d.id
      GROUP BY d.id
      ORDER BY d.name ASC
    `);

    res.json({
      success: true,
      districts: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

// CREATE DISTRICT
async function createDistrict(req, res, next) {
  try {
    const { name, state, country, description } = req.body;

    if (!name || !state || !country) {
      return res.status(400).json({
        success: false,
        message: "District name, state and country are required.",
      });
    }

    const result = await query(
      `
      INSERT INTO districts (
        name,
        state,
        country,
        description
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [
        name.trim(),
        state.trim(),
        country.trim(),
        description?.trim() || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: "District created successfully.",
      district: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This district already exists in that state and country.",
      });
    }

    next(error);
  }
}

// UPDATE DISTRICT
async function updateDistrict(req, res, next) {
  try {
    const { id } = req.params;
    const { name, state, country, description, status } = req.body;

    const result = await query(
      `
      UPDATE districts
      SET
        name = COALESCE($1, name),
        state = COALESCE($2, state),
        country = COALESCE($3, country),
        description = COALESCE($4, description),
        status = COALESCE($5, status)
      WHERE id = $6
      RETURNING *
      `,
      [
        name?.trim() || null,
        state?.trim() || null,
        country?.trim() || null,
        description?.trim() || null,
        status || null,
        id,
      ]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "District not found.",
      });
    }

    res.json({
      success: true,
      message: "District updated successfully.",
      district: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A district with these details already exists.",
      });
    }

    next(error);
  }
}

// GET AGENTS AND THEIR DISTRICTS
async function getAgents(req, res, next) {
  try {
    const result = await query(`
      SELECT
        u.id AS user_id,
        u.full_name,
        u.email,
        u.phone,
        u.status AS account_status,
        ap.agent_code,
        ap.status AS agent_status,
        COALESCE(
          JSON_AGG(
            JSON_BUILD_OBJECT(
              'id', d.id,
              'name', d.name,
              'state', d.state
            )
          ) FILTER (WHERE d.id IS NOT NULL),
          '[]'
        ) AS districts
      FROM users u
      JOIN agent_profiles ap
        ON ap.user_id = u.id
      LEFT JOIN agent_district_assignments ada
        ON ada.agent_id = u.id
      LEFT JOIN districts d
        ON d.id = ada.district_id
      WHERE u.role = 'agent'
      GROUP BY u.id, ap.user_id
      ORDER BY u.full_name ASC
    `);

    res.json({
      success: true,
      agents: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

// ASSIGN AGENT TO DISTRICT
async function assignAgent(req, res, next) {
  try {
    const { agentId, districtId } = req.body;

    if (!agentId || !districtId) {
      return res.status(400).json({
        success: false,
        message: "Agent ID and district ID are required.",
      });
    }

    const agent = await query(
      `
      SELECT u.id
      FROM users u
      JOIN agent_profiles ap ON ap.user_id = u.id
      WHERE u.id = $1
        AND u.role = 'agent'
        AND u.status = 'active'
      `,
      [agentId]
    );

    if (!agent.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Active agent not found.",
      });
    }

    const district = await query(
      `
      SELECT id
      FROM districts
      WHERE id = $1
        AND status = 'active'
      `,
      [districtId]
    );

    if (!district.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Active district not found.",
      });
    }

    const result = await query(
      `
      INSERT INTO agent_district_assignments (
        agent_id,
        district_id
      )
      VALUES ($1, $2)
      ON CONFLICT (agent_id, district_id) DO NOTHING
      RETURNING *
      `,
      [agentId, districtId]
    );

    res.status(result.rows.length ? 201 : 200).json({
      success: true,
      message: result.rows.length
        ? "Agent assigned to district successfully."
        : "Agent is already assigned to this district.",
      assignment: result.rows[0] || null,
    });
  } catch (error) {
    next(error);
  }
}

// REMOVE AGENT FROM DISTRICT
async function removeAgent(req, res, next) {
  try {
    const { agentId, districtId } = req.params;

    const result = await query(
      `
      DELETE FROM agent_district_assignments
      WHERE agent_id = $1
        AND district_id = $2
      RETURNING *
      `,
      [agentId, districtId]
    );

    if (!result.rows.length) {
      return res.status(404).json({
        success: false,
        message: "Agent assignment not found.",
      });
    }

    res.json({
      success: true,
      message: "Agent removed from district successfully.",
    });
  } catch (error) {
    next(error);
  }
}

// GET THE LOGGED-IN AGENT'S DISTRICTS
async function getMyDistricts(req, res, next) {
  try {
    const result = await query(
      `
      SELECT
        d.id,
        d.name,
        d.state,
        d.country,
        d.description
      FROM agent_district_assignments ada
      JOIN districts d
        ON d.id = ada.district_id
      WHERE ada.agent_id = $1
        AND d.status = 'active'
      ORDER BY d.name ASC
      `,
      [req.user.id]
    );

    res.json({
      success: true,
      districts: result.rows,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getDistricts,
  createDistrict,
  updateDistrict,
  getAgents,
  assignAgent,
  removeAgent,
  getMyDistricts,
};
