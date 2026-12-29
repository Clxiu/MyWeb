import React, {Suspense, useState, useRef, useEffect, useLayoutEffect, useCallback} from "react";
import RoomScene from "./RoomScene";
import WeatherFetcher from "./WeatherFetcher";
import {useGLTF} from "@react-three/drei";

export function preloadRoom() {
    // Warm only the smallest core assets during the game; remaining props stream in later.
    ["desk", "lamp", "cloud"].forEach(name => useGLTF.preload(`${process.env.PUBLIC_URL}/models/${name}.glb`));
}

export default function WeatherRoom({darkMode = false}) {
    const [weather, setWeather] = useState("clouds");
    const [zoom, setZoom] = useState(1.15);
    const [expanded, setExpanded] = useState(false);
    const offset = useRef({x:0,y:0});
    const panel = useRef(null);
    const area = useRef(null);
    const drag = useRef(null);
    const clampOffset = useCallback((x,y) => {
        if (!panel.current || !area.current) return {x:0,y:0};
        const a = area.current.getBoundingClientRect();
        const p = panel.current.getBoundingClientRect();
        // The panel stays within the room area, above Learn More.
        const dock = panel.current.parentElement.getBoundingClientRect();
        const baseLeft = dock.left;
        const baseTop = dock.top;
        return {x:Math.max(a.left-baseLeft,Math.min(a.right-baseLeft-p.width,x)),
            y:Math.max(a.top-baseTop,Math.min(a.bottom-baseTop-p.height,y))};
    }, []);
    const setOffset = useCallback(next => {
        offset.current = next;
        if (panel.current) panel.current.style.transform = `translate3d(${next.x}px,${next.y}px,0)`;
    }, []);
    useLayoutEffect(() => {
        if (!panel.current || !area.current) return;
        const clamp = () => setOffset(clampOffset(offset.current.x, offset.current.y));
        clamp();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(clamp);
        observer.observe(panel.current);
        observer.observe(area.current);
        return () => observer.disconnect();
    }, [expanded, clampOffset, setOffset]);
    useEffect(() => {
        const reset = () => {drag.current=null;setOffset({x:0,y:0});};
        window.addEventListener("resize",reset);
        return () => window.removeEventListener("resize",reset);
    }, [setOffset]);
    const startDrag = e => {
        if(e.button!==0)return;
        drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,offset:offset.current};
        e.currentTarget.setPointerCapture(e.pointerId);
    };
    const moveDrag = e => {
        const d=drag.current;
        if(d?.id!==e.pointerId)return;
        setOffset(clampOffset(d.offset.x+e.clientX-d.x,d.offset.y+e.clientY-d.y));
    };
    const stopDrag = () => {drag.current=null;};

    return (
        <div className="weather-room-layout world-room" data-weather={weather} ref={area}>
            <div className="weather-canvas">
                <Suspense fallback={<p role="status">Loading 3D models…</p>}>
                    <RoomScene weather={weather} darkMode={darkMode} zoom={zoom}/>
                </Suspense>
            </div>
            <div className="world-zoom" role="group" aria-label="Room zoom">
                <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom<=.7} onClick={()=>setZoom(z=>Math.max(.7,Math.round((z-.15)*100)/100))}>−</button>
                <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom>=1.6} onClick={()=>setZoom(z=>Math.min(1.6,Math.round((z+.15)*100)/100))}>+</button>
            </div>
            <div className="world-weather-dock">
                <div className={`world-weather-panel${expanded ? " weather-expanded" : ""}`} ref={panel} >
                    <div className="world-weather-handle">
                        <button type="button" className="world-drag-handle" aria-label="Move weather panel with arrow keys or drag" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={stopDrag} onPointerCancel={stopDrag} onLostPointerCapture={stopDrag} onKeyDown={e=>{
                            const directions={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]};
                            if(!directions[e.key])return;
                            e.preventDefault();const [x,y]=directions[e.key];setOffset(clampOffset(offset.current.x+x,offset.current.y+y));
                        }} title="Drag to move">⠿</button>
                        <button type="button" className="world-weather-toggle" aria-label={expanded ? "Minimise weather controls" : "Expand weather controls"} aria-expanded={expanded} aria-controls="world-weather-controls" onClick={()=>setExpanded(v=>!v)}><span aria-hidden="true">{expanded ? "⌃" : "⌄"}</span><span className="weather-toggle-label">{expanded ? "Less" : "More"}</span></button>
                        <button type="button" className="world-dock-reset" onClick={()=>setOffset({x:0,y:0})} aria-label="Reset weather panel position" title="Reset position">↺</button>
                    </div>
                    <WeatherFetcher onWeatherChange={setWeather} expanded={expanded}/>
                </div>
            </div>
        </div>
    );
}
