export declare const LineJoin: {
    Bevel: string;
    Round: string;
    Miter: string;
};
export declare const StyleURL: {
    Street: string;
    Satellite: string;
};
export declare const setAccessToken: (_token: string) => void;
/**
 * Build a Mapbox GL style for OpenMapTiles-schema vector tiles (served by Martin).
 * Uses glyphs from the public OpenMapTiles font server for place labels.
 */
export declare function buildVectorTileStyle(tileUrl: string, minZoom: number, maxZoom: number, attribution: string, glyphsUrl?: string): any;
export declare function buildSatelliteStyle(tileUrl: string, attribution: string): any;
export declare function buildHybridStyle(satelliteTileUrl: string, vectorTileUrl: string, minZoom: number, maxZoom: number, attribution: string, glyphsUrl?: string): any;
declare const vmapPluginModule: {
    LineJoin: {
        Bevel: string;
        Round: string;
        Miter: string;
    };
    StyleURL: {
        Street: string;
        Satellite: string;
    };
    setAccessToken: (_token: string) => void;
    buildVectorTileStyle: typeof buildVectorTileStyle;
    buildSatelliteStyle: typeof buildSatelliteStyle;
    buildHybridStyle: typeof buildHybridStyle;
};
export default vmapPluginModule;
//# sourceMappingURL=vmapPluginModule.d.ts.map