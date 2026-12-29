import React, {useEffect, useState} from "react";

const dataPath = process.env.PUBLIC_URL + "/trends-data";
const latestSnapshot = "https://raw.githubusercontent.com/Clxiu/weekly-trend-radar/trend-history/snapshot.json";

function formatDate(value) {
    return new Intl.DateTimeFormat("en", {dateStyle: "medium", timeZone: "UTC"}).format(new Date(value));
}

function weekKey(date) {
    const thursday = new Date(date);
    thursday.setUTCHours(0, 0, 0, 0);
    thursday.setUTCDate(thursday.getUTCDate() + 3 - ((thursday.getUTCDay() + 6) % 7));
    const year = thursday.getUTCFullYear();
    const week = Math.ceil((1 + (thursday - Date.UTC(year, 0, 1)) / 86400000) / 7);
    return `${year}-W${String(week).padStart(2, "0")}`;
}

function sourceUrl(value) {
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) ? url.href : null;
    } catch {
        return null;
    }
}

function SourceLink({url, children}) {
    const safe = sourceUrl(url);
    return safe ? <a href={safe}>{children}</a> : <span>{children}</span>;
}

function HeadlineEvidence({items}) {
    return (
        <ul className="trend-evidence">
            {items.map(item => (
                <li key={item.title}>{item.title}<br/>
                    {item.links.map(entry => <SourceLink key={entry.url + entry.source} url={entry.url}>{entry.source}</SourceLink>)}
                </li>
            ))}
        </ul>
    );
}

function readJson(url, signal) {
    return fetch(url, {signal}).then(response => {
        if (!response.ok) throw new Error("Trend data is unavailable");
        return response.json();
    });
}

async function readLatestSnapshot(signal) {
    const data = await readJson(latestSnapshot, signal);
    if (data.schema_version !== 1 || data.report?.schema_version !== 2 ||
        !Number.isFinite(Date.parse(data.report.generated_at)) ||
        !Array.isArray(data.report.trending_words) || !Array.isArray(data.report.topics) ||
        !Array.isArray(data.report.coverage) || data.history?.schema_version !== 1 ||
        !data.history.weeks || typeof data.history.weeks !== "object") {
        throw new Error("Unsupported trend snapshot");
    }
    return data;
}

function TermHistory({history, asOf, term}) {
    const dates = Array.from({length: 8}, (_, index) => {
        const date = new Date(asOf);
        date.setUTCDate(date.getUTCDate() - (7 - index) * 7);
        return weekKey(date);
    });

    return (
        <div className="trend-history" aria-live="polite">
            <h3>Weekly mentions of “{term}”</h3>
            <div className="trend-table-scroll" tabIndex={0} role="region" aria-label="Weekly term history">
                <table className="trend-table">
                    <thead><tr><th scope="col">Week (UTC)</th><th scope="col">Mentions</th><th scope="col">Headlines</th><th scope="col">Share</th><th scope="col">Sources</th></tr></thead>
                    <tbody>{dates.map(week => {
                        const snapshot = history.weeks[week];
                        const total = snapshot?.current_count;
                        const count = total ? (Object.hasOwn(snapshot.term_counts, term) ? snapshot.term_counts[term] : 0) : null;
                        return (
                            <tr key={week}>
                                <th scope="row">{week}</th>
                                <td>{count ?? "—"}</td>
                                <td>{total ?? "—"}</td>
                                <td>{total ? `${(100 * count / total).toFixed(1)}%` : "—"}</td>
                                <td>{snapshot ? snapshot.coverage.filter(source => source.included).map(source => source.source).join(", ") || "No included sources" : "No snapshot"}</td>
                            </tr>
                        );
                    })}</tbody>
                </table>
            </div>
        </div>
    );
}

function RisingCloud({words, onSelect}) {
    const max = Math.max(0.01, ...words.map(word => word.rate_change_pp));
    return <div className="rising-cloud" aria-label="Rising terms word cloud">
        {words.map((word, index) => <button key={word.term} type="button" className="cloud-word"
            style={{"--word-size": (1 + 2.1 * Math.sqrt(Math.max(0, word.rate_change_pp) / max)) + "rem", "--word-tone": index % 3}}
            title={word.term + " · +" + word.rate_change_pp.toFixed(2) + " pp"}
            aria-label={"View history for " + word.term + ", up " + word.rate_change_pp.toFixed(2) + " percentage points"}
            onClick={() => onSelect(word.term)}>{word.term}</button>)}
    </div>;
}

