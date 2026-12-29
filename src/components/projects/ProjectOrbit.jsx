import React, {useCallback, useEffect, useRef, useState} from "react";
import {Link} from "react-router-dom";
import Icon from "../Icon";
import {orbitProjects as projects} from "./orbitProjects";
import "./ProjectOrbit.css";

const count = projects.length;
const mod = value => ((value % count) + count) % count;
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const art = {
    trend: "M20 80V20M20 80H140M28 65L50 48 72 57 99 28 116 35 140 12",
    gesture: "M30 35V15H50M110 15H130V35M30 65V85H50M110 85H130V65M59 72V39Q65 31 71 39V53 25Q77 17 83 25V50 20Q89 12 95 20V55 34Q101 26 107 34V64L116 52Q124 49 127 57L108 82H79Z",
    trust: "M20 16H140V84H20ZM20 70L54 41 78 61 99 46 140 77M106 34a8 8 0 1 0 0-16 8 8 0 0 0 0 16M70 68l9 9 20-23",
    code: "M20 18H140V82H20ZM20 31H140M62 42L48 55 62 68M98 42L112 55 98 68M87 40L73 70",
    data: "M22 18V82H140M35 70V52H49V70ZM62 70V32H76V70ZM89 70V43H103V70ZM116 70V22H130V70Z"
};

export default function ProjectOrbit({expanded = false}) {
    const stage = useRef(null);
    const cards = useRef([]);
    const frame = useRef(0);
    const value = useRef(0);
    const target = useRef(0);
    const drag = useRef(null);
    const phase = useRef(0);
    const [ready, setReady] = useState(false);
    const [active, setActive] = useState(0);
    const render = useCallback(() => {
        if (!stage.current) return;
        const w = stage.current.clientWidth, h = stage.current.clientHeight;
        cards.current.forEach((card, i) => {
            if (!card) return;
            const a = (i - value.current) * 2 * Math.PI / count;
            const depth = (Math.cos(a) + 1) / 2;
            const x = Math.sin(a) * w * .32;
            const y = (depth - .5) * h * .38 - x * .12;
            const t = phase.current;
            card.style.transform = `translate(-50%,-50%) translate(${x*t+(i*3)* (1-t)}px,${y*t-i*3*(1-t)}px) scale(${(.58+depth*.42)*t+1-t}) rotateZ(${i*2*(1-t)}deg) rotateY(${-Math.sin(a)*17*t}deg)`;
            card.style.opacity = String(1-t + t*(.38+.62*depth));
            card.style.zIndex = String(t < .05 ? count-i : Math.round(depth*100));
        });
    }, []);
    useEffect(() => {
        let timer, introFrame, observer;
        let started = false;
        const node = stage.current;
        const start = () => {
            if (started) return;
            started = true;
            observer?.disconnect();
            if (reduced()) {phase.current=1; render(); setReady(true); return;}
            timer = window.setTimeout(() => {
                const begin = performance.now();
                const deal = now => {
                    const p = Math.min(1,(now-begin)/850);
                    phase.current = 1-Math.pow(1-p,3);
                    render();
                    if (p<1) introFrame=requestAnimationFrame(deal);
                    else setReady(true);
                };
                introFrame=requestAnimationFrame(deal);
            },1000);
        };
        render();
        if ("IntersectionObserver" in window) {
            observer = new IntersectionObserver(entries => {if(entries.some(e=>e.isIntersecting)) start();},{threshold:.25});
            observer.observe(node);
        } else start();
        const resize = typeof ResizeObserver !== "undefined" ? new ResizeObserver(render) : null;
        resize?.observe(node);
        window.addEventListener("resize",render);
        return () => {observer?.disconnect();resize?.disconnect();window.removeEventListener("resize",render);clearTimeout(timer);cancelAnimationFrame(introFrame);cancelAnimationFrame(frame.current);frame.current=0;drag.current=null;};
    }, [render]);
    const snap = useCallback(next => {
        target.current=Math.round(next);
        setActive(mod(target.current));
        cancelAnimationFrame(frame.current);
        const tick=()=>{
            const diff=target.current-value.current;
            if(reduced()||Math.abs(diff)<.003){value.current=mod(target.current);target.current=value.current;render();frame.current=0;return;}
            value.current+=diff*.15;render();frame.current=requestAnimationFrame(tick);
        };
        tick();
    },[render]);
    const select = i => {
        const nearest=Math.round(value.current);
        let delta=mod(i-mod(nearest));
        if(delta>count/2)delta-=count;
        snap(nearest+delta);
    };
    const down = e => {
        if(!ready||e.button!==0)return;
        cancelAnimationFrame(frame.current);frame.current=0;
        drag.current={id:e.pointerId,x:e.clientX,v:value.current,index:e.target.closest("[data-card]")?.dataset.card,moved:false};
        e.currentTarget.setPointerCapture(e.pointerId);
    };
    const move = e => {
        const d=drag.current;if(!d||d.id!==e.pointerId)return;
        const dx=e.clientX-d.x;if(Math.abs(dx)>6)d.moved=true;
        if(d.moved){value.current=d.v-dx/(stage.current.clientWidth*.35);target.current=value.current;render();}
    };
    const end = e => {
        const d=drag.current;if(!d||d.id!==e.pointerId)return;
        drag.current=null;
        if(e.type==="pointerup"&&!d.moved&&d.index!==undefined)select(Number(d.index));
        else snap(value.current);
    };
    const project=projects[active];
    return <div className={`project-orbit${expanded?" orbit-expanded":""}`} role="region" aria-label="Interactive project gallery" tabIndex={0}
        onKeyDown={e=>{if(!ready||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();snap(target.current+(e.key==="ArrowRight"?1:-1));}}}>
        <div className={`orbit-stage${ready?" orbit-ready":""}`} ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}>
            <div className="orbit-track" aria-hidden="true"/>
            {projects.map((item,i)=><div className={`orbit-card${active===i?" orbit-active":""}`} data-card={i} key={item.title} ref={node=>{cards.current[i]=node;}} aria-hidden="true">
                <div className="orbit-art"><svg viewBox="0 0 160 100" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d={art[item.art]}/></svg></div>
                <span className="eyebrow">{item.year} / {String(i+1).padStart(2,"0")}</span><strong>{item.title}</strong>
            </div>)}
        </div>
        <div className="orbit-info" aria-live="polite">
            <span className="eyebrow">{project.year} · {project.kind} · {String(active+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span>
            <h3>{project.title}</h3><p>{project.description}</p>
            <div className="orbit-controls">
                <button type="button" className="orbit-arrow" disabled={!ready} aria-label="Previous project" onClick={()=>snap(target.current-1)}><Icon name="left"/></button>
                <Link className="portfolio-button filled" to={project.route}>View project <Icon name="right"/></Link>
                <button type="button" className="orbit-arrow" disabled={!ready} aria-label="Next project" onClick={()=>snap(target.current+1)}><Icon name="right"/></button>
            </div>
            <div className="orbit-dots">{projects.map((item,i)=><button key={item.title} type="button" disabled={!ready} className={active===i?"active":""} aria-label={"Select "+item.title} aria-pressed={active===i} onClick={()=>select(i)}/>)}</div>
            <small>Drag or swipe to orbit · Use left and right arrow keys</small>
        </div>
    </div>;
}
