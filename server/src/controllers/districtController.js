const { getPool, query } = require("../config/db");

const {
  createAuditLog,
} = require("../services/auditLogService");

const {
  createNotification,
  notifyRole,
} = require("../services/notificationService");


// GET ALL DISTRICTS
async function getDistricts(req, res, next) {
  try {
    const isAdmin = [
      "operations_admin",
      "finance_admin",
      "super_admin",
    ].includes(req.user.role);

    const result = await query(
      `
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
      ${isAdmin ? "" : "WHERE d.status = 'active'"}
      GROUP BY d.id
      ORDER BY d.name ASC
      `
    );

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
  const pool = getPool();
  const client = await pool.connect();

  try {
    const {
      name,
      state,
      country,
      description,
    } = req.body;

    if (
      typeof name !== "string" ||
      typeof state !== "string" ||
      typeof country !== "string" ||
      !name.trim() ||
      !state.trim() ||
      !country.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "District name, state and country are required.",
      });
    }

    await client.query("BEGIN");

    const result = await client.query(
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
        typeof description === "string"
          ? description.trim() || null
          : null,
      ]
    );

    const district = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: "district_created",
      entityType: "district",
      entityId: district.id,
      description: `District ${district.name}, ${district.state} was created.`,
      oldValues: null,
      newValues: district,
      ipAddress: req.ip,
    });

    await notifyRole(
      "super_admin",
      "New District Created",
      `A new district, ${district.name}, ${district.state}, has been created.`,
      "general",
      district.id,
      client
    );

    await notifyRole(
      "operations_admin",
      "New District Created",
      `A new district, ${district.name}, ${district.state}, has been created.`,
      "general",
      district.id,
      client
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "District created successfully.",
      district,
    });

  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This district already exists in that state and country.",
      });
    }

    next(error);

  } finally {
    client.release();
  }
}


// UPDATE DISTRICT
async function updateDistrict(req, res, next) {
  const pool = getPool();
  const client = await pool.connect();

  try {
    const { id } = req.params;

    const {
      name,
      state,
      country,
      description,
      status,
    } = req.body;

    const allowedStatuses = ["active", "inactive"];

    if (
      status !== undefined &&
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid district status.",
      });
    }

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "District name cannot be empty.",
      });
    }

    if (
      state !== undefined &&
      (typeof state !== "string" || !state.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "District state cannot be empty.",
      });
    }

    if (
      country !== undefined &&
      (typeof country !== "string" || !country.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "District country cannot be empty.",
      });
    }

    await client.query("BEGIN");

    const existingResult = await client.query(
      `
      SELECT *
      FROM districts
      WHERE id = $1
      FOR UPDATE
      `,
      [id]
    );

    if (!existingResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "District not found.",
      });
    }

    const oldDistrict = existingResult.rows[0];

    const result = await client.query(
      `
      UPDATE districts
      SET
        name = COALESCE($1, name),
        state = COALESCE($2, state),
        country = COALESCE($3, country),
        description = CASE
          WHEN $4::boolean THEN $5
          ELSE description
        END,
        status = COALESCE($6, status)
      WHERE id = $7
      RETURNING *
      `,
      [
        name !== undefined ? name.trim() : null,
        state !== undefined ? state.trim() : null,
        country !== undefined ? country.trim() : null,
        description !== undefined,
        description !== undefined
          ? (typeof description === "string"
              ? description.trim() || null
              : null)
          : null,
        status || null,
        id,
      ]
    );

    const district = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: "district_updated",
      entityType: "district",
      entityId: district.id,
      description: `District ${district.name}, ${district.state} was updated.`,
      oldValues: oldDistrict,
      newValues: district,
      ipAddress: req.ip,
    });

    // Notify administrators if the district was deactivated.
    if (
      oldDistrict.status !== district.status &&
      district.status === "inactive"
    ) {
      await notifyRole(
        "operations_admin",
        "District Deactivated",
        `${district.name}, ${district.state} has been deactivated. Review agent assignments and operational activity.`,
        "general",
        district.id,
        client
      );

      await notifyRole(
        "super_admin",
        "District Deactivated",
        `${district.name}, ${district.state} has been deactivated.`,
        "general",
        district.id,
        client
      );
    }

    // Notify administrators if the district is reactivated.
    if (
      oldDistrict.status !== district.status &&
      district.status === "active"
    ) {
      await notifyRole(
        "operations_admin",
        "District Reactivated",
        `${district.name}, ${district.state} is active again.`,
        "general",
        district.id,
        client
      );
    }

    await client.query("COMMIT");

    return res.json({
      success: true,
      message: "District updated successfully.",
      district,
    });

  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A district with these details already exists.",
      });
    }

    next(error);

  } finally {
    client.release();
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
  const pool = getPool();
  const client = await pool.connect();

  try {
    const { agentId, districtId } = req.body;

    if (!agentId || !districtId) {
      return res.status(400).json({
        success: false,
        message: "Agent ID and district ID are required.",
      });
    }

    await client.query("BEGIN");

    const agentResult = await client.query(
      `
      SELECT
        u.id,
        u.full_name
      FROM users u
      JOIN agent_profiles ap
        ON ap.user_id = u.id
      WHERE u.id = $1
        AND u.role = 'agent'
        AND u.status = 'active'
      FOR UPDATE OF u
      `,
      [agentId]
    );

    if (!agentResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Active agent not found.",
      });
    }

    const agent = agentResult.rows[0];

    const districtResult = await client.query(
      `
      SELECT *
      FROM districts
      WHERE id = $1
        AND status = 'active'
      FOR UPDATE
      `,
      [districtId]
    );

    if (!districtResult.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Active district not found.",
      });
    }

    const district = districtResult.rows[0];

    const result = await client.query(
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

    // Avoid duplicate notifications and audit entries.
    if (!result.rows.length) {
      await client.query("COMMIT");

      return res.json({
        success: true,
        message: "Agent is already assigned to this district.",
        assignment: null,
      });
    }

    const assignment = result.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: "agent_assigned_to_district",
      entityType: "agent_district_assignment",
      entityId: assignment.id,
      description: `${agent.full_name} was assigned to ${district.name}, ${district.state}.`,
      oldValues: null,
      newValues: {
        agent_id: agentId,
        agent_name: agent.full_name,
        district_id: districtId,
        district_name: district.name,
      },
      ipAddress: req.ip,
    });

    await createNotification(
      agentId,
      "New District Assignment",
      `You have been assigned to ${district.name}, ${district.state}. You can now access eligible customers and applications in this district.`,
      "general",
      districtId,
      client
    );

    await notifyRole(
      "operations_admin",
      "Agent District Assignment",
      `${agent.full_name} has been assigned to ${district.name}, ${district.state}.`,
      "general",
      districtId,
      client
    );

    await notifyRole(
      "super_admin",
      "Agent District Assignment",
      `${agent.full_name} has been assigned to ${district.name}, ${district.state}.`,
      "general",
      districtId,
      client
    );

    await client.query("COMMIT");

    return res.status(201).json({
      success: true,
      message: "Agent assigned to district successfully.",
      assignment,
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);

  } finally {
    client.release();
  }
}


