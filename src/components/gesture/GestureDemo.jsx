import React, {useEffect, useRef, useState} from "react";
import {palmCenter, readSwipe} from "./gestureMotion";
import "./GestureDemo.css";

const WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const leftToRight = [
    {x: .24, y: .51, time: 0}, {x: .38, y: .49, time: 145},
    {x: .53, y: .50, time: 250}, {x: .72, y: .48, time: 390},
];
const samples = {
    still: leftToRight.map(point => ({...point, x: .48})),
    right: leftToRight,
    left: leftToRight.map(point => ({...point, x: 1 - point.x})),
};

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
    const [sample, setSample] = useState(null);

    useEffect(() => {
        if (!cameraOn) return undefined;
        const video = videoRef.current;
        let disposed = false;
        let stream;
        let tracker;
        let frame;
        let lastFrame = -1;
        let lastDetection = -Infinity;
        let lastSwipe = -Infinity;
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
                        points.push(palmCenter(landmarks, now));
                        const result = now - lastSwipe >= 700 ? readSwipe(points) : null;
                        if (result) {
                            setGesture(result);
                            setStage("Motion gate opened");
                            lastSwipe = now;
                            points = [];
                        } else if (now - lastSwipe >= 600) {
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
        setSample(null);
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
        const result = readSwipe(samples[key]);
        setStage(result ? "Motion gate opened" : "Motion gate closed");
        setGesture(result);
    }

    return (
        <section className="portfolio-section gesture-demo" aria-labelledby="gesture-demo-title" id="gesture-demo">
            <h2 id="gesture-demo-title">Try the two-stage pipeline</h2>
            <p>This browser demo tracks one hand with MediaPipe, then labels horizontal swipes from changes in palm position. Its motion rules illustrate the project’s gating idea. The research results above are from the original Python and TSM experiments.</p>
            <div className="gesture-grid">
                <div className="gesture-stage">
                    <video ref={videoRef} muted playsInline hidden={!cameraOn} aria-label="Local camera preview"/>
                    {!cameraOn && (
                        <div className="gesture-sample-track" aria-hidden="true">
                            {(samples[sample] ?? samples.still).map((point, index) => (
                                <span key={point.time} style={{left: `${point.x * 100}%`, top: `${point.y * 100}%`, opacity: .35 + index * .2}}/>
                            ))}
                        </div>
                    )}
                </div>
                <div className="portfolio-card gesture-controls">
                    <div className="gesture-result" role="status" aria-live="polite">
                        <p className="eyebrow">{cameraOn ? "Camera" : sample ? "Sample input" : "Demo"}</p>
                        <strong>{gesture ?? stage}</strong>
                        {gesture && <p>{stage}</p>}
                    </div>
                    <button className="portfolio-button filled" type="button" onClick={toggleCamera}>
                        {cameraOn ? "Stop camera" : "Start camera"}
                    </button>
                    <p>Keep a hand in the frame and swipe left or right. Camera frames stay in this browser.</p>
                    {!cameraOn && (
                        <div className="portfolio-actions" aria-label="Sample inputs" role="group">
                            <button className="portfolio-button" type="button" onClick={() => runSample("left")}>Sample left swipe</button>
                            <button className="portfolio-button" type="button" onClick={() => runSample("right")}>Sample right swipe</button>
                            <button className="portfolio-button" type="button" onClick={() => runSample("still")}>Sample still hand</button>
                        </div>
                    )}
                    {error && <p role="alert">{error}</p>}
                </div>
            </div>
        </section>
    );
}
