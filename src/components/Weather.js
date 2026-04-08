import { useContext, useEffect, useState } from 'react';
import Photon from './Photon';
import { LanguageContext } from '../contexts/LanguageContext';
import { photonService } from '../services/photonService';
import Toast from './Toast';
// import mui
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CloudIcon from '@mui/icons-material/Cloud';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
// import translations
import { translations } from '../translations/translations';
// import weatherService
import { WeatherService } from '../services/weatherService';

export default function Weather() {
    const { language, setLanguage } = useContext(LanguageContext);
    const t = translations[language];

    const [data, setData] = useState(null);
    const [input, setInput] = useState("");
    const [photon, setPhoton] = useState(null);
    const [area, setArea] = useState(null);
    const [name, setName] = useState("")


    useEffect(() => {
        const areaLocalStorage = localStorage.getItem("area");
        if (areaLocalStorage) {
            const city = JSON.parse(areaLocalStorage)
            setArea([city.lon, city.lat]);
            setName(city.name)
        } else {
            requestUserLocation()
        }
    }, []);

    useEffect(() => {
        if (!area) return;

        async function fetchWeather() {
            try {
                const result = await WeatherService(area, language);
                setData(result);
            } catch (err) {
                console.error(err);
                setData({ ok: false, error: "NETWORK ERROR" });
            }
        }

        fetchWeather();
    }, [area, language]);

    function cleanCityName(name) {
        if (!name) return "";
        return name.split("Province")[0].split(",")[0].trim();
    }

    function cleanCityTemp(temp) {
        if (temp === undefined || temp === null) return "-";
        return Math.round(temp);
    }

    function date(dt) {
        if (!dt) return "-";
        const dateObj = new Date(dt * 1000);
        return dateObj.toLocaleDateString(language, { year: "numeric", month: "long", day: "numeric" });
    }

    function handleClickLanguage() {
        const newLang = language === "ar" ? "en" : "ar";
        setLanguage(newLang);
        localStorage.setItem("lang", newLang);
        console.log()
    }

    function onChangeInput(e) {
        setInput(e.target.value);
        if (e.target.value.length > 3) {
            photonService(e.target.value, setPhoton);
        } else {
            setPhoton(null);
        }
    }

    function handleClickSearch(city) {
        const [lon, lat] = city.geometry.coordinates;
        const cityName = city.properties.name;
        setArea([lon, lat]);
        setName(cityName);
        setInput("");
        setPhoton(null);
        const areaToSave = {
            lon: lon,
            lat: lat,
            name: cityName
        };

        localStorage.setItem("area", JSON.stringify(areaToSave));
    }

    const requestUserLocation = async () => {
        try {
            const response = await fetch('http://ip-api.com/json/');
            const data = await response.json();
            if (data.status === "success") {
                const cityName = data.regionName;
                setArea([data.lon, data.lat]);
                setName(cityName);
                const areaToSave = {
                    lon: data.lon,
                    lat: data.lat,
                    name: cityName
                };
                localStorage.setItem("area", JSON.stringify(areaToSave));
                console.log("تم تحديد المدينة الكبرى بنجاح:", cityName);
            }
        } catch (error) {
            console.error("فشل جلب الموقع عبر IP:", error);
        }
    };


    const weatherExists = data?.ok && data?.data?.weather && data.data.weather.length > 0;

    return (
        <Container maxWidth="sm">
            <TextField
                dir='ltr'
                sx={{
                    marginTop: "15px",
                    width: "100%",
                    "& .MuiOutlinedInput-root": {
                        "& fieldset": { borderColor: "white" },
                        "&:hover fieldset": { borderColor: "white" },
                        "&.Mui-focused fieldset": { borderColor: "white" }
                    },
                    "& .MuiInputBase-input": { color: "white" },
                    "& .MuiInputLabel-root": { color: "white" },
                    "& .MuiInputLabel-root.Mui-focused": { color: "white" },
                    "& .MuiInputBase-input::placeholder": { color: "white", opacity: 1 }
                }}
                onChange={onChangeInput}
                value={input}
                label="Search City"
                variant="outlined"
            />
            <Box sx={{ background: "rgb(28 52 91 / 36%)", marginBottom: "15px", width: "100%", borderRadius: "5px" }}>
                {Array.isArray(photon) && photon.length > 0
                    ? photon.map(e => <Photon key={e?.properties?.osm_id ?? crypto.randomUUID()} e={e} onClick={handleClickSearch} />)
                    : input.length > 3
                        ? <Typography sx={{ color: "white", padding: "10px" }}>{t.noMatchingResultsFound}</Typography>
                        : null
                }
            </Box>
            <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
                {data?.ok && data.data ? (
                    <Box sx={{ background: "rgb(28 52 91 / 36%)", color: "white", padding: "10px", borderRadius: "15px", boxShadow: "0px 11px 1px rgba(0,0,0,0.05)", width: "100%" }}>
                        <Box sx={{ display: "flex", alignItems: "end", justifyContent: "start" }}>
                            <Typography variant="h2" sx={{ marginRight: "20px" }}>
                                {cleanCityName(name)}
                            </Typography>
                            <Typography variant="h5" sx={{ marginRight: "20px" }}>
                                {date(data.data.dt)}
                            </Typography>
                        </Box>
                        <hr style={{ width: "100%" }} />
                        <Box sx={{ display: "flex", justifyContent: "space-around" }}>
                            <Box>
                                <Box sx={{ display: "flex", alignItems: "flex-end" }}>
                                    <Typography variant="h1">
                                        {cleanCityTemp(data.data.main.temp)}
                                    </Typography>
                                    {weatherExists ? (
                                        <img
                                            src={`https://openweathermap.org/img/wn/${data.data.weather[0].icon}@2x.png`}
                                            alt={data.data.weather[0].description}
                                            style={{ display: "flex", marginTop: "auto", width: "35%", height: "35%" }}
                                        />
                                    ) : (
                                        <Typography sx={{ color: "red", marginLeft: "10px" }}>
                                            {t.noMatchingResultsFound}
                                        </Typography>
                                    )}
                                </Box>

                                <Box>
                                    <Typography variant="h6" sx={{ display: "flex" }}>
                                        {weatherExists ? data.data.weather[0].description : "-"}
                                    </Typography>
                                    <Box sx={{ display: "flex" }}>
                                        <h5>{t.min}: {cleanCityTemp(data.data.main.temp_min)}</h5>
                                        <h5 style={{ margin: "22px 7px" }}>|</h5>
                                        <h5>{t.max}: {cleanCityTemp(data.data.main.temp_max)}</h5>
                                    </Box>
                                </Box>
                            </Box>
                            <Box>
                                <CloudIcon sx={{ fontSize: "200px", color: "white" }} />
                            </Box>
                        </Box>
                    </Box>
                ) : data?.ok === false ? (
                    <Typography sx={{ color: "red", marginTop: "20px" }}>{data.error}</Typography>
                ) : (
                    <Typography sx={{ color: "white", marginTop: "20px" }}>{t.loadingData}</Typography>
                )}

                <Box sx={{ width: "100%", display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
                    <Button onClick={handleClickLanguage} sx={{ color: "white" }} variant="text">{t.languageButton}</Button>
                </Box>
            </Box>
            <Toast open={data?.ok === false} message={data?.error} />
        </Container>
    );
}