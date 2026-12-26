/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMap,
  useMapsLibrary,
  useAdvancedMarkerRef,
} from "@vis.gl/react-google-maps";
import { X, ExternalLink, Navigation, MapPin, Phone, Loader2, AlertCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import { getCityLabel } from "../data/translations";
import type { MapTarget } from "../types";
import { Avatar } from "./Avatar";

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? "";

// Default map center over Pakistan before zooming onto the selected person's area
const PAKISTAN_CENTER = { lat: 30.3753, lng: 69.3451 };

interface ResolvedLocation {
  lat: number;
  lng: number;
  formattedAddress: string;
  displayName: string;
  placeId?: string;
  viewport?: google.maps.LatLngBoundsLiteral;
}

function buildSearchUrl(target: MapTarget, resolved: ResolvedLocation | null): string {
  const query = encodeURIComponent(
    resolved
      ? `${resolved.lat},${resolved.lng}`
      : `${target.area}, ${target.city}, Pakistan`
  );
  if (resolved?.placeId) {
    return `https://www.google.com/maps/search/?api=1&query=${query}&query_place_id=${encodeURIComponent(
      resolved.placeId
    )}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${target.area}, ${target.city}, Pakistan`
  )}`;
}

function buildDirectionsUrl(target: MapTarget, resolved: ResolvedLocation | null): string {
  const dest = encodeURIComponent(
    resolved
      ? `${resolved.lat},${resolved.lng}`
      : `${target.area}, ${target.city}, Pakistan`
  );
  return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
}

interface MapCanvasProps {
  target: MapTarget;
  lang: "en" | "ur";
  onResolvedChange: (loc: ResolvedLocation | null) => void;
}

function MapCanvas({ target, lang, onResolvedChange }: MapCanvasProps) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [resolved, setResolved] = useState<ResolvedLocation | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);

  const onResolvedRef = useRef(onResolvedChange);
  onResolvedRef.current = onResolvedChange;

  const cacheRef = useRef<Record<string, ResolvedLocation>>({});
  const inFlightRef = useRef<{ key: string; promise: Promise<ResolvedLocation | null> } | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const queryKey = `${target.area}, ${target.city}, Pakistan`;

  useEffect(() => {
    if (!map || !placesLib) return;

    const cached = cacheRef.current[queryKey];
    if (cached) {
      setResolved(cached);
      setErrorMsg(null);
      setLoading(false);
      setInfoOpen(true);
      onResolvedRef.current(cached);
      if (cached.viewport) {
        map.fitBounds(cached.viewport, 60);
      } else {
        map.setCenter({ lat: cached.lat, lng: cached.lng });
        map.setZoom(15);
      }
      return;
    }

    if (lastFetchedKeyRef.current === queryKey && !inFlightRef.current) {
      return;
    }

    let cancelled = false;
    setLoading(true);
    setErrorMsg(null);

    const requestPromise =
      inFlightRef.current?.key === queryKey
        ? inFlightRef.current.promise
        : (() => {
            const p = placesLib.Place.searchByText({
              textQuery: queryKey,
              fields: ["id", "displayName", "formattedAddress", "location", "viewport"],
              maxResultCount: 1,
              region: "pk",
              language: lang === "ur" ? "ur" : "en",
            }).then(({ places }) => {
              const first = places?.[0];
              if (!first?.location) return null;
              const loc: ResolvedLocation = {
                lat: first.location.lat(),
                lng: first.location.lng(),
                formattedAddress: first.formattedAddress ?? queryKey,
                displayName: first.displayName ?? `${target.area}, ${target.city}`,
                placeId: first.id,
                viewport: first.viewport ? first.viewport.toJSON() : undefined,
              };
              cacheRef.current[queryKey] = loc;
              return loc;
            });
            inFlightRef.current = { key: queryKey, promise: p };
            return p;
          })();

    requestPromise
      .then((loc) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = queryKey;
        if (inFlightRef.current?.key === queryKey) {
          inFlightRef.current = null;
        }
        if (!loc) {
          setResolved(null);
          onResolvedRef.current(null);
          setErrorMsg(
            lang === "ur"
              ? "اس علاقے کا درست مقام نہیں ملا۔ براہ کرم نیچے دیے گئے گوگل میپس لنک سے دیکھیں۔"
              : "Exact pin could not be resolved. You can still open this location directly in Google Maps below."
          );
          setLoading(false);
          return;
        }
        setResolved(loc);
        setInfoOpen(true);
        onResolvedRef.current(loc);
        if (loc.viewport) {
          map.fitBounds(loc.viewport, 60);
        } else {
          map.setCenter({ lat: loc.lat, lng: loc.lng });
          map.setZoom(15);
        }
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = queryKey;
        if (inFlightRef.current?.key === queryKey) {
          inFlightRef.current = null;
        }
        const msg = String(err);
        if (
          msg.includes("429") ||
          msg.includes("RESOURCE_EXHAUSTED") ||
          msg.includes("OVER_QUERY_LIMIT") ||
          msg.includes("Quota")
        ) {
          window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
        }
        setResolved(null);
        onResolvedRef.current(null);
        setErrorMsg(
          lang === "ur"
            ? "نقشے کی سروس عارضی طور پر دستیاب نہیں۔ گوگل میپس میں کھولنے کے لیے نیچے کلک کریں۔"
            : "Unable to look up this pin right now. Use the button below to open the area in Google Maps."
        );
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [map, placesLib, queryKey, lang, target.area, target.city]);

  const pinBg = target.role === "worker" ? "#1D4ED8" : target.role === "customer" ? "#0F2B5B" : "#047857";
  const pinBorder = target.role === "worker" ? "#1E3A8A" : target.role === "customer" ? "#0A1D3B" : "#065F46";

  const roleText =
    lang === "ur"
      ? target.role === "worker"
        ? "کاریگر کا مقام"
        : target.role === "customer"
        ? "صارف کا مقام"
        : "کام کا مقام"
      : target.role === "worker"
      ? "Worker location"
      : target.role === "customer"
      ? "Customer location"
      : "Job location";

  return (
    <div className="relative h-[400px] sm:h-[460px] w-full bg-slate-100">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
        defaultCenter={PAKISTAN_CENTER}
        defaultZoom={5}
        gestureHandling="greedy"
        fullscreenControl={false}
        streetViewControl={false}
        className="w-full h-full"
      >
        {resolved && (
          <AdvancedMarker
            ref={markerRef}
            position={{ lat: resolved.lat, lng: resolved.lng }}
            title={target.name}
            onClick={() => setInfoOpen(true)}
          >
            <Pin background={pinBg} borderColor={pinBorder} glyphColor="#FFFFFF" scale={1.15} />
          </AdvancedMarker>
        )}

        {resolved && marker && infoOpen && (
          <InfoWindow
            anchor={marker}
            maxWidth={260}
            onCloseClick={() => setInfoOpen(false)}
          >
            <div className="text-slate-900 p-1 text-start" dir={lang === "ur" ? "rtl" : "ltr"}>
              <div className="font-bold text-sm text-[#0F2B5B]">
                {lang === "ur" && target.nameUr ? target.nameUr : target.name}
              </div>
              <div className="text-xs text-[#1D4ED8] font-medium mt-0.5">
                {target.subtitle || roleText}
              </div>
              <div className="text-xs text-slate-600 mt-1.5 leading-snug">
                {resolved.formattedAddress}
              </div>
              <a
                href={buildDirectionsUrl(target, resolved)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline mt-2"
              >
                <Navigation className="w-3 h-3" />
                <span>{lang === "ur" ? "راستہ دیکھیں" : "Directions"}</span>
              </a>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {loading && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center gap-2 text-sm font-medium text-[#0F2B5B]">
          <Loader2 className="w-5 h-5 animate-spin text-[#1D4ED8]" />
          <span>
            {lang === "ur"
              ? `${target.area}، ${getCityLabel(target.city, lang)} کا مقام تلاش کیا جا رہا ہے...`
              : `Locating ${target.area}, ${target.city}...`}
          </span>
        </div>
      )}

      {!loading && errorMsg && (
        <div className="absolute bottom-3 inset-x-3 bg-white/95 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2 shadow-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}

export function LocationMapModal() {
  const { state, mapTarget, closeLocationMap } = useApp();
  const lang = state.language;
  const [resolved, setResolved] = useState<ResolvedLocation | null>(null);

  useEffect(() => {
    setResolved(null);
  }, [mapTarget?.id, mapTarget?.area, mapTarget?.city]);

  if (!mapTarget) return null;

  const displayName = lang === "ur" && mapTarget.nameUr ? mapTarget.nameUr : mapTarget.name;
  const roleLabel =
    lang === "ur"
      ? mapTarget.role === "worker"
        ? "کاریگر"
        : mapTarget.role === "customer"
        ? "صارف"
        : "کام کا مقام"
      : mapTarget.role === "worker"
      ? "Worker"
      : mapTarget.role === "customer"
      ? "Customer"
      : "Job Location";

  const mapsSearchUrl = buildSearchUrl(mapTarget, resolved);
  const mapsDirUrl = buildDirectionsUrl(mapTarget, resolved);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0A1D3B]/55 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={closeLocationMap}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${displayName} location map`}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              src={mapTarget.photoUrl}
              alt={displayName}
              initials={mapTarget.initials ?? displayName.slice(0, 2).toUpperCase()}
              tone={mapTarget.avatarTone}
              size="md"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#0F2B5B] truncate">{displayName}</h2>
                <span className="text-xs font-medium text-[#1D4ED8]">· {roleLabel}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-600 mt-0.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                  <span>
                    {resolved?.formattedAddress || `${mapTarget.area}, ${getCityLabel(mapTarget.city, lang)}`}
                  </span>
                </span>
                {mapTarget.phone && (
                  <span className="inline-flex items-center gap-1 tabular-nums" dir="ltr">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {mapTarget.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={closeLocationMap}
            aria-label={lang === "ur" ? "بند کریں" : "Close map"}
            className="min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Google Map */}
        {MAPS_API_KEY ? (
          <APIProvider
            apiKey={MAPS_API_KEY}
            libraries={["places", "marker"]}
            language={lang === "ur" ? "ur" : "en"}
            region="PK"
          >
            <MapCanvas target={mapTarget} lang={lang} onResolvedChange={setResolved} />
          </APIProvider>
        ) : (
          <div className="h-[340px] w-full bg-[#F4F7FB] flex flex-col items-center justify-center p-6 text-center">
            <MapPin className="w-10 h-10 text-[#1D4ED8] mb-3" />
            <p className="font-semibold text-[#0F2B5B]">
              {mapTarget.area}, {getCityLabel(mapTarget.city, lang)}
            </p>
            <p className="text-sm text-slate-600 mt-1 max-w-md">
              {lang === "ur"
                ? "لائیو نقشے کی چابی دستیاب نہیں۔ نیچے دیے گئے بٹن سے یہ مقام براہ راست گوگل میپس میں کھولیں۔"
                : "Interactive map preview is unavailable right now. Open this exact location directly in Google Maps below."}
            </p>
          </div>
        )}

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-[#F9FBFE] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-500 tabular-nums">
            {resolved
              ? `${resolved.lat.toFixed(5)}, ${resolved.lng.toFixed(5)}`
              : `${mapTarget.area}, ${getCityLabel(mapTarget.city, lang)}`}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={mapsDirUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0F2B5B] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5 text-[#1D4ED8]" />
              <span>{lang === "ur" ? "راستہ دیکھیں" : "Get Directions"}</span>
            </a>
            <a
              href={mapsSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#1D4ED8] hover:bg-[#163E80] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{lang === "ur" ? "گوگل میپس میں کھولیں" : "Open in Google Maps"}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
