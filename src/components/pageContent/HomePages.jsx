import React, {lazy, Suspense, useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import Home from "../home/homes/Home";
import Branding from "../home/branding/Branding";
import About from "../home/about/About";
import Icon from "../Icon";
import ProjectOrbit from "../projects/ProjectOrbit";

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

export default function HomePages({darkMode}) {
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
            <Home darkMode={darkMode} roomRef={weatherSection}>
                {weatherActive ? <WeatherRoomBoundary>
                    <Suspense fallback={<div className="world-loading" role="status">Preparing my little world…</div>}>
                        <WeatherRoom darkMode={darkMode}/>
                    </Suspense>
                </WeatherRoomBoundary> : <div className="world-loading" role="status">Preparing my little world…</div>}
            </Home>
            <section className="portfolio-section" id="projects" tabIndex={-1} aria-labelledby="projects-title">
                <h2 id="projects-title">Selected projects</h2>
                <ProjectOrbit/>
                <Link className="text-link orbit-all-link" to="/projects">View all projects <Icon name="right"/></Link>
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
