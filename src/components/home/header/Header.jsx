import Icon from "../../Icon";
import React, {useEffect, useRef, useState} from "react";
import {Link, NavLink, useLocation} from "react-router-dom";

import {orbitProjects} from "../../projects/orbitProjects";

export default function Header({darkMode, onToggleTheme}) {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menu = useRef(null);
    const toggle = useRef(null);
    const location = useLocation();
    useEffect(() => setMenuOpen(false), [location]);
    useEffect(() => {
        if (!menuOpen) return;
        const outside = event => {if (!menu.current?.contains(event.target)) setMenuOpen(false);};
        const escape = event => {if (event.key === "Escape") {setMenuOpen(false); toggle.current?.focus();}};
        document.addEventListener("pointerdown", outside);
        document.addEventListener("keydown", escape);
        return () => {document.removeEventListener("pointerdown", outside);document.removeEventListener("keydown", escape);};
    }, [menuOpen]);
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
                    <NavLink to="/" end>Home</NavLink>
                    <div className="project-nav" ref={menu}>
                        <NavLink to="/projects">Projects</NavLink>
                        <button type="button" className="project-nav-toggle" ref={toggle} aria-label="Show project links" aria-expanded={menuOpen} aria-controls="project-nav-list" onClick={()=>setMenuOpen(open=>!open)}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m4 6 4 4 4-4"/></svg></button>
                        <div className="project-nav-menu" id="project-nav-list" hidden={!menuOpen}>{orbitProjects.map(project=><Link key={project.title} to={project.route} onClick={()=>setMenuOpen(false)}>{project.title}</Link>)}</div>
                    </div>
                    <NavLink to="/background">Background</NavLink>
                    <NavLink to="/travel">Travel</NavLink>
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
