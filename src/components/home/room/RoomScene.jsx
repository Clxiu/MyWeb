import React, {Suspense} from "react";
import {Canvas} from "@react-three/fiber";
import {OrbitControls} from "@react-three/drei";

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

const RoomScene = ({weather}) => {
    return (
        <Canvas fallback={<p>WebGL is unavailable in this browser.</p>} dpr={[1, 1.5]} gl={{localClippingEnabled: true, powerPreference: "low-power"}} shadows camera={{position: [150, 60, 230], fov: 55}}>
            <ambientLight intensity={1.5}/>
            <directionalLight position={[10, 20, 10]} intensity={2} castShadow color="#ffffff"/>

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

            <Suspense fallback={null}><Cloud/></Suspense>
            <Suspense fallback={null}><Desk/></Suspense>
            <Suspense fallback={null}><Lamp/></Suspense>
            <Suspense fallback={null}><Window/></Suspense>
            <Suspense fallback={null}><SmallDesk/></Suspense>
            <Suspense fallback={null}><Plant/></Suspense>
            <Suspense fallback={null}><Rhythm/></Suspense>
            <Suspense fallback={null}><Book/></Suspense>
            <Suspense fallback={null}><Guitar/></Suspense>
            <Suspense fallback={null}><Cat/></Suspense>
            {weather === "rain" && <Suspense fallback={null}><RainEffect/></Suspense>}
            {weather === "clear" && <Suspense fallback={null}><SunEffect/></Suspense>}
            {weather === "drizzle" && <Suspense fallback={null}><DrizzleEffect/></Suspense>}
            {weather === "snow" && <Suspense fallback={null}><SnowEffect/></Suspense>}
            {weather === "thunderstorm" && <Suspense fallback={null}><ThunderEffect/></Suspense>}
            {weather === "mist" && <Suspense fallback={null}><MistEffect/></Suspense>}
            {weather === "wind" && <Suspense fallback={null}><WindEffect/></Suspense>}
            <OrbitControls enableZoom={false}/>
        </Canvas>
    );
};

export default RoomScene;
