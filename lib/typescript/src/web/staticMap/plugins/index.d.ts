/**
 * plugins/index.ts — Plugin registry for the vnMap embed.
 *
 * Each plugin implements VnMapPlugin and is registered by slug.
 * The PluginControl reads this registry to build the toggle UI.
 */
export interface VnMapPlugin {
    slug: string;
    name: string;
    icon?: string;
    /** Called when the user enables the plugin. Return a cleanup function if needed. */
    onEnable: (map: any, ctx: PluginContext) => void | (() => void);
    /** Called when the user disables the plugin. */
    onDisable?: (map: any) => void;
}
export interface PluginContext {
    origin: string;
    apiKey: string;
}
export declare function registerPlugin(plugin: VnMapPlugin): void;
export declare function getPlugin(slug: string): VnMapPlugin | undefined;
export declare function getRegisteredSlugs(): string[];
//# sourceMappingURL=index.d.ts.map