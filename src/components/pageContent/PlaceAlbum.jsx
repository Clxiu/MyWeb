import React, {useEffect, useRef, useState} from "react";
import {Tag, TagPicker, tags, tagsFor} from "./PhotoTags";
import "./PlaceAlbum.css";

const keyFor = photo => photo.id || photo.src;

function Modal({close,children,...props}) {
    const ref = useRef(null);
    useEffect(()=>{
        const dialog = ref.current;
        dialog.showModal();
        return ()=>dialog.close();
    },[]);
    return <dialog ref={ref} onCancel={event=>{event.preventDefault();close();}} {...props}>
        {children}
    </dialog>;
}

function Picture({photo,alt,thumb=false}) {
    const [url,setUrl] = useState("");
    useEffect(()=>{
        if (!photo.blob) return;
        const src = URL.createObjectURL(photo.blob);
        setUrl(src);
        return ()=>URL.revokeObjectURL(src);
    },[photo.blob]);
    return <img src={photo.src || url || undefined} alt={alt} loading={thumb?"lazy":"eager"}/>;
}

function PhotoRow({name,photos,view}) {
    const strip = useRef(null);
    const [overflow,setOverflow] = useState(false);
    useEffect(()=>{
        const row = strip.current;
        const measure = ()=>setOverflow(row.scrollWidth>row.clientWidth+1);
        const observer = new ResizeObserver(measure);
        observer.observe(row);
        measure();
        return ()=>observer.disconnect();
    },[photos.length]);
    function scroll(direction) {
        strip.current.scrollBy({left:direction*strip.current.clientWidth*0.9,
            behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    }
    return <section className="photo-row" aria-label={name}>
        <div className="row-title">
            <Tag name={name}/><small>{photos.length}</small>
            {overflow && <div>
                <button aria-label={"Scroll "+name+" left"} onClick={()=>scroll(-1)}>‹</button>
                <button aria-label={"Scroll "+name+" right"} onClick={()=>scroll(1)}>›</button>
            </div>}
        </div>
        <div className="album-strip" ref={strip}>
            {photos.map((photo,i)=><button key={keyFor(photo)} onClick={()=>view(photo)}
                aria-label={`Enlarge ${name} ${i+1}`}>
                <Picture photo={photo} alt="" thumb/>
            </button>)}
        </div>
    </section>;
}

function Viewer({photos,initial,admin,changeTags,moderate,close,place}) {
    const [index,setIndex] = useState(initial);
    const [editing,setEditing] = useState(false);
    const [busy,setBusy] = useState(false);
    const [error,setError] = useState("");
    const photo = photos[index];
    const canEdit = admin && !!photo?.id;
    if (!photo) return null;
    function step(delta) {
        setError("");
        setIndex(i=>(i+delta+photos.length)%photos.length);
    }
    async function save(event) {
        event.preventDefault();
        const selected = new FormData(event.currentTarget).getAll("category");
        if (!selected.length) return setError("Select at least one tag.");
        setBusy(true);
        try {
            await changeTags(photo,selected.join(", "));
            setEditing(false);
            setError("");
        } catch {
            setError("Tags could not be saved. Refresh and check your admin access.");
        } finally { setBusy(false); }
    }
    async function erase() {
        if (!window.confirm("Delete this public photo for everyone?")) return;
        setBusy(true);
        try {
            await moderate(photo);
            close();
        } catch {
            setError("Could not confirm deletion. Refresh and check the album.");
            setBusy(false);
        }
    }
    return <Modal className="album-viewer" aria-label="Enlarged photo" close={()=>{if(!busy) close();}}
        onKeyDown={e=>{
            if (!editing && !busy && ["ArrowLeft","ArrowRight"].includes(e.key)) {
                e.preventDefault();
                step(e.key==="ArrowLeft"?-1:1);
            }
        }}>
        <div className="album-bar">
            <button disabled={busy} onClick={close}>‹ Album</button>
            <span>{index+1} / {photos.length}</span>
            <button aria-label="Close photo" disabled={busy} onClick={close}>×</button>
        </div>
        <div className={editing?"enlarged compact":"enlarged"}>
            <Picture key={keyFor(photo)} photo={photo} alt={place+", "+(photo.date || index+1)}/>
            {!editing && photos.length>1 && <>
                <button aria-label="Previous photo" disabled={busy} onClick={()=>step(-1)}>‹</button>
                <button aria-label="Next photo" disabled={busy} onClick={()=>step(1)}>›</button>
            </>}
        </div>
        <div className="photo-meta">
            <strong>{place}</strong> {photo.date}
            {photo.id && <span className={photo.admin?"role-tag admin":"role-tag"}>
                {photo.blob?"Local":photo.admin?"Admin":"Guest"}
            </span>}
        </div>
        {editing && canEdit ? <form onSubmit={save}>
            <TagPicker selected={tagsFor(photo)} onChange={()=>setError("")}/>
            <div className="photo-actions">
                <button disabled={busy} type="button" onClick={()=>{setEditing(false);setError("");}}>Cancel</button>
                <button className="save-photo" disabled={busy}>{busy?"Saving…":"Save tags"}</button>
            </div>
        </form> : <div className="photo-actions">
            {tagsFor(photo).map(name=><Tag key={name} name={name}/>)}
            {canEdit && <button disabled={busy} onClick={()=>setEditing(true)}>Edit tags</button>}
            {admin && photo.path && <button disabled={busy} onClick={erase}>Delete photo</button>}
        </div>}
        {error && <div role="alert">{error}</div>}
    </Modal>;
}

export default function PlaceAlbum({album,admin,changeTags,moderate,close}) {
    const [selection,setSelection] = useState(null);
    const {name,country,photos} = album;
    return <>
        <Modal className="place-album" aria-label={name+" album"} close={close}>
            <div className="album-bar">
                <div><small>{country} · {photos.length} {photos.length===1?"photo":"photos"}</small>
                    <h2>{name}</h2></div>
                <button aria-label="Close album" onClick={close}>×</button>
            </div>
            {!photos.length && <p>No photos yet.</p>}
            {tags.map(tag=>{
                const row = photos.filter(p=>tagsFor(p).includes(tag));
                return row.length ? <PhotoRow key={tag} name={tag} photos={row}
                    view={photo=>setSelection({ids:row.map(keyFor),index:row.indexOf(photo)})}/> : null;
            })}
        </Modal>
        {selection && <Viewer place={name} photos={selection.ids.map(id=>photos.find(p=>keyFor(p)===id))}
            initial={selection.index} close={()=>setSelection(null)} {...{admin,changeTags,moderate}}/>}
    </>;
}
