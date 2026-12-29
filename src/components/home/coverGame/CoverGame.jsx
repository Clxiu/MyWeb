import Icon from "../../Icon";
import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from "react";
import "./CoverGame.css";

const START = 12;
const BOX = 50;

export default function CoverGame({onGameComplete, opening = false}) {
    const [position, setPosition] = useState(START);
    const [jumping, setJumping] = useState(false);
    const [cleared, setCleared] = useState(false);
    const skipButton = useRef(null);
    useLayoutEffect(() => {
        document.documentElement.classList.add("game-viewport");
        document.body.classList.add("game-viewport");
        skipButton.current?.focus({preventScroll: true});
        return () => {
            document.documentElement.classList.remove("game-viewport");
            document.body.classList.remove("game-viewport");
        };
    }, []);

    const currentPosition = useRef(START);
    const held = useRef(new Set());
    const jumpTimer = useRef();
    const finishTimer = useRef();

    const jump = useCallback(() => {
        if (jumpTimer.current || finishTimer.current) return;

        setJumping(true);
        jumpTimer.current = window.setTimeout(() => {
            jumpTimer.current = window.setTimeout(() => {
                jumpTimer.current = undefined;
                setJumping(false);
            }, 180);
            if (Math.abs(currentPosition.current - BOX) <= 7) {
                held.current.clear();
                setCleared(true);
                finishTimer.current = window.setTimeout(onGameComplete, 550);
            }
        }, 240);
    }, [onGameComplete]);

    useEffect(() => {
        const resetKeys = () => held.current.clear();
        const keyDown = (event) => {
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            if (event.key === "Escape") {
                onGameComplete();
            } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                held.current.add(event.key);
            } else if ((event.key === "ArrowUp" || event.key === " ") &&
                       !event.target.closest?.("button, a, input, textarea, select, [contenteditable]")) {
                event.preventDefault();
                if (!event.repeat) jump();
            }
        };
        const keyUp = (event) => held.current.delete(event.key);
        window.addEventListener("keydown", keyDown);
        window.addEventListener("keyup", keyUp);
        window.addEventListener("blur", resetKeys);

        let frame;
        let previousTime;
        const tick = (time) => {
            const direction = Number(held.current.has("ArrowRight")) - Number(held.current.has("ArrowLeft"));
            if (direction && previousTime !== undefined && !finishTimer.current) {
                const elapsed = Math.min(time - previousTime, 32);
                const next = Math.max(6, Math.min(94, currentPosition.current + direction * elapsed * 0.045));
                currentPosition.current = next;
                setPosition(next);
            }
            previousTime = time;
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);

        return () => {
            window.removeEventListener("keydown", keyDown);
            window.removeEventListener("keyup", keyUp);
            window.removeEventListener("blur", resetKeys);
            cancelAnimationFrame(frame);
            window.clearTimeout(jumpTimer.current);
            window.clearTimeout(finishTimer.current);
        };
    }, [jump, onGameComplete, opening]);

    const moveButton = (key, label, glyph) => (
        <button type="button" aria-label={label}
                onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    held.current.add(key);
                }}
                onLostPointerCapture={() => held.current.delete(key)}
                onClick={(event) => {
                    if (event.detail !== 0 || finishTimer.current) return;
                    const next = Math.max(6, Math.min(94, currentPosition.current + (key === "ArrowLeft" ? -5 : 5)));
                    currentPosition.current = next;
                    setPosition(next);
                }}>
            <span aria-hidden="true">{glyph}</span>
        </button>
    );

    return (
        <section className="cover-game cover-game-fullscreen" aria-labelledby="cover-game-title">
            <div className="cover-game-heading">
                <div>
                    <p className="cover-game-brand" aria-hidden="true">LINGX.DEV / PLAY</p>
                    <h1 id="cover-game-title">{opening ? "Welcome to LingX.dev" : "Mini platformer"}</h1>
                    <p>Jump under the mystery box{opening ? " to enter the site." : " to finish."}</p>
                </div>
                <button className="portfolio-button cover-skip" ref={skipButton} type="button" onClick={onGameComplete}>
                    {opening ? "Skip to website" : "Back to projects"} <Icon name="right"/>
                </button>
            </div>
            <div className="cover-stage" aria-hidden="true">
                <div className={`mystery-box ${cleared ? "box-jump" : ""}`}/>
                <div className={`cover-player ${jumping ? "jump" : ""}`} style={{left: `${position}%`}}/>
            </div>
            <div className="cover-game-controls">
                <p role="status">{cleared ? "Mystery box hit!" : "← → Move · ↑ / Space Jump"}</p>
                <div className="cover-direction-buttons" aria-label="Game controls" role="group">
                    {moveButton("ArrowLeft", "Move left", <Icon name="left"/>)}
                    <button type="button" aria-label="Jump" onClick={jump}><span aria-hidden="true"><Icon name="up"/></span></button>
                    {moveButton("ArrowRight", "Move right", <Icon name="right"/>)}
                </div>
            </div>
        </section>
    );
}
