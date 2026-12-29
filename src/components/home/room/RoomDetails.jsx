import React from "react";

function Box({position, size, color, rotation, emissive, intensity = 0}) {
    return <mesh position={position} rotation={rotation}>
        <boxGeometry args={size}/><meshStandardMaterial color={color} roughness={.8} emissive={emissive || "#000000"} emissiveIntensity={intensity}/>
    </mesh>;
}

export default function RoomDetails({darkMode}) {
    return <group>
        {/* Framed minimal prints on the left wall. */}
        {[[-72,48,4],[-72,48,29]].map((pos,i)=><group key={i} position={pos} rotation={[0,Math.PI/2,0]}>
            <Box position={[0,0,0]} size={[19,25,1.5]} color="#6b8290"/>
            <Box position={[0,0,.9]} size={[16,22,.4]} color="#e5e1d4"/>
            <Box position={[-3,-3,1.2]} size={[5,11,.4]} color="#7599aa" rotation={[0,0,.25]}/>
            <Box position={[3,3,1.2]} size={[5,9,.4]} color="#bda18a" rotation={[0,0,-.2]}/>
        </group>)}
        {/* Low storage bench with a cushion. */}
        <Box position={[-53,-44,89]} size={[29,14,16]} color="#a3866e"/>
        <Box position={[-53,-36,89]} size={[29,4,16]} color="#8aa7ad"/>
        <Box position={[-53,-44,97.2]} size={[8,1.5,.6]} color="#d2c3ad"/>
        {/* Small floor plant, using lightweight procedural geometry. */}
        <group position={[57,-49,91]}>
            <mesh position={[0,5,0]}><cylinderGeometry args={[5,3.8,10,12]}/><meshStandardMaterial color="#c8b59f"/></mesh>
            {[-1,0,1].map((n,i)=><group key={i} position={[n*2,11,0]} rotation={[0,i*2.1,n*.35]}>
                <mesh position={[0,4,0]}><cylinderGeometry args={[.25,.4,9,5]}/><meshStandardMaterial color="#52776a"/></mesh>
                <mesh position={[0,10,0]} scale={[2,5,1.1]}><sphereGeometry args={[1,8,6]}/><meshStandardMaterial color="#618b78"/></mesh>
            </group>)}
        </group>
        {/* A subtle shelf accent and two books. */}
        <Box position={[-65,23,48]} size={[9,4,11]} color="#a86c56"/>
        <Box position={[-65,25.5,48]} size={[8,1,10]} color="#e9dfc8"/>
        <Box position={[-65,27,48]} size={[8,2,10]} color="#557f91"/>
        {/* Warm decorative wall strip, in addition to the actual desk lamp. */}
        <Box position={[-71,15,31]} size={[.8,1.5,35]} color="#e7d8b8" emissive="#ffca86" intensity={darkMode ? .7 : 0}/>
    </group>;
}
