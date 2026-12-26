# Mermaid (vendored)

- Package: `mermaid` 13.0.0
- Source: https://registry.npmjs.org/mermaid/-/mermaid-13.0.0.tgz (dist/mermaid.min.js)
- License: MIT — see ./LICENSE
- Copyright: Mermaid contributors.

The unmodified minified browser bundle is bundled only so that
`scripts/render-mermaid.mjs` can render Mermaid diagrams to SVG/PNG locally,
without network access or API keys. The runtime does not call any external
service; Chrome loads this file from disk in a temporary local page.
