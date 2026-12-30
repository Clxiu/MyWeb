import React, {lazy, Suspense, useCallback, useEffect, useState} from "react";
import {BrowserRouter, Link, Route, Routes, useLocation, useNavigate} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import Icon from "./components/Icon";
import Header from "./components/home/header/Header";
import HomePages, {warmWeatherRoom} from "./components/pageContent/HomePages";
import CoverGame from "./components/home/coverGame/CoverGame";

const TravelPage = lazy(() => import("./components/pageContent/TravelPage"));
const TrendsPage = lazy(() => import("./components/pageContent/TrendsPage"));
const ProjectsPage = lazy(() => import("./components/pageContent/ProjectsPage"));
const ProjectPage = lazy(() => import("./components/pageContent/ProjectPage"));
const BackgroundPages = lazy(() => import("./components/pageContent/BackgroundPages"));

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
                        <Route index element={<HomeEntry darkMode={darkMode}/>}/>
                        <Route path="background" element={<BackgroundPages/>}/>
                        <Route path="projects" element={<ProjectsPage/>}/>
                        <Route path="projects/:slug" element={<ProjectPage/>}/>
                        <Route path="travel" element={<TravelPage/>}/>
                        <Route path="trends" element={<TrendsPage/>}/>
                        <Route path="game" element={<GamePage/>}/>
                        <Route path="*" element={<div className="site-shell route-message"><h1>Page not found</h1><Link to="/">Back to home</Link></div>}/>
                    </Routes>
                </Suspense>
            </main>
            <BackToTop/>
        </BrowserRouter>
    );
}

function BackToTop() {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const update = () => setVisible(window.scrollY > 320);
        update();
        window.addEventListener("scroll", update, {passive: true});
        return () => window.removeEventListener("scroll", update);
    }, []);
    return visible ? <button type="button" className="back-to-top" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"})}><Icon name="up"/><span>Top</span></button> : null;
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

const INTRO_DELAY = 60 * 60 * 1000;

function HomeEntry({darkMode}) {
    const {hash} = useLocation();
    const [showOpening, setShowOpening] = useState(() => {
        const visitedAt = Number(localStorage.getItem("gameCompletedTimestamp"));
        return !visitedAt || Date.now() - visitedAt >= INTRO_DELAY;
    });
    const [focusHome, setFocusHome] = useState(false);

    useEffect(() => {
        if (!showOpening || hash || navigator.connection?.saveData) return;
        // Give the opening game the first paint, then warm the room automatically.
        const id = window.setTimeout(() => warmWeatherRoom(), 700);
        return () => window.clearTimeout(id);
    }, [showOpening, hash]);

    const enterSite = useCallback(() => {
        localStorage.setItem("gameCompletedTimestamp", String(Date.now()));
        setShowOpening(false);
        setFocusHome(true);
    }, []);

    useEffect(() => {
        if (focusHome) document.getElementById("hero-title")?.focus({preventScroll: true});
    }, [focusHome]);

    return showOpening && !hash ? <CoverGame opening onGameComplete={enterSite}/> : <HomePages darkMode={darkMode}/>;
}

function GamePage() {
    const navigate = useNavigate();
    const returnToProjects = useCallback(() => navigate("/#projects"), [navigate]);
    return <CoverGame onGameComplete={returnToProjects}/>;
}
