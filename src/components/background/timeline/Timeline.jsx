import Icon from "../../Icon";
import React from "react";
import "./Timeline.css";

const educationTimeline = [
    {
        id: 1,
        title: "High School - Baradene College (Auckland)",
        date: "2016 - 2019",
        description:
            "Completed NCEA Level 1 to Level 3 with a strong focus on mathematics, computing, and science. Developed early interests in programming and data analysis.",
    },
    {
        id: 2,
        title: "Bachelor of Science (Computer Science and Statistics) - University of Auckland",
        date: "2020 - 2022",
        description:
            "Majored in Computer Science and Statistics. Built a foundation in software development, algorithms, and data analysis.",
    },
    {
        id: 3,
        title: "Master of Machine Learning and Computer Vision - Australian National University",
        date: "2023 - 2024",
        description:
            "Focused on human center design, machine learning and computer vision.",
    },
];

const TimelineItem = ({data}) => {
    return (
        <div className="timeline-item">
            <div className="timeline-content">
                <div className="timeline-date">{data.date}</div>
                <h3>
                    <Icon name="education"/>
                    {data.title}
                </h3>
                {data.subtitle && <h4>{data.subtitle}</h4>}
                <p>{data.description}</p>
                {data.buttonText && (
                    <a href={data.buttonLink} target="_blank" rel="noreferrer" className="portfolio-button">
                        {data.buttonText}
                    </a>
                )}
            </div>
        </div>
    );
};

const Timeline = () => {
    return (
        <div className="timeline-page site-shell">
            <div className="game-header">
                <h1>Background</h1>
            </div>

            <section className="portfolio-section" aria-labelledby="experience-title">
                <h2 id="experience-title">Work experience</h2>
                <div className="project-grid">
                    <article className="portfolio-card work-experience-card">
                        <p className="eyebrow">Topsort</p>
                        <h3>Software Engineer</h3>
                        <p>Topsort builds auction-based advertising and retail media technology for marketplaces and retailers.</p>
                        <a className="text-link" href="https://www.linkedin.com/in/lingxiu-cai-67a2291b3/">See experience on LinkedIn</a>
                    </article>
                    <article className="portfolio-card work-experience-card">
                        <p className="eyebrow">Psyquility · Contract</p>
                        <h3>Software Developer</h3>
                        <p>Jul–Oct 2025 · Canberra, Australia · Hybrid</p>
                        <p>Psyquility builds a neuro-inclusive well-being toolkit for focus, motivation, and emotion regulation.</p>
                        <ul>
                            <li>Built accessible React and TypeScript dashboards for individuals and organisations to track weekly emotion and engagement trends.</li>
                            <li>Developed .NET and FastAPI services for time zone-aware weekly reporting and recursive queries across departments.</li>
                            <li>Designed visualisations for technical and non-technical users, wrote internal documentation, and maintained GitHub Actions workflows for build, test, and deployment.</li>
                        </ul>
                        <a className="text-link" href="https://www.linkedin.com/company/98774984/">Psyquility on LinkedIn</a>
                    </article>
                    <article className="portfolio-card work-experience-card">
                        <p className="eyebrow">Deloitte · Internship</p>
                        <h3>Auckland Virtual Internship Project Consultant</h3>
                        <p>Jul 2020 · Auckland, New Zealand</p>
                        <p>Analysed New Zealand COVID-19 tweets to identify major themes and summarise public sentiment for the client.</p>
                        <ul>
                            <li>Cleaned and validated tweet data using tokenisation, stop-word removal, lemmatisation, and frequency checks.</li>
                            <li>Used TF-IDF and LDA to identify topics, then applied lexicon-based sentiment analysis by theme.</li>
                            <li>Visualised topic and sentiment distributions and delivered a brief with findings, assumptions, and messaging recommendations.</li>
                        </ul>
                    </article>
                </div>
            </section>
            <h2 className="education-heading" id="education-title">Education</h2>
            <section className="timeline" aria-labelledby="education-title">
                {educationTimeline.map((item) => (
                    <TimelineItem key={item.id} data={item}/>
                ))}
            </section>

            <footer className="game-footer">
                <p>© 2025 All rights reserved.</p>
                <div className="social-links">
                    <a href="https://github.com/Clxiu" target="_blank" rel="noreferrer" aria-label="GitHub">
                        <Icon name="github"/> GitHub
                    </a>
                    <a href="https://linkedin.com/in/lingxiu-cai-67a2291b3" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                        <Icon name="linkedin"/> LinkedIn
                    </a>
                </div>
            </footer>
        </div>
    );
};

export default Timeline;