// REMOVE AGENT FROM DISTRICT
async function removeAgent(req, res, next) {
  const pool = getPool();
  const client = await pool.connect();

  try {
    const { agentId, districtId } = req.params;

    await client.query("BEGIN");

    const result = await client.query(
      `
      DELETE FROM agent_district_assignments
      WHERE agent_id = $1
        AND district_id = $2
      RETURNING *
      `,
      [agentId, districtId]
    );

    if (!result.rows.length) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        success: false,
        message: "Agent assignment not found.",
      });
    }

    const assignment = result.rows[0];

    const detailsResult = await client.query(
      `
      SELECT
        u.full_name,
        d.name AS district_name,
        d.state
      FROM users u
      CROSS JOIN districts d
      WHERE u.id = $1
        AND d.id = $2
      `,
      [agentId, districtId]
    );

    const details = detailsResult.rows[0];

    await createAuditLog(client, {
      userId: req.user.id,
      action: "agent_removed_from_district",
      entityType: "agent_district_assignment",
      entityId: assignment.id,
      description: details
        ? `${details.full_name} was removed from ${details.district_name}, ${details.state}.`
        : "Agent was removed from a district.",
      oldValues: {
        agent_id: agentId,
        district_id: districtId,
      },
      newValues: null,
      ipAddress: req.ip,
    });

    await createNotification(
      agentId,
      "District Assignment Removed",
      details
        ? `Your assignment to ${details.district_name}, ${details.state}, has been removed.`
        : "One of your district assignments has been removed.",
      "general",
      districtId,
      client
    );

    await notifyRole(
      "operations_admin",
      "Agent District Assignment Removed",
      details
        ? `${details.full_name} has been removed from ${details.district_name}, ${details.state}.`
        : "An agent district assignment has been removed.",
      "general",
      districtId,
      client
    );

    await notifyRole(
      "super_admin",
      "Agent District Assignment Removed",
      details
        ? `${details.full_name} has been removed from ${details.district_name}, ${details.state}.`
        : "An agent district assignment has been removed.",
      "general",
      districtId,
      client
    );

    await client.query("COMMIT");

    return res.json({
      success: true,
      message: "Agent removed from district successfully.",
    });

  } catch (error) {
    await client.query("ROLLBACK");
    next(error);

  } finally {
    client.release();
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
