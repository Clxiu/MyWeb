import React from "react";
import {Link} from "react-router-dom";

export default function About() {
    return (
        <section className="portfolio-section about-grid" aria-labelledby="about-title">
            <div>
                <p className="eyebrow">About me</p>
                <h2 id="about-title">Software engineering and applied AI</h2>
                <p>I have a master’s degree in Machine Learning and Computer Vision from the Australian National University. I work across the stack, from responsive React interfaces to backends built with Node.js, Flask, and .NET.</p>
                <p>I use PyTorch and OpenCV for computer vision projects and enjoy turning research ideas into applications people can use.</p>
                <Link className="text-link" to="/background">See my background</Link>
            </div>
            <img className="about-photo" src={process.env.PUBLIC_URL + "/assets/home.webp"} alt="Portrait of Lingxiu Cai" loading="lazy"/>
        </section>
    );
}
