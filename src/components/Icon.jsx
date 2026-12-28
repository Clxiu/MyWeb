import React from "react";

const cloud = "M6 16a4 4 0 0 1-1-7.87A6 6 0 0 1 16.7 7 4.5 4.5 0 1 1 18 16Z";
const paths = {
    terminal: "M4 6l6 6-6 6m9 0h7",
    moon: "M20 14A9 9 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z",
    clear: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    clouds: cloud,
    rain: cloud + "M8 18l-1 3m6-3-1 3m6-3-1 3",
    drizzle: cloud + "M8 19v1m5-1v1m5-1v1",
    snow: "M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3",
    thunderstorm: cloud + "M13 12l-4 7h5l-2 4",
    mist: "M3 7h15M6 12h15M3 17h15",
    wind: "M3 8h9a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M3 16h10a3 3 0 1 1-3 3",
    unknown: "M8 8a4 4 0 1 1 6 3.5Q12 13 12 15m0 4v1",
    education: "M2 9l10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7",
    external: "M13 4h7v7m0-7L9 15M9 5H4v15h15v-5",
    right: "M4 12h16m-6-6 6 6-6 6",
    left: "M20 12H4m6-6-6 6 6 6",
    up: "M12 20V4m-6 6 6-6 6 6"
};

export default function Icon({name}) {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path vectorEffect="non-scaling-stroke" d={paths[name]}/>
        </svg>
    );
}
