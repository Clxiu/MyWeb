import React from "react";
import {Link, NavLink} from "react-router-dom";
import {DarkMode, LightMode} from "@mui/icons-material";

export default function Header({darkMode, onToggleTheme}) {
    return (
        <header className="site-header">
            <div className="site-shell header-inner">
                <Link className="site-brand" to="/">
                    <span className="brand-mark" aria-hidden="true">&gt;_</span>
                    LingX.dev
                </Link>
                <nav aria-label="Main navigation">
                    <Link to="/#projects">Projects</Link>
                    <NavLink to="/trends">Trends</NavLink>
                    <NavLink to="/background">Background</NavLink>
                    <Link to="/#contact">Contact</Link>
                </nav>
                <button className="theme-toggle" type="button" onClick={onToggleTheme}
                        aria-label="Dark mode" aria-pressed={darkMode}>
                    {darkMode ? <LightMode/> : <DarkMode/>}
                </button>
            </div>
        </header>
    );
}
