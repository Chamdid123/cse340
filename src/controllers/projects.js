import { body, validationResult } from 'express-validator';
import {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject
} from '../models/projects.js';
import { getAllOrganizations } from '../models/organizations.js';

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

        res.redirect('/projects');
    } catch (error) {
        next(error);
    }
};

export {
    showProjectsPage,
    showNewProjectForm,
    processNewProjectForm,
    showEditProjectForm,
    processEditProjectForm,
    projectValidation
};