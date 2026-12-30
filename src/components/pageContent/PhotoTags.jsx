import React from "react";

const colors = {
    "Architecture": "#f6d1bc",
    "Beaches": "#ffe9ac",
    "Ocean": "#aee4f6",
    "Mountains": "#d6d1f6",
    "Lakes & Rivers": "#a7e8df",
    "Forests": "#bde4bd",
    "Flowers": "#ffcce5",
    "Animals": "#dfedad",
    "Food": "#ffbeb8",
    "Activities": "#bdceff",
    "City Life": "#e7c7f5",
    "People": "#f3c9ce",
    "Sunrise & Sunset": "#ffce91",
    "Night Sky": "#c6c2eb",
    "Art & Culture": "#edcee9",
    "Other": "#dae3ea"
};
export const tags = Object.keys(colors);
export const tagsFor = photo => [...new Set((photo.category || "Other").split(", "))];

export function Tag({name}) {
    return <span className="album-tag" style={{backgroundColor:colors[name] || colors.Other}}>{name}</span>;
}

export function TagPicker({selected=[],onChange}) {
    return <fieldset className="tag-picker" onChange={onChange}>
        <legend>Tags · Select one or more</legend>
        {tags.map(name=><label key={name} style={{backgroundColor:colors[name]}}>
            <input type="checkbox" name="category" value={name} defaultChecked={selected.includes(name)}/>
            {name}
        </label>)}
    </fieldset>;
}
