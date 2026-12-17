import { useLanguage, LanguageSelect } from "@/components/language-provider";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowRight, Clock3, LocateFixed, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "@tanstack/react-router";

import { getTimeZoneOptions, useTimeZone } from "@/components/timezone-provider";

const options = getTimeZoneOptions();

export function TimeZoneDialog() {
  const { t, locale, cityName, countryName } = useLanguage();
  const {
    timeZone,
    saved,
    dialogOpen,
    closeTimeZoneDialog,
    saveTimeZone,
  } = useTimeZone();
  const [draft, setDraft] = useState(timeZone);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  useEffect(() => {
    if (dialogOpen) setDraft(timeZone);
  }, [dialogOpen, timeZone]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    saveTimeZone(draft);
    if (!saved && isHome) void navigate({ to: "/mapa" });
  };

  return (
    <Dialog.Root
      open={dialogOpen}
      onOpenChange={(open) => {
        if (!open && (saved || isHome)) closeTimeZoneDialog();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-md data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-[101] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-card p-6 shadow-2xl outline-none sm:p-8">
          {(saved || isHome) && (
            <button
              type="button"
              aria-label={t("Cerrar")}
              onClick={closeTimeZoneDialog}
              className="absolute right-5 top-5 rounded-full p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
          <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Clock3 className="size-6" />
          </div>
          <Dialog.Title className="pr-8 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t("¿Desde dónde verás el Año Nuevo?")}
          </Dialog.Title>
          <Dialog.Description className="mt-3 leading-relaxed text-muted-foreground">
            {t("Usaremos tu zona como punto de partida y para organizar el recorrido. Cada ciudad seguirá celebrando según su propia hora local.")}
          </Dialog.Description>
          <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground"><span>{t("Idioma")}</span><LanguageSelect /></div>
          <form onSubmit={submit} className="mt-7">
            <label htmlFor="timezone" className="mb-2 block text-sm font-semibold text-foreground">
              {t("Tu zona horaria")}
            </label>
            <select
              id="timezone"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground outline-none transition focus:border-accent focus:ring-2 focus:ring-ring/30"
            >
              {options.map((option) => (
                <option key={option} value={option}>
                  {option.replaceAll("_", " ")}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setDraft(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC")}
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
            >
              <LocateFixed className="size-4" />
              {t("Detectar mi zona automáticamente")}
            </button>
            <button
              type="submit"
              className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              {!saved && isHome ? t("Guardar y abrir el mapa") : t("Guardar zona horaria")}
              <ArrowRight className="size-4" />
            </button>
            {!saved && isHome && (
              <button
                type="button"
                onClick={closeTimeZoneDialog}
                className="mt-3 w-full rounded-full py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                {t("Primero quiero leer la introducción")}
              </button>
            )}
          </form>
          <p className="mt-5 text-center text-xs leading-relaxed text-muted-foreground">
            {t("Se guarda en una cookie durante un año. No necesitas crear una cuenta.")}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
