import { createContext, useState } from "react";


export const LanguageContext = createContext();

export default function HendlrContext({ children }) {
    const [language, setLanguage] = useState(() => {
        const lang = localStorage.getItem("lang");
        return lang === null ? "ar" : lang
    });
    return (
        <LanguageContext.Provider value={{ language, setLanguage }}>
            <div dir={language === "ar" ? "rtl" : "ltr"}>
                {children}
            </div>
        </LanguageContext.Provider>
    )
}