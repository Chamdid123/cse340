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

export {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory
};