import React from "react";
import ProjectOrbit from "../projects/ProjectOrbit";

export default function ProjectsPage() {
    return <article className="site-shell project-detail">
        <header className="project-intro"><p className="eyebrow">Portfolio / All projects</p><h1>Project gallery</h1><p className="project-summary">An orbit of ideas, experiments and engineering.</p></header>
        <section className="portfolio-section" aria-label="Project gallery"><ProjectOrbit expanded/></section>
    </article>;
}
