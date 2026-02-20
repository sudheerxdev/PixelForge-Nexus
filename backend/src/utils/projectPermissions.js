const query = require('../db/query');
const ApiError = require('./ApiError');
const { ROLES } = require('../constants/roles');

const getProjectOrThrow = async (projectId) => {
  const { rows } = await query(
    `SELECT id, name, description, deadline, status, lead_id, created_by, created_at, updated_at
     FROM projects
     WHERE id = $1`,
    [projectId]
  );

  if (!rows[0]) {
    throw new ApiError(404, 'Project not found');
  }

  return rows[0];
};

const isLeadOwner = (user, project) => (
  user.role === ROLES.PROJECT_LEAD && Number(project.lead_id) === Number(user.id)
);

const isAdmin = (user) => user.role === ROLES.ADMIN;

const isDeveloperAssigned = async (userId, projectId) => {
  const { rows } = await query(
    'SELECT 1 FROM assignments WHERE project_id = $1 AND user_id = $2',
    [projectId, userId]
  );

  return Boolean(rows[0]);
};

const ensureCanViewProject = async (user, projectId) => {
  const project = await getProjectOrThrow(projectId);

  // Admins and owning leads can access project resources directly.
  if (isAdmin(user) || isLeadOwner(user, project)) {
    return project;
  }

  // Developers must be explicitly assigned to prevent horizontal privilege escalation.
  if (user.role === ROLES.DEVELOPER) {
    const assigned = await isDeveloperAssigned(user.id, projectId);
    if (!assigned) {
      throw new ApiError(403, 'You are not assigned to this project');
    }
    return project;
  }

  throw new ApiError(403, 'You do not have permission to view this project');
};

const ensureCanManageAssignments = async (user, projectId) => {
  const project = await getProjectOrThrow(projectId);

  if (isAdmin(user) || isLeadOwner(user, project)) {
    return project;
  }

  throw new ApiError(403, 'You do not have permission to manage this project team');
};

const ensureCanUploadDocument = async (user, projectId) => {
  const project = await getProjectOrThrow(projectId);

  if (isAdmin(user) || isLeadOwner(user, project)) {
    return project;
  }

  throw new ApiError(403, 'You do not have permission to upload documents to this project');
};

module.exports = {
  getProjectOrThrow,
  ensureCanViewProject,
  ensureCanManageAssignments,
  ensureCanUploadDocument,
  isDeveloperAssigned
};
