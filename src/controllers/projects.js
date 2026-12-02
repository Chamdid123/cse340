import { body, validationResult } from 'express-validator';
import {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    addVolunteer,
    removeVolunteer,
    isUserVolunteering
} from '../models/projects.js';
import { getAllOrganizations } from '../models/organizations.js';
import {
    getAllCategories,
    getCategoriesByProjectId,
    updateProjectCategories
} from '../models/categories.js';

const projectValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Project name is required')
        .isLength({ min: 3, max: 45 })
        .withMessage('Project name must be between 3 and 45 characters'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required')
        .isLength({ min: 3, max: 255 })
        .withMessage('Description must be between 3 and 255 characters'),
    body('location')
        .trim()
        .notEmpty()
        .withMessage('Location is required')
        .isLength({ min: 3, max: 150 })
        .withMessage('Location must be between 3 and 150 characters'),
    body('projectDate')
        .notEmpty()
        .withMessage('Project date is required')
        .isISO8601()
        .withMessage('Please provide a valid date'),
    body('organizationId')
        .notEmpty()
        .withMessage('Organization is required')
        .isInt({ min: 1 })
        .withMessage('Please select a valid organization')
];

const showProjectsPage = async (req, res, next) => {
    try {
        const projects = await getAllProjects();
        res.render('projects', {
            title: 'Service Projects',
            projects
        });
    } catch (error) {
        next(error);
    }
};

const showProjectDetailsPage = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectById(projectId);
        if (!project) {
            const err = new Error('Service project not found');
            err.status = 404;
            return next(err);
        }
        const categories = await getCategoriesByProjectId(projectId);

        let isVolunteering = false;
        if (req.session && req.session.user) {
            isVolunteering = await isUserVolunteering(req.session.user.user_id, projectId);
        }

        res.render('project', {
            title: project.name,
            project,
            categories,
            user: req.session ? req.session.user : null,
            isVolunteering
        });
    } catch (error) {
        next(error);
    }
};

const showNewProjectForm = async (req, res, next) => {
    try {
        const organizations = await getAllOrganizations();
        res.render('new-project', {
            title: 'Add New Service Project',
            organizations,
            formData: {},
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

const processNewProjectForm = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        const { name, description, location, projectDate, organizationId } = req.body;

        if (!errors.isEmpty()) {
            const organizations = await getAllOrganizations();
            return res.status(400).render('new-project', {
                title: 'Add New Service Project',
                organizations,
                formData: { name, description, location, projectDate, organizationId },
                errors: errors.array()
            });
        }

        await createProject(name, description, location, projectDate, organizationId);
        req.flash('success', 'Service project created successfully.');
        res.redirect('/projects');
    } catch (error) {
        next(error);
    }
};

const showEditProjectForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectById(projectId);
        if (!project) {
            const err = new Error('Service project not found');
            err.status = 404;
            return next(err);
        }

        const organizations = await getAllOrganizations();
        res.render('edit-project', {
            title: 'Edit Service Project',
            project,
            organizations,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

const processEditProjectForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const errors = validationResult(req);
        const { name, description, location, projectDate, organizationId } = req.body;

        if (!errors.isEmpty()) {
            const organizations = await getAllOrganizations();
            return res.status(400).render('edit-project', {
                title: 'Edit Service Project',
                project: {
                    service_project_id: projectId,
                    name,
                    description,
                    location,
                    project_date: projectDate,
                    organization_id: Number(organizationId)
                },
                organizations,
                errors: errors.array()
            });
        }

        const updatedId = await updateProject(
            projectId,
            name,
            description,
            location,
            projectDate,
            organizationId
        );
        if (!updatedId) {
            const err = new Error('Service project not found');
            err.status = 404;
            return next(err);
        }

        req.flash('success', 'Service project updated successfully.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

const showAssignCategoriesForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const project = await getProjectById(projectId);
        if (!project) {
            const err = new Error('Service project not found');
            err.status = 404;
            return next(err);
        }

        const categories = await getAllCategories();
        const assignedCategories = await getCategoriesByProjectId(projectId);
        const assignedCategoryIds = assignedCategories.map(c => c.categories_id);

        res.render('assign-categories', {
            title: `Assign Categories - ${project.name}`,
            project,
            categories,
            assignedCategoryIds
        });
    } catch (error) {
        next(error);
    }
};

const processAssignCategoriesForm = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const selected = req.body.categories;
        let categoryIds = [];

        if (Array.isArray(selected)) {
            categoryIds = selected;
        } else if (selected) {
            categoryIds = [selected];
        }

        await updateProjectCategories(projectId, categoryIds);
        req.flash('success', 'Project categories updated successfully.');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

const processVolunteerProject = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const userId = req.session.user.user_id;

        await addVolunteer(userId, projectId);
        req.flash('success', 'You have signed up to volunteer for this project!');
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

const processUnvolunteerProject = async (req, res, next) => {
    try {
        const projectId = req.params.id;
        const userId = req.session.user.user_id;

        await removeVolunteer(userId, projectId);
        req.flash('success', 'You have been removed as a volunteer for this project.');

        if (req.query.redirect === 'dashboard') {
            return res.redirect('/dashboard');
        }
        res.redirect(`/project/${projectId}`);
    } catch (error) {
        next(error);
    }
};

export {
    showProjectsPage,
    showProjectDetailsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    showAssignCategoriesForm,
    processAssignCategoriesForm,
    processVolunteerProject,
    processUnvolunteerProject,
    projectValidation
};