const fs = require('fs');
const path = require('path');

const { getConfig } = require('react-native-builder-bob/babel-config');

const pkg = require('../package.json');

const root = path.resolve(__dirname, '..');

const INLINE_KEYS = ['VNMAP_API_KEY', 'VNMAP_STYLE_URL'];

function loadDotEnv() {
  const file = path.join(__dirname, '.env');
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return out;
}

// Inline process.env.VNMAP_* at bundle time (from the shell or example/.env).
function inlineVnmapEnv({ types: t }, { values }) {
  return {
    visitor: {
      MemberExpression(nodePath) {
        const { node } = nodePath;
        if (
          t.isMemberExpression(node.object) &&
          t.isIdentifier(node.object.object, { name: 'process' }) &&
          t.isIdentifier(node.object.property, { name: 'env' }) &&
          t.isIdentifier(node.property) &&
          INLINE_KEYS.includes(node.property.name)
        ) {
          nodePath.replaceWith(t.stringLiteral(values[node.property.name]));
        }
      },
    },
  };
}

module.exports = (api) => {
  const dotenv = loadDotEnv();
  const values = {};
  for (const key of INLINE_KEYS) {
    values[key] = process.env[key] ?? dotenv[key] ?? '';
  }
  api.cache.using(() => JSON.stringify(values));

  return getConfig(
    {
      presets: ['babel-preset-expo'],
      plugins: [
        [inlineVnmapEnv, { values }],
        [
          'babel-plugin-react-compiler',
          {
            compilationMode: 'infer', // 'annotation' | 'all' | 'infer'
          },
        ],
      ],
    },
    { root, pkg },
  );
};
