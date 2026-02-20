const query = require('../db/query');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES, PROJECT_STATUS } = require('../constants/roles');
const {
  ensureCanViewProject,
  ensureCanManageAssignments,
  getProjectOrThrow
} = require('../utils/projectPermissions');

const createProject = asyncHandler(async (req, res) => {
  const { name, description, deadline, leadId } = req.body;

  if (leadId) {
    const leadCheck = await query('SELECT id, role FROM users WHERE id = $1', [leadId]);
    if (!leadCheck.rows[0] || leadCheck.rows[0].role !== ROLES.PROJECT_LEAD) {
      throw new ApiError(400, 'leadId must reference a user with PROJECT_LEAD role');
    }
  }

  const { rows } = await query(
    `INSERT INTO projects (name, description, deadline, status, lead_id, created_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, name, description, deadline, status, lead_id, created_by, created_at`,
    [name, description, deadline, PROJECT_STATUS.ACTIVE, leadId || null, req.user.id]
  );

  res.status(201).json({ project: rows[0] });
});

const listProjects = asyncHandler(async (req, res) => {
  let rows;

  if (req.user.role === ROLES.ADMIN) {
    ({ rows } = await query(
      `SELECT p.id, p.name, p.description, p.deadline, p.status, p.lead_id,
              u.name AS lead_name
       FROM projects p
       LEFT JOIN users u ON p.lead_id = u.id
       ORDER BY p.deadline ASC`
    ));
  } else if (req.user.role === ROLES.PROJECT_LEAD) {
    ({ rows } = await query(
      `SELECT p.id, p.name, p.description, p.deadline, p.status, p.lead_id,
              u.name AS lead_name
       FROM projects p
       LEFT JOIN users u ON p.lead_id = u.id
       WHERE p.lead_id = $1
       ORDER BY p.deadline ASC`,
      [req.user.id]
    ));
  } else {
    ({ rows } = await query(
      `SELECT p.id, p.name, p.description, p.deadline, p.status, p.lead_id,
              u.name AS lead_name
       FROM projects p
       INNER JOIN assignments a ON a.project_id = p.id
       LEFT JOIN users u ON p.lead_id = u.id
       WHERE a.user_id = $1
       ORDER BY p.deadline ASC`,
      [req.user.id]
    ));
  }

  res.json({ projects: rows });
});

const getProjectDetails = asyncHandler(async (req, res) => {
  const projectId = Number(req.params.id);
  const project = await ensureCanViewProject(req.user, projectId);

  const teamResult = await query(
    `SELECT DISTINCT u.id, u.name, u.email, u.role
     FROM users u
     WHERE u.id = (SELECT lead_id FROM projects WHERE id = $1)
     UNION
     SELECT u.id, u.name, u.email, u.role
     FROM assignments a
     INNER JOIN users u ON a.user_id = u.id
     WHERE a.project_id = $1
     ORDER BY name ASC`,
    [projectId]
  );

  const docsResult = await query(
    `SELECT id, project_id, original_name, mime_type, file_size, uploaded_by, upload_date
     FROM documents
     WHERE project_id = $1
     ORDER BY upload_date DESC`,
    [projectId]
  );

  res.json({
    project: {
      ...project,
      teamMembers: teamResult.rows,
      documents: docsResult.rows
    }
  });
});

const markProjectCompleted = asyncHandler(async (req, res) => {
  const projectId = Number(req.params.id);
  await getProjectOrThrow(projectId);

  const { rows } = await query(
    `UPDATE projects
     SET status = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING id, name, description, deadline, status, lead_id, updated_at`,
    [PROJECT_STATUS.COMPLETED, projectId]
  );

  res.json({ project: rows[0] });
});

const deleteProject = asyncHandler(async (req, res) => {
  const projectId = Number(req.params.id);
  const result = await query('DELETE FROM projects WHERE id = $1 RETURNING id', [projectId]);
  if (!result.rows[0]) {
    throw new ApiError(404, 'Project not found');
  }

  res.status(204).send();
});

const assignDeveloper = asyncHandler(async (req, res) => {
  const projectId = Number(req.params.id);
  const { developerId } = req.body;

  await ensureCanManageAssignments(req.user, projectId);

  const userCheck = await query('SELECT id, role FROM users WHERE id = $1', [developerId]);
  if (!userCheck.rows[0] || userCheck.rows[0].role !== ROLES.DEVELOPER) {
    throw new ApiError(400, 'developerId must reference a user with DEVELOPER role');
  }

  const { rows } = await query(
    `INSERT INTO assignments (project_id, user_id, assigned_by)
     VALUES ($1, $2, $3)
     ON CONFLICT (project_id, user_id)
     DO UPDATE SET assigned_by = EXCLUDED.assigned_by
     RETURNING id, project_id, user_id, assigned_by, created_at`,
    [projectId, developerId, req.user.id]
  );

  res.status(201).json({ assignment: rows[0] });
});

const removeAssignment = asyncHandler(async (req, res) => {
  const projectId = Number(req.params.id);
  const userId = Number(req.params.userId);

  await ensureCanManageAssignments(req.user, projectId);

  const result = await query(
    'DELETE FROM assignments WHERE project_id = $1 AND user_id = $2 RETURNING id',
    [projectId, userId]
  );

  if (!result.rows[0]) {
    throw new ApiError(404, 'Assignment not found');
  }

  res.status(204).send();
});

module.exports = {
  createProject,
  listProjects,
  getProjectDetails,
  markProjectCompleted,
  deleteProject,
  assignDeveloper,
  removeAssignment
};
