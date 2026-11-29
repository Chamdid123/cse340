import db from './db.js';

const getAllCategories = async () => {
  const query = `
    SELECT categories_id, name
    FROM categories
    ORDER BY name;
  `;
  const result = await db.query(query);
  return result.rows;
};

const getCategoryById = async (categoryId) => {
  const query = `
    SELECT categories_id, name
    FROM categories
    WHERE categories_id = $1;
  `;
  const result = await db.query(query, [categoryId]);
  return result.rows.length > 0 ? result.rows[0] : null;
};

const createCategory = async (name) => {
  const query = `
    INSERT INTO categories (name)
    VALUES ($1)
    RETURNING categories_id;
  `;
  const result = await db.query(query, [name]);
  if (result.rows.length === 0) {
    throw new Error('Failed to create category');
  }
  return result.rows[0].categories_id;
};

const updateCategory = async (categoryId, name) => {
  const query = `
    UPDATE categories
    SET name = $1
    WHERE categories_id = $2
    RETURNING categories_id;
  `;
  const result = await db.query(query, [name, categoryId]);
  return result.rows.length > 0 ? result.rows[0].categories_id : null;
};

const getCategoriesByProjectId = async (projectId) => {
  const query = `
    SELECT c.categories_id, c.name
    FROM categories c
    JOIN project_categories pc ON c.categories_id = pc.categories_id
    WHERE pc.service_project_id = $1
    ORDER BY c.name;
  `;
  const result = await db.query(query, [projectId]);
  return result.rows;
};

const getProjectsByCategoryId = async (categoryId) => {
  const query = `
    SELECT
      p.service_project_id,
      p.name,
      p.description,
      p.location,
      p.project_date
    FROM service_project p
    JOIN project_categories pc ON p.service_project_id = pc.service_project_id
    WHERE pc.categories_id = $1
    ORDER BY p.project_date;
  `;
  const result = await db.query(query, [categoryId]);
  return result.rows;
};

const updateProjectCategories = async (projectId, categoryIds) => {
  await db.query('DELETE FROM project_categories WHERE service_project_id = $1;', [projectId]);

  for (const categoryId of categoryIds) {
    await db.query(
      'INSERT INTO project_categories (service_project_id, categories_id) VALUES ($1, $2);',
      [projectId, categoryId]
    );
  }
};

export {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  getCategoriesByProjectId,
  getProjectsByCategoryId,
  updateProjectCategories
};