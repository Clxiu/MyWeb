import React, {lazy, Suspense, useState} from "react";
import {Link} from "react-router-dom";
import Home from "../home/homes/Home";
import Branding from "../home/branding/Branding";
import About from "../home/about/About";
import projects from "./portfolioProjects";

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

const WeatherRoom = lazy(() => import("../home/room/WeatherRoom"));

export default function HomePages() {
    const [roomOpen, setRoomOpen] = useState(false);

    return (
        <div className="site-shell">
            <Home/>
            <section className="portfolio-section" id="projects" tabIndex={-1} aria-labelledby="projects-title">
                <h2 id="projects-title">Selected projects</h2>
                <div className="project-grid">
                    {projects.map(project => (
                        <article className="portfolio-card" key={project.title}>
                            <p className="eyebrow">{project.year}</p>
                            <h3>{project.title}</h3>
                            <p>{project.description}</p>
                        </article>
                    ))}
                </div>
                <h3 className="experiments-title">Website experiments</h3>
                <div className="project-grid">
                    <article className="portfolio-card">
                        <p className="eyebrow">React · Three.js</p>
                        <h3>Weather room</h3>
                        <p>Explore a 3D room and see how it changes with the weather.</p>
                        <button className="portfolio-button" type="button" aria-expanded={roomOpen}
                                aria-controls="weather-room" onClick={() => setRoomOpen(open => !open)}>
                            {roomOpen ? "Close weather room" : "Open weather room"}
                        </button>
                    </article>
                    <article className="portfolio-card">
                        <p className="eyebrow">React · CSS</p>
                        <h3>Mini platformer</h3>
                        <p>Move and jump to hit the mystery box in the original portfolio intro.</p>
                        <Link className="portfolio-button" to="/game">Play mini game</Link>
                    </article>
                </div>
                <div id="weather-room" hidden={!roomOpen}>
                    {roomOpen && (
                        <Suspense fallback={<p role="status">Loading weather room…</p>}>
                            <WeatherRoomBoundary><WeatherRoom/></WeatherRoomBoundary>
                        </Suspense>
                    )}
                </div>
                <a className="text-link" href="https://github.com/Clxiu/MyWeb">View source on GitHub</a>
            </section>
            <About/>
            <Branding/>
            <footer className="portfolio-section contact-section" id="contact" tabIndex={-1}>
                <h2>Get in touch</h2>
                <div className="portfolio-actions">
                    <a className="portfolio-button filled" href="https://www.linkedin.com/in/lingxiu-cai-67a2291b3/">LinkedIn</a>
                    <a className="portfolio-button" href="https://github.com/Clxiu">GitHub</a>
                    <a className="portfolio-button" href="https://facebook.com/lingxiu.cai.1">Facebook</a>
                    <a className="portfolio-button" href="https://discordapp.com/users/linn_710">Discord</a>
                </div>
            </footer>
        </div>
    );
}
