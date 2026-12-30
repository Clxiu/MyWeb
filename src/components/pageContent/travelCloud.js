import {createClient} from "@supabase/supabase-js";

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;
export const cloud = url && key ? createClient(url,key,{auth:{
    storageKey:"travel-auth", detectSessionInUrl:false
}}) : null;
const bucket = cloud?.storage.from("travel-photos");

// Render a fresh image so the original file and its embedded GPS stay local.
async function prepareImage(blob) {
    const image = await createImageBitmap(blob);
    const canvas = document.createElement("canvas");
    const scale = Math.min(1,2400/Math.max(image.width,image.height));
    canvas.width = Math.max(1,Math.round(image.width*scale));
    canvas.height = Math.max(1,Math.round(image.height*scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    image.close();
    const jpeg = await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",0.88));
    if (!jpeg || jpeg.size > 8388608) throw new Error("Image conversion failed");
    return jpeg;
}

function toPhoto(row) {
    return {...row,src:bucket.getPublicUrl(row.path).data.publicUrl};
}

export async function fetchPhotos() {
    const photos = [];
    for (;;) {
        const {data,error} = await cloud.from("travel_photos").select("*")
            .order("created",{ascending:false}).order("id").range(photos.length,photos.length+99);
        if (error) throw error;
        photos.push(...data.map(toPhoto));
        if (data.length<100) return photos;
    }
}

export async function isAdmin() {
    const {data,error} = await cloud.rpc("travel_admin");
    if (error) throw error;
    return data === true;
}

export async function removePhoto(photo) {
    const {error} = await bucket.remove([photo.path]);
    if (error) throw error;
    const result = await cloud.from("travel_photos").delete().eq("id",photo.id).select("id").single();
    if (result.error) throw result.error;
}

export async function publishPhoto({blob,name,country,date,category,point}) {
    const admin = await isAdmin();
    const id = crypto.randomUUID();
    const path = (admin ? "admin/" : "guest/") + id + ".jpg";
    const {error} = await bucket.upload(path,await prepareImage(blob),{contentType:"image/jpeg"});
    if (error) throw error;
    const row = {id,path,name,country,date,category,point};
    const result = await cloud.from("travel_photos").insert(row);
    if (result.error) {
        if (admin && result.status>=400 && result.status<500) await bucket.remove([path]);
        throw result.error;
    }
    return toPhoto({...row,admin});
}


export async function updateTags(photo,category) {
    const {error} = await cloud.from("travel_photos").update({category})
        .eq("id",photo.id).eq("category",photo.category).select("id").single();
    if (error) throw error;
}
