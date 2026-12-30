import React, {lazy, Suspense, useEffect, useMemo, useRef, useState} from "react";
import {geoOrthographic, geoPath, geoDistance} from "d3-geo";
import {feature} from "topojson-client";
import world from "world-atlas/land-110m.json";
import locations from "../../travel/places.json";
import "./TravelPage.css";

import {createStore, values, set} from "idb-keyval";
import {cloud,fetchPhotos,publishPhoto,isAdmin,removePhoto} from "./travelCloud";

const AddPhoto = lazy(()=>import("./AddPhoto"));
const store = createStore("travel-albums","photos");

function Photo({photo,alt}) {
    const [url,setUrl] = useState("");
    useEffect(()=>{
        if (!photo.blob) return;
        const src = URL.createObjectURL(photo.blob);
        setUrl(src);
        return ()=>URL.revokeObjectURL(src);
    },[photo]);
    return <>
        <img src={photo.src || url || undefined} alt={alt}/>
        {photo.date && <div className="photo-info">
            <span className={photo.admin ? "role-tag admin" : "role-tag"}>{photo.blob ? "Local" : photo.admin ? "Admin" : "Guest"}</span>
            {photo.date} · {photo.category}
        </div>}
    </>;
}

const land = feature(world, world.objects.land);
const files = require.context("../../travel", true, /\.(jpe?g|png|webp|avif)$/i);
const paths = files.keys().sort((a,b) => a.localeCompare(b, "en", {numeric:true}));
const photoCount = n => `${n} ${n === 1 ? "photo" : "photos"}`;
const albums = locations.map(([country, name, lon, lat, folder = `${country}/${name}`]) => ({
    country, name, point:[lon, lat],
    photos: paths.filter(path => path.startsWith(`./${folder}/`)).map(path => ({src:files(path)}))
}));
const initial = albums.find(a=>a.photos.length)?.point || [105,26];

function groupPhotos(saved) {
    const groups = albums.filter(a=>a.photos.length).map(a=>({...a,photos:[...a.photos]}));
    for (const photo of saved) {
        const {country,name,point} = photo;
        let group = groups.find(p=>p.name===name && p.country===country);
        if (!group) {
            group = {country,name,point,photos:[]};
            groups.push(group);
        }
        if (!group.point) group.point = point;
        group.photos.push(photo);
    }
    return groups.length ? groups : albums;
}
const clamp = (x,min,max) => Math.min(max, Math.max(min,x));

function Globe({places, center, setCenter, open, active, highlight}) {
    const [zoom, setZoom] = useState(1);
    const drag = useRef(null);
    const projection = geoOrthographic().translate([360,225]).scale(194*zoom)
        .rotate([-center[0],-center[1]]).precision(0.4);
    function start(event) {
        if (!event.isPrimary) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = {x:event.clientX, y:event.clientY, center, target:event.target.closest("[data-pin]")};
    }
    function move(event) {
        const d = drag.current;
        if (!d || !event.isPrimary) return;
        const dx = event.clientX-d.x, dy = event.clientY-d.y;
        if (Math.hypot(dx,dy)<4 && !d.moved) return;
        d.moved = true;
        const sensitivity = 210/event.currentTarget.clientWidth/zoom;
        setCenter([d.center[0]-dx*sensitivity,clamp(d.center[1]+dy*sensitivity,-90,90)]);
    }
    function finish(event) {
        if (!event.isPrimary) return;
        const d = drag.current;
        drag.current = null;
        if (d?.target && !d.moved) open(places[Number(d.target.dataset.pin)]);
    }
    return <div className="atlas">
        <svg viewBox="0 0 720 450" aria-label="Interactive travel globe" onPointerDown={start} onPointerMove={move}
             onPointerUp={finish} onPointerCancel={()=>drag.current=null}>
            <defs>
                <radialGradient id="sea" cx="34%" cy="32%" r="69%">
                    <stop stopColor="#33617b"/><stop offset=".48" stopColor="#122f46"/><stop offset="1" stopColor="#020d1b"/>
                </radialGradient>
            </defs>
            <circle cx="360" cy="225" r={194*zoom} fill="url(#sea)" stroke="#417587" strokeWidth=".7" style={{filter:"drop-shadow(0 0 13px #27668366)"}}/>
            <path d={geoPath(projection)(land)} fill="#6ab9d00e" stroke="#80c8dc" strokeOpacity=".78" strokeWidth=".85"/>
            {places.map((place,i)=>{
                if (!place.point || geoDistance(center,place.point)>Math.PI/2) return null;
                const [x,y] = projection(place.point);
                const selected = active===place;
                return <g key={i} transform={`translate(${x} ${y})`} data-pin={i} style={{cursor:"pointer"}}
                          onPointerEnter={()=>highlight(place)} onPointerLeave={()=>highlight(null)}>
                    <title>{place.name}</title>
                    <circle r="10" fill="#9eeaff" opacity=".12"/>
                    <circle className={selected?"pin selected":"pin"} r={selected?6:4} fill={selected?"#ffcd80":"#e8fcff"}/>
                </g>;
            })}
        </svg>
        <div className="atlas-tools">
            <button aria-label="Zoom in" onClick={()=>setZoom(clamp(zoom*1.4,1,6))}>＋</button>
            <button aria-label="Zoom out" onClick={()=>setZoom(clamp(zoom/1.4,1,6))}>−</button>
            <button aria-label="Reset globe" onClick={()=>{setZoom(1);setCenter(initial);}}>↺</button>
        </div>
        <small>{active?.name || "Drag to rotate · Tap a dot to view photos"}</small>
    </div>;
}

