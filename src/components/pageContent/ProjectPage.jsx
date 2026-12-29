import React, {lazy, Suspense} from "react";
import {Link, useParams} from "react-router-dom";
import projects from "./portfolioProjects.json";

const GestureDemo = lazy(() => import("../gesture/GestureDemo"));

export default function ProjectPage() {
    const {slug} = useParams();
    const project = projects.find(item => item.slug === slug);

    if (!project) {
        return <div className="site-shell route-message"><h1>Project not found</h1><Link to="/projects">All projects</Link></div>;
    }

    const gestureProject = project.slug === "hand-gesture-recognition";

    return (
        <article className="site-shell project-detail">
            <Link className="text-link" to="/projects">All projects</Link>
            <header className="project-intro">
                <p className="eyebrow">{project.period}</p>
                <h1>{project.title}</h1>
                <p className="project-summary">{project.summary}</p>
                <ul className="project-tags" aria-label="Technologies">
                    {project.technologies.map(technology => <li key={technology}>{technology}</li>)}
                </ul>
                <div className="portfolio-actions">
                    {project.demo && <a className="portfolio-button filled" href={project.demo}>Watch ProCoder demo on YouTube</a>}
                    {gestureProject && <a className="portfolio-button" href="#gesture-demo">Try the browser demo</a>}
                    {project.source && <a className="portfolio-button" href={project.source}>Team repository (GitHub access required)</a>}
                </div>
                {project.technologyContext && <p className="project-summary">{project.technologyContext}</p>}
            </header>
            {project.metrics && (
                <dl className="project-grid project-metrics">
                    {project.metrics.map(metric => (
                        <div className="portfolio-card" key={metric.label}>
                            <dt>{metric.label}</dt>
                            <dd>{metric.value}</dd>
                        </div>
                    ))}
                </dl>
            )}
            {gestureProject && (
                <Suspense fallback={<p role="status">Loading the gesture demo…</p>}>
                    <GestureDemo/>
                </Suspense>
            )}
            {project.sentiment && (
                <section className="portfolio-section" aria-labelledby="sentiment-title">
                    <h2 id="sentiment-title">Sentiment distribution</h2>
                    <p>Classification of all 1,830 tweets using TextBlob polarity.</p>
                    <div className="sentiment-visual">
                        <div className="sentiment-ring" role="img" aria-label={project.sentiment.map(item => item.label + " " + item.value + "%").join(", ")}>
                            <div><strong>1,830</strong><span>Tweets</span></div>
                        </div>
                        <ul className="sentiment-legend">
                            {project.sentiment.map((item, i) => (
                                <li key={item.label} className={"sentiment-item sentiment-" + i}>
                                    <div><span className="sentiment-swatch" aria-hidden="true"/>{item.label}<strong>{item.value.toFixed(1)}%</strong></div>
                                    <div className="sentiment-meter" aria-hidden="true"><span style={{width: item.value + "%"}}/></div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="sentiment-note">Reconstructed from the percentages reported in the original project methodology.</p>
                </section>
            )}
            {project.sections.map(section => (
                <section className="portfolio-section project-detail-section" key={section.title}>
                    <h2>{section.title}</h2>
                    <p>{section.text}</p>
                    {section.steps && (
                        <ol className="project-flow" aria-label={`${section.title} steps`}>
                            {section.steps.map(step => <li key={step}>{step}</li>)}
                        </ol>
                    )}
                </section>
            ))}
        </article>
    );
}
