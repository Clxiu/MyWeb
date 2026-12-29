import React, {Suspense, useState} from "react";
import RoomScene from "./RoomScene";
import WeatherFetcher from "./WeatherFetcher";
import {useGLTF} from "@react-three/drei";

export function preloadRoom() {
    // Warm only the smallest core assets during the game; remaining props stream in later.
    ["desk", "lamp", "cloud"].forEach(name => useGLTF.preload(`${process.env.PUBLIC_URL}/models/${name}.glb`));
}

export default function WeatherRoom() {
    const [weather, setWeather] = useState("clouds");

    return (
        <div className="weather-room-layout">
            <div className="weather-canvas">
                <Suspense fallback={<p role="status">Loading 3D models…</p>}>
                    <RoomScene weather={weather}/>
                </Suspense>
            </div>
            <WeatherFetcher onWeatherChange={setWeather}/>
        </div>
    );
}
