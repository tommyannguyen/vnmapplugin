"use strict";

/**
 * plugins/index.ts — Plugin registry for the vnMap embed.
 *
 * Each plugin implements VnMapPlugin and is registered by slug.
 * The PluginControl reads this registry to build the toggle UI.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any

const registry = new Map();
export function registerPlugin(plugin) {
  registry.set(plugin.slug, plugin);
}
export function getPlugin(slug) {
  return registry.get(slug);
}
export function getRegisteredSlugs() {
  return Array.from(registry.keys());
}
//# sourceMappingURL=index.js.map