function Account({admin}) {
    const dialog = useRef(null);
    const [error,setError] = useState("");
    const [sending,setSending] = useState(false);
    const rateLimit = "Email limit reached. Wait an hour before requesting another link.";
    async function resend(event) {
        const email = event.currentTarget.form.elements.namedItem("email");
        if (!email.reportValidity() || sending) return;
        setSending(true);
        setError("");
        try {
            const result = await cloud.auth.resend({type:"signup",email:email.value.trim()});
            if (result.error) throw result.error;
            setError("Request accepted. Check your inbox and spam folder. Use only the newest link.");
        } catch (err) {
            setError(err.status===429 ? rateLimit : "Could not request a confirmation email. Please try again later.");
        } finally {
            setSending(false);
        }
    }
    async function login(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const fields = new FormData(form);
        const credentials = {email:fields.get("email"),password:fields.get("password")};
        const register = event.nativeEvent.submitter?.value==="register";
        const result = register ? await cloud.auth.signUp(credentials) : await cloud.auth.signInWithPassword(credentials);
        form.elements.namedItem("password").value = "";
        if (result.error?.status===429) return setError(rateLimit);
        if (result.error?.code==="email_not_confirmed") return setError("Confirm your email first. Use the newest link or request another below.");
        if (register && !result.error && !result.data.session) {
            setError("Check your email to confirm your account, then return here and sign in.");
            return;
        }
        if (result.error || !await isAdmin().catch(()=>false)) {
            setError("Unable to sign in as admin.");
            if (result.data.user) await cloud.auth.signOut({scope:"local"});
            return;
        }
        dialog.current.close();
    }
    return <div className="travel-account">
        <span className={admin ? "role-tag admin" : "role-tag"}>{admin ? "Admin" : "Guest"}</span>
        <button onClick={()=>admin ? cloud.auth.signOut({scope:"local"}) : dialog.current.showModal()}>
            {admin ? "Sign out" : "Admin sign in"}
        </button>
        <dialog className="photo-editor" ref={dialog} aria-label="Admin sign in" onClose={()=>{dialog.current.querySelector("form").reset();setError("");}}>
            <div className="album-bar">Admin sign in<button aria-label="Close" onClick={()=>dialog.current.close()}>×</button></div>
            <form onSubmit={login}>
                <label>Email<input type="email" autoComplete="username" required name="email"/></label>
                <label>Password<input type="password" autoComplete="current-password" required name="password"/></label>
                {error && <div role="alert">{error}</div>}
                <button className="save-photo">Sign in</button>
                <button className="save-photo" type="button" disabled={sending} onClick={resend}>
                    {sending ? "Requesting…" : "Resend confirmation email"}
                </button>
                <small>First time? Use the designated admin email and choose a password. Other addresses cannot gain admin access.</small>
                <button className="save-photo" value="register">Create account</button>
            </form>
        </dialog>
    </div>;
}

