import React, {useEffect, useRef, useState} from "react";
import {palmCenter, readMotion} from "./gestureMotion";
import "./GestureDemo.css";

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const samples = {
    in: ["Zoom in", "Start with thumb and index finger together, then spread them apart.", 0, 0, 1],
    out: ["Zoom out", "Start with thumb and index finger apart, then pinch them together.", 0, 0, -1],
    left: ["Swipe left", "Move your open hand to the left.", -1, 0],
    right: ["Swipe right", "Move your open hand to the right.", 1, 0],
    up: ["Swipe up", "Lift your open hand straight up.", 0, -1],
    down: ["Swipe down", "Lower your open hand straight down.", 0, 1],
    still: ["Still hand", "Hold your hand steady. No gesture should trigger.", 0, 0],
};

function samplePoints(key) {
    const [, , dx, dy, zoom = 0] = samples[key];
    return [0, 1, 2, 3].map(i => ({
        x: .5 + dx * (i - 1.5) * .15,
        y: .5 + dy * (i - 1.5) * .15,
        span: .65 + zoom * (i - 1.5) * .32,
        time: i * 130,
    }));
}

function Guide({sample}) {
    const [label, hint, dx, dy, zoom] = samples[sample];
    return (
        <div className="gesture-guide">
            <svg key={sample} viewBox="0 0 160 120" aria-hidden="true" fill="none" stroke="currentColor"
                 strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {zoom ? <>
                    <path d="M57 100Q38 88 43 64M103 100Q116 82 109 64"/>
                    <g className="finger" style={{"--angle": zoom * 17 + "deg", transformOrigin: "53px 81px"}}>
                        <path d="M43 64V29a9 9 0 0 1 18 0v41" fill="var(--surface)"/>
                        <circle cx="52" cy="30" r="4"/>
                    </g>
                    <g className="finger" style={{"--angle": -zoom * 17 + "deg", transformOrigin: "100px 81px"}}>
                        <path d="M109 64V29a9 9 0 0 0-18 0v41" fill="var(--surface)"/>
                        <circle cx="100" cy="30" r="4"/>
                    </g>
                    <path d="M57 100Q80 109 103 100M61 70Q76 89 91 70"/>
                    <path transform="translate(76 12)" d={zoom > 0 ? "M-4 0h-19l5-5m-5 5 5 5M4 0h19l-5-5m5 5-5 5" : "M-23 0h19l-5-5m5 5-5 5M23 0H4l5-5M4 0l5 5"}/>
                </> : <g className={dx || dy ? "moving-hand" : ""} style={{"--x": dx * 32 + "px", "--y": dy * 16 + "px"}}>
                    <path fill="var(--surface)" d="M66 96Q57 84 47 63Q44 53 53 57L62 67V34a5 5 0 0 1 10 0v20-29a5 5 0 0 1 10 0v29-24a5 5 0 0 1 10 0v27-16a5 5 0 0 1 10 0v29Q102 85 93 96Z"/>
                    {(dx || dy) !== 0 && <path transform={`translate(81 73) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`} d="M-10 0H10L4-6M10 0 4 6"/>}
                </g>}
            </svg>
            <div><strong>{label}</strong><p>{hint}</p></div>
        </div>
    );
}

function stopTracks(stream) {
    stream?.getTracks().forEach(track => track.stop());
}

function cameraProblem(error) {
    if (error.name === "NotAllowedError") return "Camera permission was denied. You can still try a sample.";
    if (error.name === "NotFoundError" || error.name === "NotReadableError") {
        return "No camera is available. Try a sample or close any app using the camera.";
    }
    return "The camera or hand tracker could not start. Try a sample instead.";
}

