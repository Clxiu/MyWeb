import React, {useRef, useMemo} from "react";
import {useFrame} from "@react-three/fiber";
import {Color, MathUtils} from "three";

export default function RoomLighting({darkMode, weather}) {
    const ambient = useRef(), key = useRef(), fill = useRef();
    const overcast = ["rain","drizzle","thunderstorm","mist","snow"].includes(weather);
    const colors = useMemo(() => ({
        day: new Color("#fff4e2"), cloud: new Color("#d5e6fa"), night: new Color("#729acb"),
        ambientDay: new Color("#ffffff"), ambientNight: new Color("#8daacb")
    }), []);
    useFrame((_, delta) => {
        const t = 1 - Math.exp(-delta * 4);
        if (!ambient.current || !key.current || !fill.current) return;
        ambient.current.intensity = MathUtils.lerp(ambient.current.intensity, darkMode ? .48 : overcast ? 1.15 : 1.5, t);
        ambient.current.color.lerp(darkMode ? colors.ambientNight : colors.ambientDay, t);
        key.current.intensity = MathUtils.lerp(key.current.intensity, darkMode ? .48 : overcast ? 1.2 : 2, t);
        key.current.color.lerp(darkMode ? colors.night : overcast ? colors.cloud : colors.day, t);
        fill.current.intensity = MathUtils.lerp(fill.current.intensity, darkMode ? .25 : .35, t);
    });
    return <>
        <ambientLight ref={ambient} intensity={1.5}/>
        <directionalLight ref={key} position={[75, 110, 90]} intensity={2} color="#fff4e2"/>
        <directionalLight ref={fill} position={[-55, 45, 70]} intensity={.35} color="#b1d2ed"/>
    </>;
}
