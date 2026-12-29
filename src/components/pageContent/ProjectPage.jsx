import React, {lazy, Suspense, useState} from "react";
import {Link, useParams} from "react-router-dom";
import projects from "./portfolioProjects.json";

const GestureDemo = lazy(() => import("../gesture/GestureDemo"));

function TopicExplorer({evidence}) {
    const [active, setActive] = useState(0);
    const topic = evidence.topics[active];
    const positions = [[22, 25], [76, 48], [27, 80]];
    return <div className="topic-evidence">
        <div className="topic-selector" role="group" aria-label="Select LDA topic">
            {evidence.topics.map((item, i) => <button key={item.id} type="button" className={"portfolio-button" + (active === i ? " filled" : "")} aria-pressed={active === i} onClick={() => setActive(i)}>Topic {item.id} · {item.share}%</button>)}
        </div>
        <div className="topic-explorer-grid">
            <figure className="topic-map">
                <svg viewBox="0 0 400 300" role="img" aria-label="Schematic intertopic distance map based on original pyLDAvis screenshots">
                    <path d="M24 150H376M200 16V284" stroke="var(--line)" fill="none"/>
                    <text x="25" y="142">PC1</text><text x="206" y="25">PC2</text>
                    {evidence.topics.map((item,i)=><g key={item.id}>
                        <circle cx={positions[i][0]*4} cy={positions[i][1]*3} r={Math.sqrt(item.share)*8.5} fill={i===active?"var(--accent)":"var(--muted)"} opacity={i===active?.78:.23}/>
                        <text x={positions[i][0]*4} y={positions[i][1]*3} textAnchor="middle" dominantBaseline="central" className={i===active?"topic-map-selected":""}>{item.id}</text>
                    </g>)}
                </svg>
                <figcaption>Schematic intertopic map; positions approximated from the original plots. Circle area represents token share.</figcaption>
            </figure>
            <div aria-live="polite">
                <div className="topic-evidence-heading"><h3>Topic {topic.id} · {topic.label}</h3><strong>{topic.share}% of tokens</strong></div>
                <p>{topic.description}</p>
                <ol className="topic-ranked-terms" aria-label="30 relevant terms in original rank order">{topic.terms.map(word=><li key={word}>{word}</li>)}</ol>
            </div>
        </div>
        <p className="sentiment-note">Interpretive labels and ranked terms transcribed from the three original pyLDAvis views (λ = 1). Exact term frequencies and original model coordinates are unavailable.</p>
        <details><summary>Original visualisation code</summary><pre><code>{evidence.code}</code></pre></details>
    </div>;
}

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
                    {section.title === "Frequency validation" && project.frequencyCharts && (
                        <div className="frequency-comparison">
                            {project.frequencyCharts.map(chart => (
                                <figure key={chart.label} className="frequency-chart">
                                    <figcaption>{chart.label}</figcaption>
                                    <div className="frequency-axis" aria-hidden="true"><span>0</span><span>200</span><span>400</span><span>650</span></div>
                                    <ul>{chart.terms.map((word, i) => <li key={word}><span>{word}</span><div className="frequency-track"><span style={{width: chart.values[i] / 650 * 100 + "%"}}/></div><span>≈{chart.values[i]}</span></li>)}</ul>
                                </figure>
                            ))}
                            <p className="sentiment-note">Approximate counts read from the original chart images; not exact exported data.</p>
                        </div>
                    )}
                    {section.title === "Interpreting topics" && project.topicEvidence && (
                        <TopicExplorer evidence={project.topicEvidence}/>
                    )}
                    {section.title === "Sentiment analysis" && project.sentimentExamples && (
                        <details className="sentiment-examples">
                            <summary>View 10 original classification examples</summary>
                            <div className="trend-table-scroll" role="region" aria-label="Notebook sentiment output" tabIndex={0}>
                                <table className="trend-table"><thead><tr><th scope="col">Tweet excerpt</th><th scope="col">Polarity</th><th scope="col">Subjectivity</th><th scope="col">Sentiment</th></tr></thead>
                                    <tbody>{project.sentimentExamples.map((row,i)=><tr key={i}><th scope="row">{row.body}</th><td>{row.polarity.toFixed(6)}</td><td>{row.subjectivity.toFixed(6)}</td><td>{row.label}</td></tr>)}</tbody>
                                </table>
                            </div>
                            <p className="sentiment-note">Original notebook output; tweet text was already truncated in the screenshot.</p>
                        </details>
                    )}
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
