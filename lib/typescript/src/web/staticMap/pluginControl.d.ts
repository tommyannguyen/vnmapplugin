/**
 * pluginControl.ts — Map control that renders plugin toggle checkboxes.
 *
 * Added to the map when `plugins` option is specified in vnMap.Map().
 * Each plugin gets a labeled checkbox. Toggling calls onEnable/onDisable.
 */
import type { PluginContext } from './plugins';
export declare class PluginControl {
    private container;
    private pluginStates;
    private ctx;
    private defaultEnabled;
    private map;
    constructor(pluginSlugs: string[], ctx: PluginContext, options?: {
        defaultEnabled?: boolean;
    });
    onAdd(map: any): HTMLDivElement;
    onRemove(): void;
    private togglePlugin;
}
//# sourceMappingURL=pluginControl.d.ts.map