export const ROLE_LABELS = {
  ADMIN: 'Admin',
  PROJECT_LEAD: 'Project Lead',
  DEVELOPER: 'Developer'
};

export const isAdmin = (user) => user?.role === 'ADMIN';
export const isLead = (user) => user?.role === 'PROJECT_LEAD';
export const isDeveloper = (user) => user?.role === 'DEVELOPER';
