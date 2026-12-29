import React, {useRef, useMemo, useEffect, useState} from "react";
import {useGLTF} from "@react-three/drei";
import {useFrame} from "@react-three/fiber";
import {Box3, Vector3, CatmullRomCurve3} from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader";
import {MeshoptDecoder} from "three/examples/jsm/libs/meshopt_decoder.module.js";

// Pages compresses deployed GLBs with EXT_meshopt_compression.
const accessoryLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

let hatPromise;
let maskPromise;
function loadMask() {
    if (!maskPromise) maskPromise = accessoryLoader.loadAsync(`${process.env.PUBLIC_URL}/models/sleep-mask-optimized.glb`).catch(error => {maskPromise = undefined; throw error;});
    return maskPromise;
}
function loadHat() {
    if (!hatPromise) hatPromise = accessoryLoader.loadAsync(`${process.env.PUBLIC_URL}/models/sleeping-hat-optimized.glb`).catch(error => {hatPromise = undefined; throw error;});
    return hatPromise;
}

function useSleepingHat() {
    const [hat, setHat] = useState(null);
    useEffect(() => {
        let active = true;
        loadHat().then(gltf => {if (active) setHat(gltf.scene);}).catch(error => {if (active) console.warn("Sleeping hat GLB load failed:", error);});
        return () => {active = false;};
    }, []);
    return useMemo(() => {
        if (!hat) return null;
        const model = hat.clone(true);
        model.updateMatrixWorld(true);
        const box = new Box3().setFromObject(model);
        const size = box.getSize(new Vector3());
        const center = box.getCenter(new Vector3());
        return size.x > 0 ? {model, size, center, bottom: box.min.y} : null;
    }, [hat]);
}

function useSleepMask(enabled) {
    const [scene, setScene] = useState(null);
    useEffect(() => {
        if (!enabled) return;
        let active = true;
        loadMask().then(gltf => {if (active) setScene(gltf.scene);}).catch(error => {if (active) console.warn("Sleep mask GLB load failed:", error);});
        return () => {active = false;};
    }, [enabled]);
    return useMemo(() => {
        if (!scene) return null;
        const model = scene.clone(true);
        model.updateMatrixWorld(true);
        const box = new Box3().setFromObject(model);
        const size = box.getSize(new Vector3());
        return size.x > 0 ? {model, size, center:box.getCenter(new Vector3()), back:box.min.z} : null;
    }, [scene]);
}

function SleepAccessories({bounds, sleeping}) {
    const hat = useSleepingHat();
    const mask = useSleepMask(sleeping);
    const {center, size, max} = bounds;
    const width = size.x;
    const h = size.y;
    const front = max.z + width * .012;
    const hatCurve = useMemo(() => new CatmullRomCurve3([
        new Vector3(0,0,0), new Vector3(.02,.16,0),
        new Vector3(.12,.31,0), new Vector3(.26,.29,0),
        new Vector3(.34,.17,0)
    ]), []);
    // A padded two-lobe sleep mask, stitched edge and wraparound strap.
    return <>
        {sleeping && (mask ? <group position={[center.x,center.y-h*.06,front-width*.16]} rotation={[0,.32,0]} scale={width*.24/mask.size.x}>
            <primitive object={mask.model} position={[-mask.center.x,-mask.center.y,-mask.back]}/>
        </group> : <group position={[center.x,center.y-h*.06,front]} scale={width}>
            <mesh position={[0,0,-.025]} scale={[.37,.066,.10]}>
                <sphereGeometry args={[1,24,12]}/><meshStandardMaterial color="#526987" roughness={.9}/>
            </mesh>
            {[-1,1].map(side=><group key={side} position={[side*.137,0,.035]}>
                <mesh scale={[.15,.103,.047]}>
                    <sphereGeometry args={[1,24,16]}/><meshStandardMaterial color="#92abc9" roughness={.8} emissive="#25374f" emissiveIntensity={.35}/>
                </mesh>
                <mesh position={[0,-.007,.041]} rotation={[0,0,side*.09]} scale={[.071,.009,.008]}>
                    <sphereGeometry args={[1,16,8]}/><meshStandardMaterial color="#31465f"/>
                </mesh>
            </group>)}
        </group>)}
        {hat ? <group position={[center.x,max.y-h*.40,center.z]} rotation={[0,0,-.30]} scale={width*.29/hat.size.x}>
            <primitive object={hat.model} position={[-hat.center.x,-hat.bottom,-hat.center.z]}/>
        </group> : <group position={[center.x-width*.10,max.y-h*.13,center.z]} rotation={[0,0,-.13]} scale={width}>
            <mesh scale={[.26,.065,.23]}>
                <sphereGeometry args={[1,24,12]}/><meshStandardMaterial color="#dce7f1" roughness={.9}/>
            </mesh>
            <mesh position={[.025,.13,0]} rotation={[0,0,-.22]}>
                <coneGeometry args={[.22,.31,24]}/><meshStandardMaterial color="#627fa6" roughness={.9} emissive="#20334f" emissiveIntensity={.3}/>
            </mesh>
            <mesh>
                <tubeGeometry args={[hatCurve,20,.049,10,false]}/><meshStandardMaterial color="#627fa6" roughness={.9}/>
            </mesh>
            <mesh position={[.34,.17,0]}>
                <sphereGeometry args={[.063,16,12]}/><meshStandardMaterial color="#e4edf5" roughness={1}/>
            </mesh>
        </group>}
    </>;
}

const Cloud = ({position = [10, 0, 20], scale = 10, sleeping = false, nightcap = false}) => {
    const group = useRef();
    const {scene} = useGLTF(process.env.PUBLIC_URL + "/models/cloud.glb");
    const clouds = useMemo(() => [scene.clone(), scene.clone(), scene.clone()], [scene]);
    const bounds = useMemo(() => {
        scene.updateMatrixWorld(true);
        const box = new Box3().setFromObject(scene);
        if (box.isEmpty()) return null;
        return {center:box.getCenter(new Vector3()).multiplyScalar(scale),size:box.getSize(new Vector3()).multiplyScalar(scale),max:box.max.clone().multiplyScalar(scale)};
    }, [scene, scale]);
    useFrame(({clock}) => {
        if (group.current) group.current.position.y = 60 + Math.sin(clock.getElapsedTime()) * .3;
    });
    return <group ref={group} position={[position[0],60,position[2]]}>
        <primitive object={clouds[0]} scale={scale}/>
        <primitive object={clouds[1]} position={[1.5,.3,-1]} scale={scale}/>
        <primitive object={clouds[2]} position={[-1.2,.6,1]} scale={scale}/>
        {nightcap && bounds && <SleepAccessories bounds={bounds} sleeping={sleeping}/>}
    </group>;
};

export default Cloud;
