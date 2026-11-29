import React, {lazy, Suspense, useEffect, useState} from "react";
import {BrowserRouter, Link, Route, Routes, useLocation, useNavigate} from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";
import Header from "./components/home/header/Header";
import HomePages from "./components/pageContent/HomePages";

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
                        <Route index element={<HomePages/>}/>
                        <Route path="background" element={<BackgroundPages darkMode={darkMode}/>}/>
                        <Route path="projects/:slug" element={<ProjectPage/>}/>
                        <Route path="game" element={<GamePage/>}/>
                        <Route path="*" element={<div className="site-shell route-message"><h1>Page not found</h1><Link to="/">Back to home</Link></div>}/>
                    </Routes>
                </Suspense>
            </main>
        </BrowserRouter>
    );
}

function GamePage() {
    const navigate = useNavigate();
    return <CoverGame onGameComplete={() => navigate("/#projects")}/>;
}
