import { body, validationResult } from 'express-validator';
import {
    getAllOrganizations,
    getOrganizationDetails,
    createOrganization,
    updateOrganization
} from '../models/organizations.js';
import { getProjectsByOrganizationId } from '../models/projects.js';

const organizationValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Organization name is required')
        .isLength({ min: 3, max: 150 })
        .withMessage('Organization name must be between 3 and 150 characters'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Organization description is required')
        .isLength({ min: 3, max: 500 })
        .withMessage('Organization description must be between 3 and 500 characters'),
    body('contactEmail')
        .trim()
        .notEmpty()
        .withMessage('Contact email is required')
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail()
];

const showNewOrganizationForm = async (req, res) => {
    res.render('new-organization', {
        title: 'Add New Organization',
        formData: {},
        errors: []
    });
};

const processNewOrganizationForm = async (req, res) => {
    const errors = validationResult(req);
    const { name, description, contactEmail } = req.body;

    if (!errors.isEmpty()) {
        return res.status(400).render('new-organization', {
            title: 'Add New Organization',
            formData: { name, description, contactEmail },
            errors: errors.array()
        });
    }

    const logoFilename = 'placeholder-logo.png';
    const organizationId = await createOrganization(name, description, contactEmail, logoFilename);
    res.redirect(`/organization/${organizationId}`);
};

const showEditOrganizationForm = async (req, res, next) => {
    try {
        const organizationId = req.params.id;
        const org = await getOrganizationDetails(organizationId);
        if (!org) {
            const err = new Error('Organization not found');
            err.status = 404;
            return next(err);
        }

        res.render('edit-organization', {
            title: 'Edit Organization',
            org,
            errors: []
        });
    } catch (error) {
        next(error);
    }
};

const processEditOrganizationForm = async (req, res, next) => {
    try {
        const organizationId = req.params.id;
        const errors = validationResult(req);
        const { name, description, contactEmail } = req.body;

        if (!errors.isEmpty()) {
            return res.status(400).render('edit-organization', {
                title: 'Edit Organization',
                org: {
                    organization_id: organizationId,
                    name,
                    description,
                    contact_email: contactEmail
                },
                errors: errors.array()
            });
        }

        const updatedId = await updateOrganization(organizationId, name, description, contactEmail);
        if (!updatedId) {
            const err = new Error('Organization not found');
            err.status = 404;
            return next(err);
        }

        res.redirect(`/organization/${updatedId}`);
    } catch (error) {
        next(error);
    }
};

const showOrganizationsPage = async (req, res, next) => {
    try {
        const organizations = await getAllOrganizations();
        res.render('organizations', {
            title: 'Our Partner Organizations',
            organizations
        });
    } catch (error) {
        next(error);
    }
};

const showOrganizationDetailsPage = async (req, res, next) => {
    try {
        const organizationId = req.params.id;
        const organizationDetails = await getOrganizationDetails(organizationId);
        const projects = await getProjectsByOrganizationId(organizationId);

        res.render('organization', {
            title: 'Organization Details',
            organizationDetails,
            projects
        });
    } catch (error) {
        next(error);
    }
};

export {
    showOrganizationsPage,
    showOrganizationDetailsPage,
    showNewOrganizationForm,
    processNewOrganizationForm,
    showEditOrganizationForm,
    processEditOrganizationForm,
    organizationValidation
};