import {TagPicker} from "./PhotoTags";
import {createAnalyzer,recognitionEnabled} from "../../travel/analyzePhoto";
import React, {useEffect, useRef, useState} from "react";
import Autocomplete, {createFilterOptions} from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import {parse} from "exifr";
import {geoDistance} from "d3-geo";
import cities from "city-timezones/data/cityMap.json";
import locations from "../../travel/places.json";

const options = [
    ...locations.map(([country,name,x,y])=>({country,name,point:[x,y]})),
    ...cities.map(({country,city,province,lng,lat})=>({country,name:city,province,point:[lng,lat]}))
];
const byCountry = new Map();
for (const place of options) {
    if (!place.country || !place.name) continue;
    if (!byCountry.has(place.country)) byCountry.set(place.country,[]);
    byCountry.get(place.country).push(place);
}
const countries = [...byCountry.keys()].sort((a,b)=>a.localeCompare(b,"en"));
for (const list of byCountry.values()) {
    list.sort((a,b)=>a.name.localeCompare(b.name,"en"));
    list.forEach((place,i)=>{
        if (place.province && (list[i-1]?.name===place.name || list[i+1]?.name===place.name)) {
            place.display = place.name + " (" + place.province + ")";
        }
    });
}

const cityLabel = place => place.display || place.name;
const allCities = [...byCountry.values()].flat().sort((a,b)=>a.name.localeCompare(b.name,"en"));
const filterCities = createFilterOptions({
    limit:100,
    trim:true,
    stringify:place=>[cityLabel(place),place.country].join(", ")
});

function nearest(point) {
    let best, distance = 50 / 6371;
    for (const city of options.slice(locations.length)) {
        const d = geoDistance(city.point,point);
        if (d < distance) {
            distance = d;
            best = city;
        }
    }
    return best;
}

async function readPhoto(blob,recognize) {
    const url = URL.createObjectURL(blob);
    try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const tags = await parse(blob,{reviveValues:false}).catch(()=>null);
        const stamp = tags?.DateTimeOriginal || tags?.CreateDate;
        const parts = String(stamp).match(/^(\d{4})[:-](\d\d)[:-](\d\d)/);
        const point = [tags?.longitude,tags?.latitude];
        const valid = point.every(Number.isFinite) && Math.abs(point[0])<=180 && Math.abs(point[1])<=90;
        const prediction = await recognize(image);
        const landmark = !valid && prediction?.landmark;
        const city = (valid && nearest(point)) || (landmark &&
            byCountry.get(landmark.country)?.find(p=>p.name===landmark.city)) || null;
        const date = parts ? parts.slice(1).join("-") : "";
        return {blob,url,date:date && !Number.isNaN(Date.parse(date)) ? date : "",
            country:city?.country || "",city,categories:prediction?.categories || [],failed:false,
            landmark:city && landmark ? landmark.name : null, analyzed:!!prediction};
    } catch (error) {
        URL.revokeObjectURL(url);
        throw error;
    }
}

function missing(item) {
    if (!item.date) return "Date needed";
    if (!byCountry.get(item.country)?.includes(item.city)) return "City needed";
    if (!item.categories.length) return "Tags needed";
    return "";
}

