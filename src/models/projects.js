import db from './db.js';

const getAllProjects = async () => {
  const query = `
    SELECT
      p.service_project_id,
      p.organization_id,
      p.name,
      p.description,
      p.location,
      p.project_date,
      o.name AS organization_name
    FROM service_project p
    JOIN organization o ON p.organization_id = o.organization_id
    ORDER BY p.project_date;
  `;
  const result = await db.query(query);
  return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
  const query = `
    SELECT
      service_project_id,
      organization_id,
      name,
      description,
      location,
      project_date
    FROM service_project
    WHERE organization_id = $1
    ORDER BY project_date;
  `;
  const result = await db.query(query, [organizationId]);
  return result.rows;
};

const getProjectById = async (projectId) => {
  const query = `
    SELECT
      p.service_project_id,
      p.organization_id,
      p.name,
      p.description,
      p.location,
      p.project_date,
      o.name AS organization_name
    FROM service_project p
    JOIN organization o ON p.organization_id = o.organization_id
    WHERE p.service_project_id = $1;
  `;
  const result = await db.query(query, [projectId]);
  return result.rows.length > 0 ? result.rows[0] : null;
};

const createProject = async (name, description, location, projectDate, organizationId) => {
  const query = `
    INSERT INTO service_project (name, description, location, project_date, organization_id)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING service_project_id;
  `;
  const result = await db.query(query, [name, description, location, projectDate, organizationId]);
  if (result.rows.length === 0) {
    throw new Error('Failed to create service project');
  }
  return result.rows[0].service_project_id;
};

const updateProject = async (projectId, name, description, location, projectDate, organizationId) => {
  const query = `
    UPDATE service_project
    SET
      name = $1,
      description = $2,
      location = $3,
      project_date = $4,
      organization_id = $5
    WHERE service_project_id = $6
    RETURNING service_project_id;
  `;
  const result = await db.query(query, [
    name,
    description,
    location,
    projectDate,
    organizationId,
    projectId
  ]);
  return result.rows.length > 0 ? result.rows[0].service_project_id : null;
};

export {
  getAllProjects,
  getProjectsByOrganizationId,
  getProjectById,
  createProject,
  updateProject
};