export default function GestureDemo() {
    const videoRef = useRef(null);
    const [cameraOn, setCameraOn] = useState(false);
    const [stage, setStage] = useState("Ready");
    const [gesture, setGesture] = useState(null);
    const [error, setError] = useState("");
    const [sample, setSample] = useState("in");

    useEffect(() => {
        if (!cameraOn) return undefined;
        const video = videoRef.current;
        let disposed = false;
        let stream;
        let tracker;
        let frame;
        let lastFrame = -1;
        let lastDetection = -Infinity;
        let lastMotion = -Infinity;
        let points = [];

        function fail(error) {
            if (disposed) return;
            setError(cameraProblem(error));
            setStage("Ready");
            setCameraOn(false);
        }

        function analyseFrame(now) {
            if (disposed) return;
            if (video.readyState >= 2 && video.currentTime !== lastFrame && now - lastDetection >= 70) {
                lastFrame = video.currentTime;
                lastDetection = now;
                try {
                    const landmarks = tracker.detectForVideo(video, now).landmarks[0];
                    if (!landmarks) {
                        points = [];
                        setStage("No hand detected");
                    } else {
                        points = points.filter(point => now - point.time <= 550);
                        points.push(palmCenter(landmarks, now, video.videoWidth / video.videoHeight));
                        const result = now - lastMotion >= 700 ? readMotion(points) : null;
                        if (result) {
                            setGesture(result);
                            setStage("Motion gate opened");
                            lastMotion = now;
                            points = [];
                        } else if (now - lastMotion >= 600) {
                            setStage("Tracking hand");
                        }
                    }
                } catch (error) {
                    fail(error);
                    return;
                }
            }
            frame = requestAnimationFrame(analyseFrame);
        }

        async function start() {
            try {
                const opened = await navigator.mediaDevices.getUserMedia({
                    video: {facingMode: "user", width: {ideal: 640}, height: {ideal: 480}},
                    audio: false,
                });
                if (disposed) {
                    stopTracks(opened);
                    return;
                }
                stream = opened;
                video.srcObject = stream;
                await video.play();
                if (disposed) return;
                const {FilesetResolver, HandLandmarker} = await import("@mediapipe/tasks-vision");
                if (disposed) return;
                const vision = await FilesetResolver.forVisionTasks(WASM_URL);
                if (disposed) return;
                const detector = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {modelAssetPath: MODEL_URL, delegate: "CPU"},
                    runningMode: "VIDEO",
                    numHands: 1,
                });
                if (disposed) {
                    detector.close();
                    return;
                }
                tracker = detector;
                setStage("No hand detected");
                frame = requestAnimationFrame(analyseFrame);
            } catch (error) {
                fail(error);
            }
        }

        start();
        return () => {
            disposed = true;
            cancelAnimationFrame(frame);
            stopTracks(stream);
            video.srcObject = null;
            tracker?.close();
        };
    }, [cameraOn]);

    function toggleCamera() {
        setError("");
        setGesture(null);

        if (cameraOn) {
            setCameraOn(false);
            setStage("Ready");
            return;
        }
        if (!navigator.mediaDevices?.getUserMedia) {
            setError("Camera access requires a supported browser over HTTPS. You can still try a sample.");
            return;
        }
        setStage("Starting camera and tracker…");
        setCameraOn(true);
    }

    function runSample(key) {
        setError("");
        setSample(key);
        if (cameraOn) return;
        const result = readMotion(samplePoints(key));
        setStage(result ? "Motion gate opened" : "Motion gate closed");
        setGesture(result);
    }

    return (
        <section className="portfolio-section gesture-demo" aria-labelledby="gesture-demo-title" id="gesture-demo">
            <h2 id="gesture-demo-title">Try the two-stage pipeline</h2>
            <p>This browser demo tracks one hand with MediaPipe, then labels four swipe directions and pinch gestures from palm and fingertip motion. Its motion rules illustrate the project’s gating idea. The research results above are from the original Python and TSM experiments.</p>
            <div className="gesture-grid">
                <div className="gesture-stage">
                    <video ref={videoRef} muted playsInline hidden={!cameraOn} aria-label="Local camera preview"/>
                    {!cameraOn && (
                        <div className="gesture-sample-track" aria-hidden="true">
                            {samplePoints(sample).map((point, index) => (
                                <React.Fragment key={point.time}>
                                    {(samples[sample][4] ? [-1, 1] : [0]).map(side => (
                                        <span key={side} style={{left: ((point.x + side * point.span * .26) * 100) + "%",
                                            top: point.y * 100 + "%", opacity: .3 + index * .23}}/>
                                    ))}
                                </React.Fragment>
                            ))}
                            <strong>{samples[sample][0]}</strong>
                        </div>
                    )}
                </div>
                <div className="portfolio-card gesture-controls">
                    <div className="gesture-result" role="status" aria-live="polite">
                        <p className="eyebrow">{cameraOn ? "Camera" : stage === "Ready" ? "Demo" : "Sample input"}</p>
                        <strong>{gesture ?? stage}</strong>
                        {gesture && <p>{stage}</p>}
                    </div>
                    <button className="portfolio-button filled" type="button" onClick={toggleCamera}>
                        {cameraOn ? "Stop camera" : "Start camera"}
                    </button>
                    <p>Keep one hand in view. Camera frames stay in this browser.</p>
                    <Guide sample={sample}/>
                    <div className="portfolio-actions" aria-label={cameraOn ? "Choose a guide" : "Run a sample"} role="group">
                        {Object.entries(samples).map(([key, [label]]) => (
                            <button key={key} className="portfolio-button" type="button"
                                    aria-pressed={sample === key} onClick={() => runSample(key)}>{label}</button>
                        ))}
                    </div>
                    {error && <p role="alert">{error}</p>}
                </div>
            </div>
        </section>
    );
}
