import offlineManagerMapLibre, {
  DEFAULT_MAX_TILES_PER_PACK,
  OfflineTileLimitError,
  OfflineUnsupportedError,
  estimateTileCount,
  normalizeBounds,
} from '../../../src/modules/offline/offlineManagerMapLibre';

const mockNative = {
  packs: [],
  createPack: jest.fn(),
  getPacks: jest.fn(),
  deletePack: jest.fn(),
  invalidatePack: jest.fn(),
  resetDatabase: jest.fn(),
  setTileCountLimit: jest.fn(),
  mergeOfflineRegions: jest.fn(),
  clearAmbientCache: jest.fn(),
  setMaximumAmbientCacheSize: jest.fn(),
  setProgressEventThrottle: jest.fn(),
};

jest.mock(
  '@maplibre/maplibre-react-native',
  () => ({ OfflineManager: mockNative }),
  { virtual: true },
);

// Quận 1, TP.HCM
const Q1 = [106.685, 10.765, 106.71, 10.79];

const makeNativePack = (id, name) => ({
  id,
  metadata: { name },
  bounds: Q1,
  status: jest.fn().mockResolvedValue({ id, state: 'active', percentage: 10 }),
  pause: jest.fn().mockResolvedValue(),
  resume: jest.fn().mockResolvedValue(),
});

const options = {
  name: 'q1',
  styleURL: 'https://example.com/style.json',
  bounds: Q1,
  minZoom: 12,
  maxZoom: 14,
};

