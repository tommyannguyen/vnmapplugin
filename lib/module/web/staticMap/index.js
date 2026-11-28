"use strict";

/**
 * staticMap/index.ts — Orchestrator for the vnMap embed feature.
 *
 * Wires together params → loader → telemetry → api in the correct order.
 * vnmap-entry.ts calls boot() as its sole responsibility.
 */

import { resolveParams } from "./params.js";
import { loadMapboxGL } from "./loader.js";
import { suppressMapboxTelemetry } from "./telemetry.js";
import { exposeVnMapApi, fireCallback } from "./api.js";
export async function boot() {
  const {
    apiKey,
    callbackName,
    origin
  } = resolveParams();
  const tileUrl = `${origin}/api/map/tiles/{z}/{x}/{y}.pbf?apiKey=${encodeURIComponent(apiKey)}`;
  const satTileUrl = `${origin}/api/map/satellite/{z}/{x}/{y}.jpg?apiKey=${encodeURIComponent(apiKey)}`;
  const glyphsUrl = `${origin}/api/map/font/{fontstack}/{range}?apiKey=${encodeURIComponent(apiKey)}`;
  const mapboxgl = await loadMapboxGL(origin).catch(err => {
    console.error(err.message);
    return null;
  });
  if (!mapboxgl) return;
  suppressMapboxTelemetry();

  // A placeholder token is required by the SDK; real auth is the apiKey in tile URLs
  mapboxgl.accessToken = 'pk.placeholder';
  exposeVnMapApi(mapboxgl, tileUrl, satTileUrl, glyphsUrl, origin, apiKey);
  fireCallback(callbackName);
}
//# sourceMappingURL=index.js.map