import React from "react";
import {Link} from "react-router-dom";

export default function Home({darkMode, roomRef, children}) {
    return (
        <section className="personal-world" id="weather" ref={roomRef} tabIndex={-1} aria-labelledby="hero-title">
            <div className="world-identity">
                <p className="eyebrow">Welcome to my little world</p>
                <h1 id="hero-title" tabIndex={-1}>Hi, I'm Lingxiu<span>.</span></h1>
                <p className="world-subtitle">Software Engineer · Curious by nature</p>
                <p className="world-intro">Building software, exploring AI, and finding inspiration in the everyday.</p>
            </div>
            <div className="world-content">{children}</div>
            <div className="world-footer">
                <span className="world-mode-indicator"><span aria-hidden="true"/> {darkMode ? "Night mode · Lamp on" : "Day mode · Natural light"}</span>
                <Link className="portfolio-button" to="/#projects">Explore projects ↓</Link>
                <Link className="text-link" to="/#contact">Get in touch</Link>
            </div>
        </section>
    );
}
