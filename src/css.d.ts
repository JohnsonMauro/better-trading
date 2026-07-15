// esbuild bundles `import './x.css'` into a sibling stylesheet; this ambient
// declaration lets `tsc --noEmit` accept the side-effect import.
declare module '*.css';
