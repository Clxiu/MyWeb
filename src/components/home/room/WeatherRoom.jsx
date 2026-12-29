import React, {Suspense, useState} from "react";
import RoomScene from "./RoomScene";
import WeatherFetcher from "./WeatherFetcher";
import {useGLTF} from "@react-three/drei";

export function preloadRoom() {
    // Warm only the smallest core assets during the game; remaining props stream in later.
    ["desk", "lamp", "cloud"].forEach(name => useGLTF.preload(`${process.env.PUBLIC_URL}/models/${name}.glb`));
}

export default function WeatherRoom({darkMode = false}) {
    const [weather, setWeather] = useState("clouds");

    return (
        <div className="weather-room-layout world-room" data-weather={weather}>
            <div className="weather-canvas">
                <Suspense fallback={<p role="status">Loading 3D models…</p>}>
                    <RoomScene weather={weather} darkMode={darkMode}/>
                </Suspense>
            </div>
            <p className="world-scene-hint">Drag to explore my room</p>
            <WeatherFetcher onWeatherChange={setWeather}/>
        </div>
    );
}
