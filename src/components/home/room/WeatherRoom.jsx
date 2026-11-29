import React, {Suspense, useState} from "react";
import RoomScene from "./RoomScene";
import WeatherFetcher from "./WeatherFetcher";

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
