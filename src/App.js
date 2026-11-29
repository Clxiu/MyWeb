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
        return saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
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
            <main id="main-content" tabIndex={-1}>
                <Suspense fallback={<p className="site-shell route-message" role="status">Loading page…</p>}>
                    <Routes>
                        <Route index element={<HomeEntry/>}/>
                        <Route path="background" element={<BackgroundPages darkMode={darkMode}/>}/>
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

const INTRO_DELAY = 60 * 60 * 1000;

function HomeEntry() {
    const {hash} = useLocation();
    const [showOpening, setShowOpening] = useState(() => {
        const visitedAt = Number(localStorage.getItem("gameCompletedTimestamp"));
        return !visitedAt || Date.now() - visitedAt >= INTRO_DELAY;
    });
    const [focusHome, setFocusHome] = useState(false);

    const enterSite = useCallback(() => {
        localStorage.setItem("gameCompletedTimestamp", String(Date.now()));
        setShowOpening(false);
        setFocusHome(true);
    }, []);

    useEffect(() => {
        if (focusHome) document.getElementById("hero-title")?.focus({preventScroll: true});
    }, [focusHome]);

    return showOpening && !hash ? <CoverGame opening onGameComplete={enterSite}/> : <HomePages/>;
}

function GamePage() {
    const navigate = useNavigate();
    const returnToProjects = useCallback(() => navigate("/#projects"), [navigate]);
    return <CoverGame onGameComplete={returnToProjects}/>;
}
