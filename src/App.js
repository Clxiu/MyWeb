import React, {lazy, Suspense, useCallback, useEffect, useState} from "react";
import {BrowserRouter, Link, Route, Routes, useLocation, useNavigate} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import Header from "./components/home/header/Header";
import HomePages from "./components/pageContent/HomePages";

const TrendsPage = lazy(() => import("./components/pageContent/TrendsPage"));
const ProjectPage = lazy(() => import("./components/pageContent/ProjectPage"));
const BackgroundPages = lazy(() => import("./components/pageContent/BackgroundPages"));
const CoverGame = lazy(() => import("./components/home/coverGame/CoverGame"));

function ScrollToPage() {
    const {pathname, hash} = useLocation();

    useEffect(() => {
        const target = hash && document.getElementById(hash.slice(1));
        if (target) {
            target.scrollIntoView();
            target.focus({preventScroll: true});
        } else {
            window.scrollTo(0, 0);
        }
    }, [pathname, hash]);

    return null;
}

export default function App() {
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem("theme");
        return saved === "dark";
    });

    useEffect(() => {
        document.body.classList.toggle("dark-mode", darkMode);
        localStorage.setItem("theme", darkMode ? "dark" : "light");
    }, [darkMode]);

    return (
        <BrowserRouter basename={process.env.PUBLIC_URL || "/"}>
            <a className="skip-link" href="#main-content">Skip to content</a>
            <Header darkMode={darkMode} onToggleTheme={() => setDarkMode(mode => !mode)}/>
            <ScrollToPage/>
            <SectionMotion/>
            <main id="main-content" tabIndex={-1}>
                <Suspense fallback={<p className="site-shell route-message" role="status">Loading page…</p>}>
                    <Routes>
                        <Route index element={<HomePages/>}/>
                        <Route path="background" element={<BackgroundPages/>}/>
                        <Route path="projects/:slug" element={<ProjectPage/>}/>
                        <Route path="trends" element={<TrendsPage/>}/>
                        <Route path="game" element={<GamePage/>}/>
                        <Route path="*" element={<div className="site-shell route-message"><h1>Page not found</h1><Link to="/">Back to home</Link></div>}/>
                    </Routes>
                </Suspense>
            </main>
        </BrowserRouter>
    );
}

function SectionMotion() {
    const {pathname} = useLocation();
    useEffect(() => {
        if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const seen = new WeakSet();
        const observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("reveal");
                observer.unobserve(entry.target);
            }
        }), {threshold: 0.08});
        const scan = () => document.querySelectorAll(".portfolio-section").forEach(section => {
            if (!seen.has(section)) { seen.add(section); observer.observe(section); }
        });
        scan();
        const mutations = new MutationObserver(scan);
        const main = document.getElementById("main-content");
        if (main) mutations.observe(main, {childList: true, subtree: true});
        return () => { mutations.disconnect(); observer.disconnect(); };
    }, [pathname]);
    return null;
}

function GamePage() {
    const navigate = useNavigate();
    const returnToProjects = useCallback(() => navigate("/#projects"), [navigate]);
    return <CoverGame onGameComplete={returnToProjects}/>;
}
