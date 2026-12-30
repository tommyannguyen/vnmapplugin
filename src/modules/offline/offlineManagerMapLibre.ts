// Structural types for the parts of @maplibre/maplibre-react-native (>=11) we
// use, so this file type-checks without the optional peer dependency installed.
type MapLibrePackStatus = {
  id: string;
  state: 'inactive' | 'active' | 'complete';
  percentage: number;
  completedResourceCount: number;
  completedResourceSize: number;
  completedTileCount: number;
  completedTileSize: number;
  requiredResourceCount: number;
};

type MapLibreNativePack = {
  id: string;
  metadata: Record<string, unknown>;
  bounds: number[];
  status(): Promise<MapLibrePackStatus>;
  pause(): Promise<void>;
  resume(): Promise<void>;
};

type MapLibreOfflineManager = {
  createPack(
    options: {
      mapStyle: string;
      bounds: OfflineBoundsLngLat;
      minZoom: number;
      maxZoom: number;
      metadata: Record<string, unknown>;
    },
    progressListener: (pack: MapLibreNativePack, s: MapLibrePackStatus) => void,
    errorListener: (
      pack: MapLibreNativePack,
      e: { id: string; message: string },
    ) => void,
  ): Promise<MapLibreNativePack>;
  getPacks(): Promise<MapLibreNativePack[]>;
  deletePack(id: string): Promise<void>;
  resetDatabase(): Promise<void>;
  setTileCountLimit(limit: number): void;
};

export const DEFAULT_MAX_TILES_PER_PACK = 6000;

const DEFAULT_MIN_ZOOM = 10;
const DEFAULT_MAX_ZOOM = 16;
const MAX_LATITUDE = 85.0511287798;

export class OfflineUnsupportedError extends Error {
  constructor(feature: string) {
    super(`${feature} is not supported by the MapLibre offline backend.`);
    this.name = 'OfflineUnsupportedError';
  }
}

export class OfflineTileLimitError extends Error {
  public readonly estimatedTiles: number;
  public readonly limit: number;

  constructor(estimatedTiles: number, limit: number) {
    super(
      `Offline region needs about ${estimatedTiles} tiles, above the limit of ${limit}. Reduce the area or the zoom range.`,
    );
    this.name = 'OfflineTileLimitError';
    this.estimatedTiles = estimatedTiles;
    this.limit = limit;
  }
}

/** [west, south, east, north] */
export type OfflineBoundsLngLat = [number, number, number, number];

/** Either [west, south, east, north] or the legacy [[neLng, neLat], [swLng, swLat]]. */
export type MapLibreOfflineBounds =
  | OfflineBoundsLngLat
  | [GeoJSON.Position, GeoJSON.Position];

export type MapLibreOfflineCreatePackOptions = {
  name: string;
  styleURL: string;
  bounds: MapLibreOfflineBounds;
  minZoom?: number;
  maxZoom?: number;
  metadata?: Record<string, unknown>;
  /** Overrides the manager-wide tile limit for this pack. */
  maxTiles?: number;
  /** Mapbox-only; rejected with OfflineUnsupportedError. */
  tilesets?: string[];
};

export type MapLibreOfflinePackStatus = MapLibrePackStatus & { name: string };

export type MapLibreOfflinePackError = {
  id: string;
  name: string;
  message: string;
};

export type MapLibreOfflinePack = {
  id: string;
  name: string;
  bounds: MapLibreNativePack['bounds'];
  metadata: Record<string, unknown>;
  status(): Promise<MapLibreOfflinePackStatus>;
  pause(): Promise<void>;
  resume(): Promise<void>;
};

export type MapLibreProgressListener = (
  pack: MapLibreOfflinePack,
  status: MapLibreOfflinePackStatus,
) => void;
export type MapLibreErrorListener = (
  pack: MapLibreOfflinePack,
  error: MapLibreOfflinePackError,
) => void;

export function normalizeBounds(
  bounds: MapLibreOfflineBounds,
): OfflineBoundsLngLat {
  if (bounds.length === 4) {
    return bounds as OfflineBoundsLngLat;
  }
  const [ne, sw] = bounds as [GeoJSON.Position, GeoJSON.Position];
  if (!ne || !sw || ne.length < 2 || sw.length < 2) {
    throw new Error('Bounds must be [west, south, east, north] or [ne, sw]');
  }
  return [
    Math.min(sw[0]!, ne[0]!),
    Math.min(sw[1]!, ne[1]!),
    Math.max(sw[0]!, ne[0]!),
    Math.max(sw[1]!, ne[1]!),
  ];
}

function lngToTileX(lng: number, n: number): number {
  return Math.floor(((lng + 180) / 360) * n);
}

function latToTileY(lat: number, n: number): number {
  const clamped = Math.max(-MAX_LATITUDE, Math.min(MAX_LATITUDE, lat));
  const rad = (clamped * Math.PI) / 180;
  const y = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2;
  return Math.floor(y * n);
}

/** Number of slippy-map tiles covering bounds for every zoom in [minZoom, maxZoom]. */
export function estimateTileCount(
  bounds: OfflineBoundsLngLat,
  minZoom: number,
  maxZoom: number,
): number {
  const [west, south, east, north] = bounds;
  let total = 0;
  for (let z = Math.max(0, Math.floor(minZoom)); z <= maxZoom; z++) {
    const n = 2 ** z;
    const x0 = Math.max(0, lngToTileX(west, n));
    const x1 = Math.min(n - 1, lngToTileX(east, n));
    const y0 = Math.max(0, latToTileY(north, n));
    const y1 = Math.min(n - 1, latToTileY(south, n));
    total += Math.max(0, x1 - x0 + 1) * Math.max(0, y1 - y0 + 1);
  }
  return total;
}

