// Resolusi URL aset dan pemuatan berkas biner.
export function vM(path) {
    return new URL(`../assets/${path}`, import.meta.url).href;
}

export async function yM(path) {
    const url = path.startsWith('rekaman/')
        ? new URL(`../${path}`, import.meta.url)
        : vM(path);
    const response = await fetch(url);
    if (!response.ok || /html/.test(response.headers.get('content-type') || '')) {
        throw new Error(`tidak ada: ${path}`);
    }
    return response.arrayBuffer();
}
