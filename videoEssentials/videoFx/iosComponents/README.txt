iOS component exports

Source: https://www.figma.com/design/O5TncZYa4pJWobq6ipX5Pe?node-id=5-54

components/ contains one flattened PNG per exported component or variant, grouped by category.
source-images/ contains original raster fills, deduplicated by image hash.
vectors/ contains separate SVG vector layer exports.
components.csv lists component names and Figma node IDs. assets.csv maps extra assets back to source nodes.

These are image exports, not editable Figma components or SwiftUI code.
Get SF Symbols and Apple fonts separately from Apple:
https://developer.apple.com/sf-symbols/
https://developer.apple.com/fonts/