export default function TrendsPage() {
    const [data, setData] = useState(null);
    const [failed, setFailed] = useState(false);
    const [input, setInput] = useState("");
    const [term, setTerm] = useState("");
    const [error, setError] = useState("");
    const [showTermsTable, setShowTermsTable] = useState(false);

    useEffect(() => {
        const request = new AbortController();
        const latest = new AbortController();
        const timeout = window.setTimeout(() => latest.abort(), 5000);

        async function load() {
            try {
                let snapshot;
                try {
                    snapshot = await readLatestSnapshot(latest.signal);
                    snapshot.fallback = false;
                } catch (error) {
                    if (request.signal.aborted) return;
                    const [report, history] = await Promise.all([
                        readJson(`${dataPath}/report.json`, request.signal),
                        readJson(`${dataPath}/history.json`, request.signal),
                    ]);
                    snapshot = {report, history, fallback: true};
                }
                if (request.signal.aborted) return;
                setData(snapshot);
                setTerm(snapshot.report.trending_words[0]?.term ?? "");
            } catch (error) {
                if (!request.signal.aborted) setFailed(true);
            } finally {
                window.clearTimeout(timeout);
            }
        }

        load();
        return () => {
            window.clearTimeout(timeout);
            request.abort();
            latest.abort();
        };
    }, []);

    const submitTerm = event => {
        event.preventDefault();
        const value = input.trim().toLowerCase().replace(/\s+/g, " ");
        if (!/^[a-z0-9-]{1,24}( [a-z0-9-]{1,24})?$/.test(value)) {
            setError("Enter an English word or two-word phrase.");
            return;
        }
        setError("");
        setTerm(value);
    };

    return (
        <article className="site-shell project-detail trends-page">
            <header className="project-intro">
                <h1>Weekly Trend Radar</h1>
                <p className="project-summary">Track rising AI and technology terms, explore related headlines, and see the sources behind each topic.</p>
                {data && <p>{data.fallback ? "Saved snapshot" : "Snapshot"} as of <time dateTime={data.report.generated_at}>{formatDate(data.report.generated_at)}</time> UTC</p>}
            </header>
            {failed && <p role="alert">The trend report could not be loaded. Try refreshing this page.</p>}
            {!data && !failed && <p role="status">Loading the trend report…</p>}
            {data && <>
                <section className="portfolio-section" aria-labelledby="weekly-topic-title">
                    <h2 id="weekly-topic-title">Weekly topic</h2>
                    {data.report.weekly_topic ? (
                        <article className="portfolio-card trend-weekly">
                            <h3>{data.report.weekly_topic.title}</h3>
                            <p>{data.report.weekly_topic.summary}</p>
                            <HeadlineEvidence items={data.report.weekly_topic.evidence}/>
                        </article>
                    ) : <p>No topic had enough linked coverage for this sample.</p>}
                </section>
                <section className="portfolio-section" aria-labelledby="rising-title">
                    <h2 id="rising-title">Rising terms</h2>
                    <p>Change in share of unique headlines compared with the prior seven-day sample.</p>
                    {data.report.trending_words.length > 0 && <>
                        <RisingCloud words={data.report.trending_words} onSelect={value => {
                            setTerm(value); setInput(value); setError("");
                            document.getElementById("term-history")?.scrollIntoView({behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
                        }}/>
                        <p className="cloud-caption">Larger words indicate greater growth. Select a term to explore its history.</p>
                        <button type="button" className="portfolio-button" aria-expanded={showTermsTable} aria-controls="rising-table" onClick={() => setShowTermsTable(value => !value)}>{showTermsTable ? "Hide detailed table" : "Show detailed table"}</button>
                    </>}
                    <div id="rising-table" hidden={!showTermsTable} className="trend-table-scroll" tabIndex={0} role="region" aria-label="Rising terms">
                        <table className="trend-table">
                            <thead><tr><th scope="col">Term</th><th scope="col">Latest</th><th scope="col">Prior</th><th scope="col">Change</th><th scope="col">Example</th></tr></thead>
                            <tbody>{data.report.trending_words.map(word => (
                                <tr key={word.term}>
                                    <th scope="row">{word.term}</th>
                                    <td>{word.current}</td><td>{word.previous}</td><td>+{word.rate_change_pp.toFixed(2)} pp</td>
                                    <td>{word.examples[0] && <SourceLink url={word.examples[0].url}>{word.examples[0].title}</SourceLink>}</td>
                                </tr>
                            ))}</tbody>
                        </table>
                    </div>
                    {!data.report.trending_words.length && <p>No rising terms met the threshold in this sample.</p>}
                </section>
                <section className="portfolio-section" aria-labelledby="topics-title">
                    <h2 id="topics-title">Topics and evidence</h2>
                    <p>Topics rank by publisher domains, then by the number of distinct headlines.</p>
                    <div className="project-grid">
                        {data.report.topics.map(topic => (
                            <article className="portfolio-card trend-topic" key={topic.id}>
                                <h3>{topic.label}</h3>
                                <p>{topic.size} headlines · {topic.sources.length} publisher domains</p>
                                <p>{topic.keywords.join(", ")}</p>
                                <details><summary>View sources</summary>
                                    <HeadlineEvidence items={topic.evidence}/>
                                </details>
                            </article>
                        ))}
                    </div>
                    {!data.report.topics.length && <p>No topic clusters met the threshold in this sample.</p>}
                </section>
                <section className="portfolio-section" id="term-history" aria-labelledby="history-title">
                    <h2 id="history-title">Term history</h2>
                    <form className="trend-form" onSubmit={submitTerm}>
                        <label htmlFor="trend-term">Word or phrase</label>
                        <div className="portfolio-actions">
                            <input id="trend-term" value={input} onChange={event => setInput(event.target.value)} placeholder="e.g. AI agents" maxLength={49}/>
                            <button className="portfolio-button filled" type="submit">Look up history</button>
                        </div>
                    </form>
                    {error && <p role="alert">{error}</p>}
                    {term && <TermHistory history={data.history} asOf={data.report.generated_at} term={term}/>}
                </section>
                <section className="portfolio-section" aria-labelledby="sources-title">
                    <h2 id="sources-title">Source coverage</h2>
                    <p>{data.report.current_count} unique headlines in the latest sample · {data.report.previous_count} in the prior sample.</p>
                    <ul>{data.report.coverage.map(source => (
                        <li key={source.source}><strong>{source.source}</strong>{" "}
                            {source.included ? `${source.current} latest, ${source.previous} prior` : "unavailable for this comparison"}
                            {source.capped && source.included && " · result cap reached"}
                        </li>
                    ))}</ul>
                </section>
            </>}
        </article>
    );
}