describe('offlineManagerMapLibre', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNative.packs = [];
    offlineManagerMapLibre.setMaxTilesPerPack(DEFAULT_MAX_TILES_PER_PACK);
    mockNative.getPacks.mockImplementation(async () => mockNative.packs);
    mockNative.createPack.mockImplementation(async (opts) => {
      const pack = makeNativePack(
        `id-${mockNative.packs.length}`,
        opts.metadata.name,
      );
      mockNative.packs.push(pack);
      return pack;
    });
    mockNative.deletePack.mockImplementation(async (id) => {
      mockNative.packs = mockNative.packs.filter((p) => p.id !== id);
    });
  });

  describe('tile estimation', () => {
    it('counts one tile for a point-sized region at a single zoom', () => {
      expect(estimateTileCount([106.7, 10.77, 106.7001, 10.7701], 10, 10)).toBe(
        1,
      );
    });

    it('is the sum over the zoom range', () => {
      const z12 = estimateTileCount(Q1, 12, 12);
      const z16 = estimateTileCount(Q1, 16, 16);
      expect(estimateTileCount(Q1, 12, 16)).toBe(
        [12, 13, 14, 15, 16].reduce(
          (sum, z) => sum + estimateTileCount(Q1, z, z),
          0,
        ),
      );
      expect(z16).toBeGreaterThan(z12);
    });

    it('normalizes [ne, sw] bounds', () => {
      expect(
        normalizeBounds([
          [106.71, 10.79],
          [106.685, 10.765],
        ]),
      ).toEqual(Q1);
      expect(normalizeBounds(Q1)).toEqual(Q1);
    });
  });

  describe('createPack', () => {
    it('maps options to MapLibre and stores the name in metadata', async () => {
      const pack = await offlineManagerMapLibre.createPack(options);

      expect(mockNative.createPack).toHaveBeenCalledTimes(1);
      const [nativeOpts] = mockNative.createPack.mock.calls[0];
      expect(nativeOpts).toEqual({
        mapStyle: options.styleURL,
        bounds: Q1,
        minZoom: 12,
        maxZoom: 14,
        metadata: { name: 'q1' },
      });
      expect(pack.name).toBe('q1');
    });

    it('forwards progress and error events with the named pack', async () => {
      const onProgress = jest.fn();
      const onError = jest.fn();
      const pack = await offlineManagerMapLibre.createPack(
        options,
        onProgress,
        onError,
      );
      const [, nativeProgress, nativeError] =
        mockNative.createPack.mock.calls[0];

      const native = mockNative.packs[0];
      nativeProgress(native, { id: 'id-0', state: 'active', percentage: 42 });
      nativeError(native, { id: 'id-0', message: 'boom' });

      expect(onProgress).toHaveBeenCalledWith(
        pack,
        expect.objectContaining({ name: 'q1', percentage: 42 }),
      );
      expect(onError).toHaveBeenCalledWith(pack, {
        id: 'id-0',
        name: 'q1',
        message: 'boom',
      });
    });

    it('delivers events that fire before createPack resolves', async () => {
      const onProgress = jest.fn();
      const onError = jest.fn();
      mockNative.createPack.mockImplementation(
        async (opts, progress, error) => {
          const pack = makeNativePack('early-0', opts.metadata.name);
          mockNative.packs.push(pack);
          progress(pack, { id: 'early-0', state: 'active', percentage: 5 });
          error(pack, { id: 'early-0', message: 'bad style url' });
          return pack;
        },
      );

      const pack = await offlineManagerMapLibre.createPack(
        options,
        onProgress,
        onError,
      );

      expect(onProgress).toHaveBeenCalledWith(
        pack,
        expect.objectContaining({ name: 'q1', percentage: 5 }),
      );
      expect(onError).toHaveBeenCalledWith(pack, {
        id: 'early-0',
        name: 'q1',
        message: 'bad style url',
      });
    });

    it('does not throw when listeners are omitted', async () => {
      await offlineManagerMapLibre.createPack(options);
      const [, nativeProgress, nativeError] =
        mockNative.createPack.mock.calls[0];
      const native = mockNative.packs[0];
      expect(() => nativeProgress(native, { id: 'id-0' })).not.toThrow();
      expect(() => nativeError(native, { id: 'id-0' })).not.toThrow();
    });

    it('rejects when the region exceeds the default 6000 tile limit', async () => {
      await expect(
        offlineManagerMapLibre.createPack({
          ...options,
          bounds: [106.5, 10.6, 107, 11],
          minZoom: 10,
          maxZoom: 18,
        }),
      ).rejects.toBeInstanceOf(OfflineTileLimitError);
      expect(mockNative.createPack).not.toHaveBeenCalled();
    });

    it('honours a configured manager-wide limit', async () => {
      const needed = estimateTileCount(Q1, 12, 14);
      offlineManagerMapLibre.setMaxTilesPerPack(needed - 1);
      await expect(
        offlineManagerMapLibre.createPack(options),
      ).rejects.toMatchObject({ estimatedTiles: needed, limit: needed - 1 });

      offlineManagerMapLibre.setMaxTilesPerPack(needed);
      await expect(
        offlineManagerMapLibre.createPack(options),
      ).resolves.toBeTruthy();
    });

    it('honours a per-pack maxTiles override', async () => {
      await expect(
        offlineManagerMapLibre.createPack({ ...options, maxTiles: 1 }),
      ).rejects.toBeInstanceOf(OfflineTileLimitError);
    });

    it('rejects invalid tile limits', () => {
      expect(() => offlineManagerMapLibre.setMaxTilesPerPack(0)).toThrow();
      expect(() => offlineManagerMapLibre.setMaxTilesPerPack(NaN)).toThrow();
    });

    it('rejects duplicate names', async () => {
      await offlineManagerMapLibre.createPack(options);
      await expect(offlineManagerMapLibre.createPack(options)).rejects.toThrow(
        /already exists/,
      );
    });

    it('validates required options', async () => {
      await expect(
        offlineManagerMapLibre.createPack({ ...options, name: '' }),
      ).rejects.toThrow(/Name/);
      await expect(
        offlineManagerMapLibre.createPack({ ...options, styleURL: '' }),
      ).rejects.toThrow(/Style URL/);
      await expect(
        offlineManagerMapLibre.createPack({ ...options, bounds: undefined }),
      ).rejects.toThrow(/Bounds/);
      await expect(
        offlineManagerMapLibre.createPack({
          ...options,
          minZoom: 15,
          maxZoom: 12,
        }),
      ).rejects.toThrow(/minZoom/);
    });

    it('reports Mapbox-only tilesets as unsupported', async () => {
      await expect(
        offlineManagerMapLibre.createPack({ ...options, tilesets: ['a'] }),
      ).rejects.toBeInstanceOf(OfflineUnsupportedError);
    });
  });

  describe('getPacks / getPack / deletePack / resetDatabase', () => {
    it('lists packs by name and finds one by name', async () => {
      await offlineManagerMapLibre.createPack(options);
      await offlineManagerMapLibre.createPack({ ...options, name: 'q3' });

      const packs = await offlineManagerMapLibre.getPacks();
      expect(packs.map((p) => p.name)).toEqual(['q1', 'q3']);
      expect((await offlineManagerMapLibre.getPack('q3')).id).toBe('id-1');
      expect(await offlineManagerMapLibre.getPack('nope')).toBeUndefined();
    });

    it('deletes by name and ignores unknown names', async () => {
      await offlineManagerMapLibre.createPack(options);
      await offlineManagerMapLibre.deletePack('nope');
      expect(mockNative.deletePack).not.toHaveBeenCalled();

      await offlineManagerMapLibre.deletePack('q1');
      expect(mockNative.deletePack).toHaveBeenCalledWith('id-0');
      expect(await offlineManagerMapLibre.getPacks()).toEqual([]);
    });

    it('resets the database', async () => {
      // Như MapLibre thật: resetDatabase() không xoá danh sách pack trong bộ nhớ.
      await offlineManagerMapLibre.createPack(options);
      await offlineManagerMapLibre.resetDatabase();
      expect(mockNative.resetDatabase).toHaveBeenCalledTimes(1);
      expect(await offlineManagerMapLibre.getPacks()).toEqual([]);
    });

    it('exposes pack status with name, pause and resume', async () => {
      const pack = await offlineManagerMapLibre.createPack(options);
      expect(await pack.status()).toMatchObject({ name: 'q1', percentage: 10 });
      await pack.pause();
      await pack.resume();
      expect(mockNative.packs[0].pause).toHaveBeenCalled();
      expect(mockNative.packs[0].resume).toHaveBeenCalled();
    });
  });

  describe('Mapbox-only APIs', () => {
    it('reports migrateOfflineCache and TileStore as unsupported', async () => {
      await expect(
        offlineManagerMapLibre.migrateOfflineCache(),
      ).rejects.toBeInstanceOf(OfflineUnsupportedError);
      expect(() => offlineManagerMapLibre.getTileStore()).toThrow(
        OfflineUnsupportedError,
      );
    });
  });
});
