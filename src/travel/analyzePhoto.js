import {tags} from "../components/pageContent/PhotoTags";

const endpoint = (process.env.REACT_APP_TRAVELVISION_URL ||
    (process.env.NODE_ENV === "development" ? "http://127.0.0.1:7860" : "")).replace(/\/+$/, "");
export const recognitionEnabled = Boolean(endpoint);

export function createAnalyzer() {
    const controller = new AbortController();
    let ready = false;
    async function waitUntilReady() {
        // A sleeping service may answer the first request with a loading page.
        for (let attempt=0; attempt<18; attempt++) {
            if (controller.signal.aborted) throw new Error("Canceled");
            try {
                const response = await fetch(endpoint+"/health",{
                    signal:controller.signal, credentials:"omit", redirect:"error",
                    referrerPolicy:"no-referrer", cache:"no-store"
                });
                if (response.ok && (await response.json()).status==="ready") {
                    ready = true;
                    return;
                }
            } catch (error) {
                if (controller.signal.aborted) throw error;
            }
            await new Promise(resolve=>setTimeout(resolve,3500));
        }
        throw new Error("Recognition service not ready");
    }
    async function analyze(image) {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1,640/Math.max(image.naturalWidth,image.naturalHeight));
        canvas.width = Math.max(1,Math.round(image.naturalWidth*scale));
        canvas.height = Math.max(1,Math.round(image.naturalHeight*scale));
        canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
        // Re-encoding strips the file name, EXIF and GPS before the request.
        const preview = await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",0.9));
        if (!preview || !endpoint) throw new Error("No preview or API");
        const timer = setTimeout(()=>controller.abort(),ready?30000:100000);
        try {
            if (!ready && process.env.NODE_ENV==="production") await waitUntilReady();
            const response = await fetch(endpoint+"/v1/analyze",{
                method:"POST",body:preview,signal:controller.signal,credentials:"omit",
                redirect:"error",referrerPolicy:"no-referrer",cache:"no-store"
            });
            if (!response.ok) throw new Error("Recognition unavailable");
            const {categories,landmark} = await response.json();
            return {categories:tags.filter(tag=>categories.includes(tag)),
                landmark:typeof landmark?.name==="string" ? landmark : null};
        } finally {
            clearTimeout(timer);
        }
    }
    return {analyze,stop:()=>controller.abort()};
}
