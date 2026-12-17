import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { isValidTimeZone, readTimeZoneCookie, serializeTimeZoneCookie } from "@/lib/timezone-cookie";

interface TimeZoneContextValue {
  timeZone: string;
  ready: boolean;
  saved: boolean;
  dialogOpen: boolean;
  openTimeZoneDialog: () => void;
  closeTimeZoneDialog: () => void;
  saveTimeZone: (timeZone: string) => void;
}

const TimeZoneContext = createContext<TimeZoneContextValue | null>(null);

function detectTimeZone() {
  const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return detected && isValidTimeZone(detected) ? detected : "UTC";
}

export function TimeZoneProvider({ children }: { children: ReactNode }) {
  const [timeZone, setTimeZone] = useState("UTC");
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => {
    const stored = readTimeZoneCookie(document.cookie);
    setTimeZone(stored ?? detectTimeZone());
    setSaved(stored !== null);
    setDialogOpen(stored === null);
    setReady(true);
  }, []);

  const saveTimeZone = useCallback((nextTimeZone: string) => {
    if (!isValidTimeZone(nextTimeZone)) return;
    document.cookie = serializeTimeZoneCookie(nextTimeZone, window.location.protocol === "https:");
    setTimeZone(nextTimeZone);
    setSaved(true);
    setDialogOpen(false);
  }, []);

  const value = useMemo<TimeZoneContextValue>(
    () => ({
      timeZone,
      ready,
      saved,
      dialogOpen,
      openTimeZoneDialog: () => setDialogOpen(true),
      closeTimeZoneDialog: () => setDialogOpen(false),
      saveTimeZone,
    }),
    [timeZone, ready, saved, dialogOpen, saveTimeZone],
  );

  return <TimeZoneContext.Provider value={value}>{children}</TimeZoneContext.Provider>;
}

export function useTimeZone() {
  const value = useContext(TimeZoneContext);
  if (!value) throw new Error("useTimeZone must be used inside TimeZoneProvider");
  return value;
}

export function getTimeZoneOptions() {
  if (typeof Intl.supportedValuesOf === "function") return Intl.supportedValuesOf("timeZone");
  return [
    "UTC",
    "Europe/Madrid",
    "Europe/London",
    "America/New_York",
    "America/Los_Angeles",
    "America/Mexico_City",
    "America/Argentina/Buenos_Aires",
    "Australia/Sydney",
    "Pacific/Kiritimati",
  ];
}