export default function AddPhoto({close,save,online,admin}) {
    const modal = useRef(null);
    const urls = useRef(new Set());
    const analyzer = useRef(null);
    const [automatic,setAutomatic] = useState(recognitionEnabled);
    const [items,setItems] = useState([]);
    const [index,setIndex] = useState(0);
    const [progress,setProgress] = useState(null);
    const [message,setMessage] = useState("");
    const busy = !!progress;
    const current = items[index];
    const {city,country,date,categories} = current || {};
    const choices = country && !city ? byCountry.get(country) : allCities;
    const ready = items.filter(item=>!missing(item)).length;
    useEffect(()=>{
        const dialog = modal.current;
        const previews = urls.current;
        dialog.showModal();
        return ()=>{
            analyzer.current?.stop();
            dialog.close();
            previews.forEach(url=>URL.revokeObjectURL(url));
            previews.clear();
        };
    },[]);
    function release(item) {
        urls.current.delete(item.url);
        URL.revokeObjectURL(item.url);
    }
    function patch(changes,all=false) {
        setItems(list=>list.map((item,i)=>all || i===index ?
            {...item,...changes,landmark:"city" in changes ? null : item.landmark} : item));
        setMessage(all ? "Applied to all selected photos." : "");
    }
    function remove() {
        release(current);
        setItems(items.filter(item=>item!==current));
        setIndex(Math.max(0,Math.min(index,items.length-2)));
        setMessage("");
    }
    async function choose(event) {
        const files = Array.from(event.target.files);
        event.target.value = "";
        const added = [],skipped = [];
        const analysis = {unavailable:false};
        if (automatic && files.length) {
            try { analyzer.current = createAnalyzer(); }
            catch { analysis.unavailable = true; }
        }
        setMessage("");
        for (const [i,blob] of files.entries()) {
            if ([...items,...added].some(p=>p.blob.name===blob.name && p.blob.size===blob.size && p.blob.lastModified===blob.lastModified)) {
                skipped.push(blob.name);
                continue;
            }
            setProgress({label:"Reading",number:i+1,total:files.length});
            try {
                const item = await readPhoto(blob,async image=>{
                    if (!analyzer.current) return null;
                    setProgress({label:"Analyzing",number:i+1,total:files.length});
                    try { return await analyzer.current.analyze(image); }
                    catch {
                        analysis.unavailable = !!analyzer.current;
                        analyzer.current?.stop();
                        analyzer.current = null;
                        return null;
                    }
                });
                if (!modal.current) { release(item); return; }
                urls.current.add(item.url);
                added.push(item);
            } catch { skipped.push(blob.name); }
        }
        if (added.length) {
            setIndex(items.length);
            setItems([...items,...added]);
        }
        analyzer.current?.stop();
        analyzer.current = null;
        setMessage([analysis.unavailable && "Automatic suggestions unavailable. Choose tags and location manually.",
            skipped.length>0 && "Skipped duplicate or unreadable files: "+skipped.join(", ")].filter(Boolean).join(" "));
        setProgress(null);
    }
    async function upload(batch) {
        const incomplete = batch.find(missing);
        if (incomplete) {
            setIndex(items.indexOf(incomplete));
            setMessage("Complete the missing details before uploading.");
            return;
        }
        setMessage("");
        const done = new Set();
        for (const [i,item] of batch.entries()) {
            setProgress({label:online?"Uploading":"Saving",number:i+1,total:batch.length});
            try {
                await save({blob:item.blob,date:item.date,category:item.categories.join(", "),
                    name:cityLabel(item.city),country:item.country,point:item.city.point});
                done.add(item);
            } catch {
                // Keep failed files and their metadata available for retry.
            }
        }
        const remaining = items.filter(p=>!done.has(p));
        const failed = batch.length-done.size;
        if (!remaining.length) { close(); return; }
        done.forEach(release);
        setItems(remaining.map(p=>batch.includes(p)?{...p,failed:true}:p));
        setIndex(0);
        setProgress(null);
        setMessage(failed ? `${done.size} saved, ${failed} failed. Check your connection or storage limit and retry.` : "Photo saved.");
    }
    return <dialog ref={modal} className={"photo-editor batch-editor"+(items.length>1?" multiple":"")} aria-label="Add photos"
        onCancel={e=>{e.preventDefault();if(!busy) close();}}>
        <div className="album-bar">Add photos<button disabled={busy} onClick={close} aria-label="Close">×</button></div>
        <small>{online ? `Publishing as ${admin ? "Admin" : "Guest"}. Photos, dates, places and tags are public. Original GPS metadata is removed.` : "Saved only in this browser. Clearing site data removes your photos."}</small>
        {recognitionEnabled && <div className="auto-suggest">
            <label><input type="checkbox" checked={automatic} disabled={busy}
                onChange={event=>setAutomatic(event.target.checked)}/> Suggest tags and landmarks</label>
            <small>When you select photos, TravelVision AI receives small previews in the cloud without GPS or EXIF. Existing GPS takes priority.</small>
        </div>}
        <label className="file-select">
            {items.length ? "＋ Add more photos" : "Choose one or more photos"}
            <input aria-label="Choose photos" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={choose}/>
        </label>
        {progress && <div role="status">{progress.label} {progress.number} of {progress.total}
            <progress max={progress.total} value={progress.number-1}/>
            {progress.label==="Analyzing" && progress.number===1 && <small>The first analysis may take a minute while the service starts.</small>}
            {progress.label==="Analyzing" && <button type="button" className="save-photo" onClick={()=>{
                analyzer.current?.stop();
                analyzer.current = null;
                setAutomatic(false);
            }}>Skip analysis</button>}
        </div>}
        {message && <div role="status">{message}</div>}
        {!busy && current && <div className="batch-layout">
            {items.length>1 && <section aria-label="Selected photos">
                <small>{ready} of {items.length} ready</small>
                <div className="batch-list">
                    {items.map((item,i)=><button key={item.url} aria-pressed={index===i}
                        onClick={()=>setIndex(i)}>
                        <img src={item.url} alt="" loading="lazy"/>
                        <span>{item.blob.name}<small>{item.failed?"Retry":missing(item) || "Ready"}</small></span>
                    </button>)}
                </div>
            </section>}
            <form onSubmit={e=>{e.preventDefault();upload(items);}}>
                <div className="batch-filename"><b>{current.blob.name}</b><button type="button" onClick={remove}>Remove</button></div>
                <img src={current.url} alt="Preview"/>
                {current.analyzed && <small>{current.landmark ? "Possible landmark: "+current.landmark+". " : ""}
                    Check the suggested tags and location before publishing.</small>}
                <label>Date taken<input required type="date" value={date} onChange={e=>patch({date:e.target.value})}/></label>
                <Autocomplete key={"city"+current.url} disablePortal size="small" options={choices} value={city}
                    getOptionLabel={cityLabel} filterOptions={filterCities}
                    getOptionKey={p=>[p.country,p.name,...p.point].join("|")}
                    renderOption={({key,...props},p)=>
                        <li key={key} {...props}>{cityLabel(p)}, {p.country}</li>}
                    onChange={(_,place)=>patch({city:place,country:place?.country || ""})}
                    renderInput={params=><TextField {...params} required label="City" placeholder="Search cities"/>}/>
                <Autocomplete key={"country"+current.url} disablePortal size="small" options={countries} value={country || null}
                    onChange={(_,name)=>patch({country:name || "",city:city?.country===name?city:null})}
                    renderInput={params=><TextField {...params} required label="Country / Region" placeholder="Search countries"/>}/>
                <TagPicker key={current.url} selected={categories} onChange={e=>patch({categories:new FormData(e.target.form).getAll("category")})}/>
                {items.length>1 && <div className="batch-copy">
                    <small>Apply to all photos</small>
                    <button type="button" disabled={!date} onClick={()=>patch({date},true)}>Date</button>
                    <button type="button" disabled={!city} onClick={()=>patch({city,country},true)}>Location</button>
                    <button type="button" disabled={!categories.length} onClick={()=>patch({categories},true)}>Tags</button>
                </div>}
                {current.failed && items.length>1 && <button type="button" className="save-photo" onClick={()=>upload([current])}>Retry this photo</button>}
                <button className="save-photo">{online?"Publish":"Save"} {items.length===1?"photo":items.length+" photos"}</button>
            </form>
        </div>}
    </dialog>;
}
