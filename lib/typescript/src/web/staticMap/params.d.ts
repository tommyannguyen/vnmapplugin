/**
 * params.ts — Reads configuration from the script's own src URL.
 *
 * All parameters that control map behaviour at embed-time live here.
 * Add new mapProp-style query params in ScriptParams and resolveParams().
 *
 * Supported query params:
 *   key       — API key for tile/glyph authentication (required)
 *   callback  — name of the window function to call once vnMap is ready
 */
export interface ScriptParams {
    apiKey: string;
    callbackName: string;
    /** Gateway origin for tile and glyph requests */
    origin: string;
}
export declare function resolveParams(): ScriptParams;
//# sourceMappingURL=params.d.ts.map