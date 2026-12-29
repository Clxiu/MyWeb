import React, {useCallback, useEffect} from "react";

export default function Home({roomRef, children}) {
    const advance = useCallback(() => {
        const next = document.getElementById("projects");
        if (!next) return;
        next.scrollIntoView({behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start"});
    }, []);
    useEffect(() => {
        const hero = roomRef.current;
        if (!hero) return;
        let lockedUntil = 0;
        const wheel = event => {
            if (event.ctrlKey || event.shiftKey || event.deltaY <= 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
            if (event.target.closest("input,select,textarea,button,a,[contenteditable=true]")) return;
            const header = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
            const bounds = hero.getBoundingClientRect();
            const now = performance.now();
            if (now < lockedUntil) {if (event.cancelable) event.preventDefault(); return;}
            // Do not skip controls on short screens where the hero must grow.
            if (Math.abs(bounds.top - header) > 24 || bounds.bottom > window.innerHeight + 24) return;
            if (!event.cancelable) return;
            event.preventDefault();
            lockedUntil = now + 950;
            advance();
        };
        hero.addEventListener("wheel", wheel, {passive:false});
        return () => hero.removeEventListener("wheel", wheel);
    }, [roomRef, advance]);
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
                <button type="button" className="portfolio-button world-learn" onClick={advance}>Learn More <span aria-hidden="true">↓</span></button>
            </div>
        </section>
    );
}
