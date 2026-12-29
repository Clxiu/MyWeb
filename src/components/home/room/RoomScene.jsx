import React, {Suspense, useEffect} from "react";
import {Canvas, useThree} from "@react-three/fiber";
import {OrbitControls} from "@react-three/drei";

import RoomLighting from "./RoomLighting";
import RoomDetails from "./RoomDetails";
import Desk from "./Desk";
import Cloud from "./Cloud";
import Lamp from "./Lamp"
import Window from "./Window"
import SmallDesk from "./SmallDesk";
import Plant from "./Plant";
import Rhythm from "./Rhythm";
import Book from "./Book";
import Guitar from "./Guitar";
import Cat from "./Cat";
import RainEffect from "./RainEffect";
import SunEffect from "./SunEffect";
import DrizzleEffect from "./DrizzleEffect";
import SnowEffect from "./SnowEffect";
import ThunderEffect from "./ThunderEffect";
import MistEffect from "./MistEffect";
import WindEffect from "./WindEffect";

function CameraZoom({zoom}) {
    const camera = useThree(state=>state.camera);
    useEffect(()=>{camera.zoom=zoom;camera.updateProjectionMatrix();},[camera,zoom]);
    return null;
}

const RoomScene = React.memo(function RoomScene({weather, darkMode = false, zoom = 1}) {
    return (
        <Canvas frameloop="always" fallback={<p>WebGL is unavailable in this browser.</p>} dpr={[1, 1.5]} gl={{localClippingEnabled: true, powerPreference: "low-power"}} shadows camera={{position: [150, 60, 230], fov: 55}}>
            <CameraZoom zoom={zoom}/>
            <RoomLighting darkMode={darkMode} weather={weather}/>

            {/* floor */}
            <mesh receiveShadow position={[0, -54, 30]}>
                <boxGeometry args={[155, 5, 155]}/>
                <meshStandardMaterial color="#A17B5E"/>
            </mesh>

            {/* walls */}
            <mesh position={[48.5, 23.5, -45.5]}>
                <boxGeometry args={[53, 150, 5]}/>
                <meshStandardMaterial color="#D3AFA2" transparent opacity={1}/>
            </mesh>
            <mesh position={[-48.5, 23.5, -45.5]}>
                <boxGeometry args={[53, 150, 5]}/>
                <meshStandardMaterial color="#D3AFA2" transparent opacity={1}/>
            </mesh>
            <mesh position={[0, 82, -45.5]}>
                <boxGeometry args={[44, 33, 5]}/>
                <meshStandardMaterial color="#D3AFA2" transparent opacity={1}/>
            </mesh>
            <mesh position={[0, -25, -45.5]}>
                <boxGeometry args={[44, 53, 5]}/>
                <meshStandardMaterial color="#D3AFA2" transparent opacity={1}/>
            </mesh>
            <mesh position={[-75, 23.5, 30]} rotation={[0, Math.PI / 2, 0]}>
                <boxGeometry args={[150, 150, 5]}/>
                <meshStandardMaterial color="#D3AFA2" transparent opacity={1}/>
            </mesh>

            {/* shelf */}
            <mesh position={[-65, 20, 65]}>
                <boxGeometry args={[20, 1.5, 50]}/>
                <meshStandardMaterial color="#A17B5E" transparent opacity={1}/>
            </mesh>

            <Suspense fallback={null}><Cloud nightcap={darkMode} sleeping={darkMode && weather === "clear"}/></Suspense>
            <Suspense fallback={null}><Desk/></Suspense>
            <Suspense fallback={null}><Lamp darkMode={darkMode}/></Suspense>
            <Suspense fallback={null}><Window/></Suspense>
            <Suspense fallback={null}><SmallDesk/></Suspense>
            <Suspense fallback={null}><Plant/></Suspense>
            <Suspense fallback={null}><Rhythm/></Suspense>
            <Suspense fallback={null}><Book/></Suspense>
            <Suspense fallback={null}><Guitar/></Suspense>
            <Suspense fallback={null}><Cat/></Suspense>
            <RoomDetails darkMode={darkMode}/>
            {weather === "rain" && <Suspense fallback={null}><RainEffect/></Suspense>}
            {weather === "clear" && (darkMode ? <mesh position={[-20,85,25]}><sphereGeometry args={[8,24,16]}/><meshBasicMaterial color="#e0ecff"/></mesh> : <Suspense fallback={null}><SunEffect/></Suspense>)}
            {weather === "drizzle" && <Suspense fallback={null}><DrizzleEffect darkMode={darkMode}/></Suspense>}
            {weather === "snow" && <Suspense fallback={null}><SnowEffect/></Suspense>}
            {weather === "thunderstorm" && <Suspense fallback={null}><ThunderEffect/></Suspense>}
            {weather === "mist" && <Suspense fallback={null}><MistEffect/></Suspense>}
            {weather === "wind" && <Suspense fallback={null}><WindEffect/></Suspense>}
            <OrbitControls enableZoom={false} enablePan={false} enableDamping dampingFactor={0.08} minPolarAngle={0.35} maxPolarAngle={Math.PI / 2.1}/>
        </Canvas>
    );
});

export default RoomScene;
