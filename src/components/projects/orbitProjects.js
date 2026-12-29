import projects from "../pageContent/portfolioProjects.json";

export const orbitProjects = [
    {title: "Weekly Trend Radar", year: "2026", description: "Explore rising AI and technology terms, weekly topics and their source evidence.", route: "/trends", kind: "Technology trends", art: "trend"},
    ...projects.map((project, index) => ({...project, route: project.slug ? "/projects/" + project.slug : "/background", kind: ["Computer vision", "Full-stack development", "Software engineering", "Data analysis"][index], art: ["gesture", "trust", "code", "data"][index]}))
];
