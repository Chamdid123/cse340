import { getAllOrganizations } from "../models/organizations.js";
import { getAllProjects } from "../models/projects.js";

const showHomePage = async (req, res) => {
    const title = 'Home';
    const organizations = await getAllOrganizations();
    const projects = await getAllProjects();

    res.render('home', {
        title,
        organizations,
        projects
    });
};

export { showHomePage };