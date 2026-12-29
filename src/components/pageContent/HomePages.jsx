import React, {lazy, Suspense, useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import Home from "../home/homes/Home";
import Branding from "../home/branding/Branding";
import About from "../home/about/About";
import Icon from "../Icon";
import projects from "./portfolioProjects.json";

class WeatherRoomBoundary extends React.Component {
    state = {failed: false};

    static getDerivedStateFromError() {
        return {failed: true};
    }

    render() {
        return this.state.failed
            ? <p role="status">The 3D scene is unavailable in this browser.</p>
            : this.props.children;
    }
}

const loadWeatherRoom = () => import("../home/room/WeatherRoom");
const WeatherRoom = lazy(loadWeatherRoom);
export function warmWeatherRoom() {
    return loadWeatherRoom().then(module => module.preloadRoom()).catch(() => {});
}

export default function HomePages() {
    const [weatherActive, setWeatherActive] = useState(false);
    const weatherSection = useRef(null);
    useEffect(() => {
        const activate = () => setWeatherActive(true);
        // Start automatically after the home page has painted, or sooner near the viewport.
        const timer = window.setTimeout(activate, 350);
        const observer = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) activate();
        }, {rootMargin: "600px"}) : null;
        if (weatherSection.current) observer?.observe(weatherSection.current);
        return () => { window.clearTimeout(timer); observer?.disconnect(); };
    }, []);
    return (
        <div className="site-shell">
            <Home/>
            <section className="portfolio-section" id="weather" ref={weatherSection} tabIndex={-1} aria-labelledby="weather-title">
                <h2 id="weather-title">Weather room</h2>
                <p>Search for a city to see its weather in the 3D room, or try a simulation.</p>
                {weatherActive ? <WeatherRoomBoundary>
                    <Suspense fallback={<div className="weather-load" role="status">Loading weather room…</div>}>
                        <WeatherRoom/>
                    </Suspense>
                </WeatherRoomBoundary> : <div className="weather-load" role="status">Preparing the 3D room…</div>}
            </section>
            <section className="portfolio-section" id="projects" tabIndex={-1} aria-labelledby="projects-title">
                <h2 id="projects-title">Selected projects</h2>
                <div className="project-grid">
                    {projects.map(project => (
                        <article className="portfolio-card" key={project.title}>
                            <p className="eyebrow">{project.year}</p>
                            <h3>{project.title}</h3>
                            <p>{project.description}</p>
                            {project.slug && (
                                <div className="portfolio-actions project-card-actions">
                                    <Link className="portfolio-button" to={`/projects/${project.slug}`} aria-label={`View case study: ${project.title}`}>View case study</Link>
                                    {project.demo && <a className="portfolio-button" href={project.demo}>Watch demo</a>}
                                </div>
                            )}
                        </article>
                    ))}
                </div>
                <h3 className="experiments-title">Website experiments</h3>
                <article className="portfolio-card experiment-card">
                    <p className="eyebrow">Data · Technology trends</p>
                    <h3>Weekly Trend Radar</h3>
                    <p>Explore rising AI and technology terms, weekly topics and their source evidence.</p>
                    <Link className="portfolio-button" to="/trends">Explore trends <Icon name="right"/></Link>
                </article>
                <a className="text-link" href="https://github.com/Clxiu/MyWeb">View source on GitHub</a>
            </section>
            <About/>
            <Branding/>
            <footer className="portfolio-section contact-section" id="contact" tabIndex={-1}>
                <h2>Get in touch</h2>
                <div className="portfolio-actions">
                    <a className="portfolio-button" href="https://www.linkedin.com/in/lingxiu-cai-67a2291b3/"><Icon name="linkedin"/>LinkedIn</a>
                    <a className="portfolio-button" href="https://github.com/Clxiu"><Icon name="github"/>GitHub</a>
                    <a className="portfolio-button" href="https://facebook.com/lingxiu.cai.1"><Icon name="facebook"/>Facebook</a>
                    <a className="portfolio-button" href="https://discordapp.com/users/linn_710"><Icon name="discord"/>Discord</a>
                </div>
            </footer>
        </div>
    );
}
