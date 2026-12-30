declare module '*.png' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}
declare module '*.glb' {
  const value: import('react-native').ImageSourcePropType;
  export default value;
}

declare const process: {
  env: {
    VNMAP_API_KEY?: string;
    VNMAP_STYLE_URL?: string;
  };
};
