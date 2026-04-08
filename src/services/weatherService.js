const weatherCache = new Map();

export async function WeatherService(area, language) {

    if (!area) {
        return {
            ok: false,
            error: "INVALID LOCATION"
        };
    }

    const [lon, lat] = area;

    const cacheKey = `${lat}-${lon}-${language}`;

    const cached = weatherCache.get(cacheKey);

    if (cached && Date.now() - cached.time < 600000) {
        return {
            ok: true,
            data: cached.data,
            cached: true
        };
    }

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 10000);

    try {

        const response = await fetch(
            `https://weather-api-v1.netlify.app/api/weather?lat=${lat}&lon=${lon}&lang=${language}`,
            { signal: controller.signal }
        );

        clearTimeout(timeout);

        if (!response.ok) {
            return {
                ok: false,
                error: `API ERROR ${response.status}`
            };
        }

        const data = await response.json();

        // ✅ حفظ في الكاش
        weatherCache.set(cacheKey, {
            data,
            time: Date.now()
        });

        return {
            ok: true,
            data
        };

    } catch (err) {

        if (err.name === "AbortError") {
            return {
                ok: false,
                error: "REQUEST TIMEOUT"
            };
        }

        return {
            ok: false,
            error: "NETWORK ERROR"
        };
    }
}