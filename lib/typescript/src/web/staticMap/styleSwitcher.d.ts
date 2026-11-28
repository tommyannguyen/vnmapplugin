/**
 * styleSwitcher.ts — Mapbox-GL IControl that renders a small Map/Satellite/
 * Hybrid segmented control and swaps `map.setStyle(...)` on click.
 *
 * Wiring lives in `api.ts`: pass `showStyleSwitcher: true` to vnMap.Map()
 * to auto-mount, or instantiate `new vnMap.StyleSwitcherControl({...})`
 * manually and place it with `map.addControl(...)`.
 */
type StyleLike = any;
type StyleEntry = StyleLike | (() => StyleLike);
export type StyleMode = 'vector' | 'satellite' | 'hybrid';
export interface StyleSwitcherOptions {
    vector: StyleEntry;
    satellite: StyleEntry;
    hybrid?: StyleEntry;
    initial?: StyleMode;
    onChange?: (mode: StyleMode) => void;
}
export declare class StyleSwitcherControl {
    private opts;
    private container;
    private buttons;
    private map;
    private current;
    constructor(opts: StyleSwitcherOptions);
    onAdd(map: any): HTMLElement;
    onRemove(): void;
    private select;
    private paint;
}
export {};
//# sourceMappingURL=styleSwitcher.d.ts.map