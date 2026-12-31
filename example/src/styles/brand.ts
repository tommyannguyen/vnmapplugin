export const colors = {
  primary: '#00b8d4',
  secondary: '#1de9b6',
  background: '#f7f9fb',
  surface: '#ffffff',
  textPrimary: '#1a2332',
  textSecondary: '#8899aa',
  textDisabled: '#c0ccd8',
  error: '#e05555',
  routeGradientStart: '#00b8d4',
  routeGradientEnd: '#1de9b6',
  destinationPin: '#1de9b6',
  cancelButton: '#e05555',
  cancelButtonBg: 'rgba(224,85,85,0.1)',
  border: '#e0eaf0',
  shadow: 'rgba(0,0,0,0.08)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

export const radius = {
  pill: 28,
  card: 20,
  btn: 22,
  badge: 8,
};

export const VNMAP_API_KEY: string = process.env.VNMAP_API_KEY ?? '';
export const VNMAP_STYLE_URL: string = process.env.VNMAP_STYLE_URL ?? '';
export const VNMAP_BASE_URL = 'https://vnmap.tinhocanhminh.com.vn';
export const OSRM_BASE_URL = 'https://router.project-osrm.org';

const road = (id: string, classes: string[], color: string, width: number) => ({
  id: `road-${id}`,
  type: 'line' as const,
  source: 'vnmap',
  'source-layer': 'transportation',
  filter: ['match', ['get', 'class'], classes, true, false] as any,
  layout: { 'line-cap': 'round' as const, 'line-join': 'round' as const },
  paint: {
    'line-color': color,
    'line-width': [
      'interpolate',
      ['linear'],
      ['zoom'],
      8,
      width / 8,
      14,
      width / 2,
      18,
      width * 2,
    ] as any,
  },
});

const label = (
  id: string,
  sourceLayer: string,
  size: number,
  alongLine: boolean,
) => ({
  id,
  type: 'symbol' as const,
  source: 'vnmap',
  'source-layer': sourceLayer,
  layout: {
    'symbol-placement': (alongLine ? 'line' : 'point') as 'line' | 'point',
    'text-field': ['get', 'name'] as any,
    'text-font': ['Noto Sans Regular'],
    'text-size': size,
  },
  paint: {
    'text-color': '#37474f',
    'text-halo-color': '#ffffff',
    'text-halo-width': 1.2,
  },
});

// Tile đường phố của VNMap là vector (OpenMapTiles), nên phải khai báo layer ở đây.
const VNMAP_VECTOR_STYLE = {
  version: 8 as const,
  glyphs: `${VNMAP_BASE_URL}/api/map/font/{fontstack}/{range}?apiKey=${VNMAP_API_KEY}&v=3`,
  sources: {
    vnmap: {
      type: 'vector' as const,
      tiles: [
        `${VNMAP_BASE_URL}/api/map/tiles/{z}/{x}/{y}.pbf?apiKey=${VNMAP_API_KEY}`,
      ],
      minzoom: 1,
      maxzoom: 14,
      attribution: '© VNMap | © OpenStreetMap contributors',
    },
  },
  layers: [
    {
      id: 'background',
      type: 'background' as const,
      paint: { 'background-color': '#f2efe9' },
    },
    {
      id: 'landcover',
      type: 'fill' as const,
      source: 'vnmap',
      'source-layer': 'landcover',
      paint: { 'fill-color': '#d8ead8', 'fill-opacity': 0.6 },
    },
    {
      id: 'water',
      type: 'fill' as const,
      source: 'vnmap',
      'source-layer': 'water',
      paint: { 'fill-color': '#a0c8f0' },
    },
    road('minor', ['minor', 'service', 'tertiary'], '#b0bec5', 3),
    road('secondary', ['secondary'], '#9bc16c', 5),
    road('primary', ['primary', 'trunk'], '#f7c46c', 7),
    road('motorway', ['motorway'], '#e35f00', 8),
    label('road-names', 'transportation_name', 12, true),
    label('place-names', 'place', 14, false),
  ],
};

export const VNMAP_STYLE: string | typeof VNMAP_VECTOR_STYLE =
  VNMAP_STYLE_URL || VNMAP_VECTOR_STYLE;
