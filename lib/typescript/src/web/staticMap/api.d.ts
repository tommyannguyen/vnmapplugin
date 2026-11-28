/**
 * api.ts — Builds and exposes the public window.vnMap object.
 *
 * All map types (Marker, Popup, NavigationControl, etc.) are exposed
 * directly as vnMap.* by spreading the underlying map lib onto window.
 * Only vnMap.Map is wrapped to inject the tile style automatically
 * and to support `plugins` + `showStyleSwitcher` options.
 *
 * Usage:
 *   const map = new vnMap.Map({
 *     container: 'map',
 *     center: [106.6, 10.8],
 *     zoom: 13,
 *     plugins: ['weather-vietnam'],   // enable plugins
 *     showPluginOptions: true,        // show toggle panel (default: true)
 *     showStyleSwitcher: true,        // show Map/Satellite/Hybrid switcher (default: false)
 *     styleSwitcherPosition: 'top-left',  // any IControl position
 *     styleMode: 'vector',            // initial mode: 'vector'|'satellite'|'hybrid'
 *   })
 *
 *   // At runtime: map.setStyleMode('satellite')
 */
import './plugins/weatherPlugin';
export declare function exposeVnMapApi(mapboxgl: any, tileUrl: string, satTileUrl: string, glyphsUrl: string, origin: string, apiKey: string): void;
export declare function fireCallback(callbackName: string): void;
//# sourceMappingURL=api.d.ts.map