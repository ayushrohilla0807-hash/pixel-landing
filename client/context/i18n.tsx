import { createContext, ReactNode, useContext, useMemo, useState } from "react";

type Lang = "en" | "es";

type Dict = Record<string, string>;

const translations: Record<Lang, Dict> = {
  en: {
    appName: "Track My Bed – Emergency Response",
    tagline: "Fast, reliable emergency response for Pune.",
    nearestAmbulances: "Nearest Ambulances",
    nearbyDoctors: "Nearby Doctors & Hospitals",
    useMyLocation: "Use my location",
    availability: "Availability",
    call: "Call",
    requestAmbulance: "Request Ambulance",
    name: "Name",
    phone: "Phone",
    notes: "Notes",
    submitRequest: "Submit Request",
    eta: "ETA",
    distance: "Distance",
    login: "Login",
    logout: "Logout",
    provider: "Provider",
    user: "User",
    chooseRole: "Choose your role",
    email: "Email",
    password: "Password",
    continue: "Continue",
    dashboard: "Dashboard",
    fleet: "Fleet",
    doctors: "Doctors",
    onDuty: "On Duty",
    offDuty: "Off Duty",
    adjust: "Adjust",
    directions: "Directions",
  },
  es: {
    appName: "Track My Bed – Respuesta de Emergencia",
    tagline: "Respuesta de emergencia rápida y fiable para Pune.",
    nearestAmbulances: "Ambulancias Cercanas",
    nearbyDoctors: "Doctores y Hospitales Cercanos",
    useMyLocation: "Usar mi ubicación",
    availability: "Disponibilidad",
    call: "Llamar",
    requestAmbulance: "Solicitar Ambulancia",
    name: "Nombre",
    phone: "Teléfono",
    notes: "Notas",
    submitRequest: "Enviar Solicitud",
    eta: "ETA",
    distance: "Distancia",
    login: "Ingresar",
    logout: "Salir",
    provider: "Proveedor",
    user: "Usuario",
    chooseRole: "Elige tu rol",
    email: "Correo",
    password: "Contraseña",
    continue: "Continuar",
    dashboard: "Panel",
    fleet: "Flota",
    doctors: "Doctores",
    onDuty: "En turno",
    offDuty: "Fuera de turno",
    adjust: "Ajustar",
    directions: "Cómo llegar",
  },
};

const I18nContext = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: keyof typeof translations["en"]) => string } | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const t = useMemo(() => (key: keyof typeof translations["en"]) => translations[lang][key] ?? key, [lang]);
  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
