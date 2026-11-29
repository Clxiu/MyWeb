import React from "react";
import {Link} from "react-router-dom";

export default function Home() {
    return (
        <section className="portfolio-hero" aria-labelledby="hero-title">
            <div className="hero-copy">
                <p className="eyebrow">Software Developer</p>
                <h1 id="hero-title" tabIndex={-1}>Lingxiu Cai<span>.</span></h1>
                <p className="hero-description">
                    I build full-stack web applications and explore what machine learning and computer vision can do.
                </p>
                <div className="portfolio-actions">
                    <Link className="portfolio-button filled" to="/#projects">Explore projects</Link>
                    <Link className="portfolio-button" to="/#weather">Weather room</Link>
                    <Link className="portfolio-button" to="/#contact">Get in touch</Link>
                </div>
            </div>
            <div className="hero-art">
                <img src={process.env.PUBLIC_URL + "/assets/home.webp"} alt="Portrait of Lingxiu Cai" fetchPriority="high"/>
            </div>
        </section>
    );
}
