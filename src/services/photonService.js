export async function photonService(name, setPhoton) {
    try {
        const api = await fetch(`https://photon.komoot.io/api/?q=${name}&limit=50&osm_tag=place`);
        const data = await api.json();

        if (!Array.isArray(data.features)) {
            setPhoton([]);
            return;
        }

        // تصفية النتائج: نحتفظ فقط بالولايات أو المقاطعات
        const filtered = data.features.filter(f => {
            const val = f.properties.osm_value;
            return val === "state" || val === "province";
        });

        setPhoton(filtered);
    } catch (err) {
        console.error("Photon API error:", err);
        setPhoton([]);
    }
}