/**
 * telemetry.ts — Suppresses Mapbox telemetry / map-session network calls.
 *
 * Mapbox GL JS phones home to events.mapbox.com and api.mapbox.com on every
 * map initialisation. We intercept those at the fetch layer and return an
 * empty 200 so they don't produce visible console errors.
 */
export declare function suppressMapboxTelemetry(): void;
//# sourceMappingURL=telemetry.d.ts.map