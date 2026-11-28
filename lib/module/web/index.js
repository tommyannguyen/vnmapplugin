"use strict";

import 'mapbox-gl/dist/mapbox-gl.css';

// Block Mapbox telemetry/events requests (web only)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const _g = globalThis;
if (typeof _g.fetch === 'function') {
  const _originalFetch = _g.fetch;
  _g.fetch = function (...args) {
    const url = args[0];
    if (typeof url === 'string' && url.includes('events.mapbox.com')) {
      return Promise.resolve(new _g.Response('{}', {
        status: 200
      }));
    }
    return _originalFetch.apply(_g, args);
  };
}
import vmapPluginModule from "./vmapPluginModule.js";
import Camera from "./components/Camera.js";
import MapView from "./components/MapView.js";
import MarkerView from "./components/MarkerView.js";
import Logger from "./utils/Logger.js";
const ExportedComponents = {
  Camera,
  MapView,
  Logger,
  MarkerView
};
const vmapPlugin = {
  ...vmapPluginModule,
  ...ExportedComponents
};
export { Camera, Logger, MapView, MarkerView };
export * from "./vmapPluginModule.js";
export default vmapPlugin;
//# sourceMappingURL=index.js.map