async function loadMapLibre(): Promise<MapLibreOfflineManager> {
  let mod: { OfflineManager?: MapLibreOfflineManager } | undefined;
  try {
    // Optional peer dependency: only loaded when this backend is used.
    // import(), not require(): with package exports, require() resolves to the
    // CommonJS copy while apps import the ESM one, and loading both copies
    // registers the MapLibre native views twice.
    // @ts-ignore: not installed when type-checking this repo.
    mod = await import('@maplibre/maplibre-react-native');
  } catch {
    mod = undefined;
  }
  if (!mod?.OfflineManager) {
    throw new Error(
      'offlineManagerMapLibre requires the optional peer dependency @maplibre/maplibre-react-native (>=11).',
    );
  }
  return mod.OfflineManager;
}

function packName(pack: { id: string; metadata: Record<string, unknown> }) {
  const name = pack.metadata?.name;
  return typeof name === 'string' && name ? name : pack.id;
}

/**
 * Offline manager for the MapLibre native backend. Thin wrapper over the
 * OfflineManager of @maplibre/maplibre-react-native that keeps the plugin's
 * name-based API and adds a per-pack tile limit.
 */
class OfflineManagerMapLibre {
  private _maxTilesPerPack = DEFAULT_MAX_TILES_PER_PACK;
  private readonly _wrapped = new Map<string, MapLibreOfflinePack>();

  get maxTilesPerPack(): number {
    return this._maxTilesPerPack;
  }

  setMaxTilesPerPack(limit: number): void {
    if (!Number.isFinite(limit) || limit <= 0) {
      throw new Error('Tile limit must be a positive number');
    }
    this._maxTilesPerPack = Math.floor(limit);
  }

  async createPack(
    options: MapLibreOfflineCreatePackOptions,
    progressListener?: MapLibreProgressListener,
    errorListener?: MapLibreErrorListener,
  ): Promise<MapLibreOfflinePack> {
    if (!options.name) {
      throw new Error('Name must be provided for creating an offline pack');
    }
    if (!options.styleURL) {
      throw new Error(
        'Style URL must be provided for creating an offline pack',
      );
    }
    if (!options.bounds) {
      throw new Error('Bounds must be provided for creating an offline pack');
    }
    if (options.tilesets?.length) {
      throw new OfflineUnsupportedError('Offline pack tilesets');
    }

    const bounds = normalizeBounds(options.bounds);
    const minZoom = options.minZoom ?? DEFAULT_MIN_ZOOM;
    const maxZoom = options.maxZoom ?? DEFAULT_MAX_ZOOM;
    if (minZoom > maxZoom) {
      throw new Error('minZoom must not be greater than maxZoom');
    }

    const limit = options.maxTiles ?? this._maxTilesPerPack;
    const estimated = estimateTileCount(bounds, minZoom, maxZoom);
    if (estimated > limit) {
      throw new OfflineTileLimitError(estimated, limit);
    }

    const manager = await loadMapLibre();
    if (await this.getPack(options.name)) {
      throw new Error(`Offline pack with name ${options.name} already exists.`);
    }

    const native = await manager.createPack(
      {
        mapStyle: options.styleURL,
        bounds,
        minZoom,
        maxZoom,
        metadata: { ...options.metadata, name: options.name },
      },
      (nativePack, status) =>
        progressListener?.(this._wrap(nativePack), {
          ...status,
          name: options.name,
        }),
      (nativePack, error) =>
        errorListener?.(this._wrap(nativePack), {
          ...error,
          name: options.name,
        }),
    );
    return this._wrap(native);
  }

  async getPacks(): Promise<MapLibreOfflinePack[]> {
    const natives = await (await loadMapLibre()).getPacks();
    return natives.map((native) => this._wrap(native));
  }

  async getPack(name: string): Promise<MapLibreOfflinePack | undefined> {
    const packs = await this.getPacks();
    return packs.find((pack) => pack.name === name);
  }

  async deletePack(name: string): Promise<void> {
    if (!name) {
      return;
    }
    const pack = await this.getPack(name);
    if (pack) {
      await (await loadMapLibre()).deletePack(pack.id);
      this._wrapped.delete(pack.id);
    }
  }

  async resetDatabase(): Promise<void> {
    const manager = await loadMapLibre();
    // MapLibre keeps an in-memory pack list that resetDatabase() does not clear,
    // so getPacks() would keep returning packs that no longer exist.
    for (const pack of await manager.getPacks()) {
      await manager.deletePack(pack.id);
    }
    await manager.resetDatabase();
    this._wrapped.clear();
  }

  /** Native, device-wide limit. Use setMaxTilesPerPack for the per-pack limit. */
  async setTileCountLimit(limit: number): Promise<void> {
    (await loadMapLibre()).setTileCountLimit(limit);
  }

  /** Mapbox-only (v10 cache location). */
  async migrateOfflineCache(): Promise<void> {
    throw new OfflineUnsupportedError('migrateOfflineCache');
  }

  /** Mapbox-only (TileStore v10). */
  getTileStore(): never {
    throw new OfflineUnsupportedError('TileStore');
  }

  private _wrap(native: MapLibreNativePack): MapLibreOfflinePack {
    const existing = this._wrapped.get(native.id);
    if (existing) {
      return existing;
    }
    const name = packName(native);
    const wrapped: MapLibreOfflinePack = {
      id: native.id,
      name,
      bounds: native.bounds,
      metadata: native.metadata,
      status: async () => ({ ...(await native.status()), name }),
      pause: () => native.pause(),
      resume: () => native.resume(),
    };
    this._wrapped.set(native.id, wrapped);
    return wrapped;
  }
}

const offlineManagerMapLibre = new OfflineManagerMapLibre();
export default offlineManagerMapLibre;
