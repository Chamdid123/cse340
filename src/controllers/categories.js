import { body, validationResult } from 'express-validator';
import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    getProjectsByCategoryId
} from '../models/categories.js';

const categoryValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required')
        .isLength({ min: 3, max: 100 })
        .withMessage('Category name must be between 3 and 100 characters')
];

const showCategoriesPage = async (req, res, next) => {
    try {
        const categories = await getAllCategories();
        res.render('categories', {
            title: 'Service Categories',
            categories
        });
    } catch (error) {
        next(error);
    }
};

const showCategoryDetailsPage = async (req, res, next) => {
    try {
        const categoryId = req.params.id;
        const category = await getCategoryById(categoryId);
        if (!category) {
            const err = new Error('Category not found');
            err.status = 404;
            return next(err);
        }
        const projects = await getProjectsByCategoryId(categoryId);
        res.render('category', {
            title: category.name,
            category,
            projects
        });
    } catch (error) {
        next(error);
    }
};

const showNewCategoryForm = async (req, res) => {
    res.render('new-category', {
        title: 'Add New Category',
        formData: {},
        errors: []
    });
};

const processNewCategoryForm = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        const { name } = req.body;

        if (!errors.isEmpty()) {
            return res.status(400).render('new-category', {
                title: 'Add New Category',
                formData: { name },
                errors: errors.array()
            });
        }

        await createCategory(name);
        req.flash('success', 'Category created successfully.');
        res.redirect('/categories');
    } catch (error) {
        next(error);
    }
};

const showEditCategoryForm = async (req, res, next) => {
    try {
        const categoryId = req.params.id;
        const category = await getCategoryById(categoryId);
        if (!category) {
            const err = new Error('Category not found');
            err.status = 404;
            return next(err);
        }

        res.render('edit-category', {
            title: 'Edit Category',
            category,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

const processEditCategoryForm = async (req, res, next) => {
    try {
        const categoryId = req.params.id;
        const errors = validationResult(req);
        const { name } = req.body;

        if (!errors.isEmpty()) {
            return res.status(400).render('edit-category', {
                title: 'Edit Category',
                category: { categories_id: categoryId, name },
                errors: errors.array()
            });
        }

        const updatedId = await updateCategory(categoryId, name);
        if (!updatedId) {
            const err = new Error('Category not found');
            err.status = 404;
            return next(err);
        }

        req.flash('success', 'Category updated successfully.');
        res.redirect(`/category/${categoryId}`);
    } catch (error) {
        next(error);
    }
};

export {
    showCategoriesPage,
    showCategoryDetailsPage,
    showNewCategoryForm,
    processNewCategoryForm,
    showEditCategoryForm,
    processEditCategoryForm,
    categoryValidation
};