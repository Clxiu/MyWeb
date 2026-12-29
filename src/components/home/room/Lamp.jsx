import React, {useMemo, useRef} from "react";
import {useGLTF} from "@react-three/drei";
import {useFrame} from "@react-three/fiber";
import {MathUtils, Vector3} from "three";

const Lamp = ({darkMode = false}) => {
    const {scene} = useGLTF(process.env.PUBLIC_URL + "/models/lamp.glb");
    const light = useRef();
    const glow = useRef();
    // Keep the original lamp model. A small warm light is positioned near the shade.
    const target = useMemo(() => new Vector3(10, -13, -21), []);
    useFrame((_, delta) => {
        const t = 1 - Math.exp(-delta * 5);
        if (light.current) light.current.intensity = MathUtils.lerp(light.current.intensity, darkMode ? 1600 : 0, t);
        if (glow.current) glow.current.material.opacity = MathUtils.lerp(glow.current.material.opacity, darkMode ? .95 : 0, t);
    });
    return (
        <group>
            <primitive object={scene} position={[30, -12.6, -34]} scale={0.7} rotation={[0, Math.PI * 5 / 4, 0]}/>
            <pointLight ref={light} position={[22, 8, -29]} intensity={darkMode ? 1600 : 0} color="#ffd39a" distance={100} decay={2}/>
            <mesh ref={glow} position={[22, 8, -29]}>
                <sphereGeometry args={[1.6, 12, 8]}/>
                <meshBasicMaterial color="#ffe5b4" transparent opacity={darkMode ? .95 : 0} depthWrite={false}/>
            </mesh>
            <object3D position={target}/>
        </group>
    );
};

export default Lamp;
