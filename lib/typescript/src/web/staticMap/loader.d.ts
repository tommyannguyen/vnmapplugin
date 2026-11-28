/**
 * loader.ts — Dynamically loads vn-map-gl JS + CSS from the same origin.
 *
 * The files are served from {origin}/dist/ (copied into public/dist/ at build time).
 * The CSS link is injected immediately; the JS script fires onload/onerror.
 */
export declare function loadMapboxGL(origin: string): Promise<any>;
//# sourceMappingURL=loader.d.ts.map