import Icon from "../../Icon";
import React, {useEffect, useState} from "react";
import {Link, NavLink} from "react-router-dom";

export default function Header({darkMode, onToggleTheme}) {
    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const update = () => setScrolled(window.scrollY > 16);
        update();
        window.addEventListener("scroll", update, {passive: true});
        return () => window.removeEventListener("scroll", update);
    }, []);
    return (
        <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
            <div className="site-shell header-inner">
                <Link className="site-brand" to="/">
                    <span className="brand-mark" aria-hidden="true"><Icon name="terminal"/></span>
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
                    <Icon name={darkMode ? "clear" : "moon"}/>
                </button>
            </div>
        </header>
    );
}
