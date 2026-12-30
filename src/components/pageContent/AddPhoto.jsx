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

export default function AddPhoto({close,save,online,admin}) {
    const modal = useRef(null);
    const [file,setFile] = useState(null);
    const [date,setDate] = useState("");
    const [country,setCountry] = useState("");
    const [city,setCity] = useState(null);
    const [busy,setBusy] = useState(false);
    const [error,setError] = useState("");
    useEffect(()=>{
        const dialog = modal.current;
        dialog.showModal();
        return ()=>dialog.close();
    },[]);
    useEffect(()=>()=>{if(file) URL.revokeObjectURL(file.url);},[file]);

    async function choose(e) {
        const blob = e.target.files[0];
        if (!blob) return;
        setBusy(true);
        setFile(null);
        setError("");
        const image = new Image();
        image.src = URL.createObjectURL(blob);
        try {
            await image.decode();
            const tags = await parse(blob,{reviveValues:false}).catch(()=>null);
            const stamp = tags?.DateTimeOriginal || tags?.CreateDate;
            const parts = String(stamp).match(/^(\d{4})[:-](\d\d)[:-](\d\d)/);
            const point = [tags?.longitude,tags?.latitude];
            const valid = point.every(Number.isFinite) && Math.abs(point[0])<=180 && Math.abs(point[1])<=90;
            const city = valid && nearest(point);
            setCountry(city?.country || "");
            setCity(city || null);
            setDate(parts ? parts.slice(1).join("-") : "");
            setFile({blob,url:image.src});
        } catch {
            URL.revokeObjectURL(image.src);
            setError("Could not open this image. Try a JPEG, PNG or WebP file.");
        } finally {
            setBusy(false);
        }
    }
    const choices = country && !city ? byCountry.get(country) : allCities;
    async function submit(event) {
        event.preventDefault();
        const categories = new FormData(event.currentTarget).getAll("category");
        if (!byCountry.get(country)?.includes(city)) return setError("Select a city and country from the lists.");
        if (!categories.length) return setError("Select at least one category.");
        setBusy(true);
        try {
            await save({blob:file.blob,date,category:categories.join(", "),name:city.display || city.name,
                country:city.country,point:city.point});
            close();
        } catch {
            setError(online ? "Upload failed. Check your connection and try again." : "Could not save this photo. Check your browser storage and try again.");
            setBusy(false);
        }
    }
    return <dialog ref={modal} className="photo-editor" aria-label="Add photo"
        onCancel={e=>{e.preventDefault();if(!busy) close();}}>
        <div className="album-bar">Add photo<button disabled={busy} onClick={close} aria-label="Close">×</button></div>
        <form onSubmit={submit}>
            <small>{online ? `Publishing as ${admin ? "Admin" : "Guest"}. Everyone can see the photo, date, place and categories. Original GPS metadata is removed.` : "Saved only in this browser. Clearing site data removes your photos."}</small>
            <input aria-label="Choose photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={choose}/>
            {file && <>
                <img src={file.url} alt="Preview"/>
                <label>Date taken<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
                <Autocomplete disablePortal size="small" options={choices} value={city}
                    getOptionLabel={cityLabel} filterOptions={filterCities}
                    getOptionKey={p=>[p.country,p.name,...p.point].join("|")}
                    renderOption={({key,...props},p)=>
                        <li key={key} {...props}>{cityLabel(p)}, {p.country}</li>}
                    onChange={(_,place)=>{
                        setCity(place);
                        setCountry(place?.country || "");
                        setError("");
                    }}
                    renderInput={params=><TextField {...params} required label="City" placeholder="Search cities"/>}/>
                <Autocomplete disablePortal size="small" options={countries} value={country || null}
                    onChange={(_,name)=>{
                        setCountry(name || "");
                        if (city?.country!==name) setCity(null);
                        setError("");
                    }}
                    renderInput={params=><TextField {...params} required label="Country / Region" placeholder="Search countries"/>}/>
                <fieldset onChange={()=>setError("")}><legend>Categories · Select one or more</legend>
                    {["Architecture","Animals","Food","Activities"].map(item=>
                        <label key={item}><input type="checkbox" name="category" value={item}/> {item}</label>)}
                </fieldset>
            </>}
            {error && <div role="alert">{error}</div>}
            <button className="save-photo" disabled={!file || busy}>{busy ? "Please wait…" : online ? "Publish photo" : "Save photo"}</button>
        </form>
    </dialog>;
}