export default function TravelPage() {
    const [admin,setAdmin] = useState(false);
    const [cloudError,setCloudError] = useState(false);
    const [loading,setLoading] = useState(!!cloud);
    useEffect(()=>{
        if (!cloud) return;
        let live = true;
        let revision = 0;
        const {data:{subscription}} = cloud.auth.onAuthStateChange((_,session)=>{
            const current = ++revision;
            setAdmin(false);
            if (session) setTimeout(()=>isAdmin().then(ok=>{
                if (live && revision===current) setAdmin(ok);
            }).catch(()=>{if(live) setAdmin(false);}),0);
        });
        fetchPhotos().then(items=>{
            if (!live) return;
            setSaved(current=>[...items,...current]);
            if (items[0]?.point) setCenter(items[0].point);
        }).catch(()=>{if(live) setCloudError(true);}).finally(()=>{if(live) setLoading(false);});
        return ()=>{live=false;subscription.unsubscribe();};
    },[]);
    const [saved,setSaved] = useState([]);
    const [editing,setEditing] = useState(false);
    const [storageError,setStorageError] = useState(false);
    const places = useMemo(()=>groupPhotos(saved),[saved]);
    const countries = [...new Set(places.map(place=>place.country))];
    const count = places.reduce((sum,p)=>sum+p.photos.length,0);
    useEffect(()=>{
        let live = true;
        values(store).then(items=>{
            if (!live) return;
            items.sort((a,b)=>b.created-a.created);
            setSaved(current=>[...current,...items.filter(item=>!current.some(p=>p.id===item.id))]);
            if (!cloud && items[0]?.point) setCenter(items[0].point);
        }).catch(()=>{if(live) setStorageError(true);});
        return ()=>{live=false;};
    },[]);
    async function save(photo) {
        const entry = cloud ? await publishPhoto(photo) : {...photo,id:crypto.randomUUID(),created:Date.now()};
        if (!cloud) await set(entry.id,entry,store);
        setSaved(current=>[entry,...current]);
        if (entry.point) setCenter(entry.point);
    }
    const [center,setCenter] = useState(initial);
    const [active,highlight] = useState(null);
    const [album,setAlbum] = useState(null);
    const [index,setIndex] = useState(0);
    const dialog = useRef(null);
    function open(place) {
        if (place.point) setCenter(place.point);
        setAlbum(place);
        setIndex(0);
        highlight(null);
        dialog.current.showModal();
    }
    const size = album?.photos.length || 0;
    async function moderate() {
        const photo = album.photos[index];
        if (!window.confirm("Delete this public photo for everyone?")) return;
        try {
            await removePhoto(photo);
            setSaved(items=>items.filter(p=>p.id!==photo.id));
            dialog.current.close();
        } catch {
            window.alert("Could not confirm deletion. Refresh and check the album.");
        }
    }
    const step = delta => setIndex(i => (i+delta+size)%size);
    return <div className="site-shell travel" lang="en">
        <div className="travel-title">
            <div><b>TRAVEL PHOTOGRAPHY</b><h1>Places I’ve Been</h1></div>
            <span>{count ? `${countries.length} ${countries.length === 1 ? "country" : "countries"} · ${places.length} ${places.length === 1 ? "place" : "places"} · ${photoCount(count)}` : "Sample locations · Photos coming soon"}</span>
            {cloud && <Account admin={admin}/>}
            <button className="save-photo" disabled={loading} onClick={()=>setEditing(true)}>＋ Add photo</button>
        </div>
        {cloudError && <div role="alert">Could not load the shared album. Refresh to retry.</div>}
        {storageError && <div role="alert">Local photos could not be loaded. Check site storage permissions.</div>}
        {editing && <Suspense fallback={<div role="status">Loading photo editor…</div>}>
            <AddPhoto close={()=>setEditing(false)} save={save} online={!!cloud} admin={admin}/>
        </Suspense>}
        <div className="travel-panel">
            <Globe {...{places,center,setCenter,open,active,highlight}}/>
            <aside>
                <h2>Places</h2>
                <div className="travel-list">
                    {countries.map(country=><div key={country}>
                        <small>{country}</small>
                        {places.filter(p=>p.country===country).map(p=>
                            <button key={p.name} className={active===p?"lit":""} onClick={()=>open(p)}
                                onPointerEnter={()=>highlight(p)} onPointerLeave={()=>highlight(null)}>
                                {p.name}<small>{photoCount(p.photos.length)}</small>
                            </button>)}
                    </div>)}
                </div>
            </aside>
        </div>
        <dialog ref={dialog} onClose={()=>setAlbum(null)} aria-label="Photo album" onKeyDown={e=>{
            if (size && ["ArrowLeft","ArrowRight"].includes(e.key)) step(e.key==="ArrowLeft"?-1:1);
        }}>
            <div className="album-bar">{album?.name}<button aria-label="Close" onClick={()=>dialog.current.close()}>×</button></div>
            {size ? <Photo photo={album.photos[index]} alt={`${album.name}, ${index+1} of ${size}`}/> : <p>No photos yet.</p>}
            {admin && album?.photos[index]?.path && <button className="save-photo" onClick={moderate}>Delete photo</button>}
            {size>1 && <div className="album-bar"><button onClick={()=>step(-1)}>Previous</button>{index+1} / {size}<button onClick={()=>step(1)}>Next</button></div>}
        </dialog>
    </div>;
}
