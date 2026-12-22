# Asset Register

This project constructs the actual **VPPCOE&VA college building** procedurally from the signed architectural PDF and exterior photos. No generic premade building is used.

| Asset Name | Role | Source | License | File / Module Path | Scale / Optimisation | Used In |
| --- | --- | --- | --- | --- | --- | --- |
| Campus Building Shell (Procedural) | Main building footprint, walls, mullions, windows, balconies, signage, canopy | Derived from `AICTE Architect Plan.pdf` & campus photos | Original project geometry | `components/scene/ExteriorModel.jsx`, `components/scene/FloorGroup.jsx` | 1:1 metre scale, shared PBR materials | All views |
| Traced SVG Floor Plans (7 floors) | 2D vector floor-plan overlays & trace reference | Derived from `AICTE Architect Plan.pdf` pages 7–13 | Original project trace | `public/plans/traced/*.svg` | Calibrated `36.1 px/m` | Docs / 2D Plan inspection |
| Stylized Trees & Shrubs (Instanced) | Courtyard landscaping & front hedge row | Procedural multi-sphere/cylinder foliage (lightweight for integrated GPUs) | Original project geometry | `components/scene/CampusLandscape.jsx` | Shared material, low-poly | Exterior surroundings |
| Campus Ground & Striped Curb | Front lawn, asphalt parking, walkways, signature colorful curb border | Derived from `PHOTO-1` & `PHOTO-2` | Original project geometry | `components/scene/CampusLandscape.jsx` | 1:1 metre scale | Exterior surroundings |

## Shortlisted Downloadable Third-Party Assets (Optional M3 Upgrade)

To upgrade detail in M3 without slowing down integrated laptops, these **CC0 / CC-BY** libraries are recommended for manual GLB import:

| Category | Recommended Source | License | Notes |
| --- | --- | --- | --- |
| Palm Trees / Coastal Campus Trees | [Poly Haven Models](https://polyhaven.com/models) / [Kenney Nature Kit](https://kenney.nl/assets/nature-kit) | CC0 (public domain, no attribution required) | Verified CC0 on Poly Haven; download GLB and instance across lawn perimeter. |
| Outdoor Benches & Bollards | [Poly Haven — Furniture & Traffic/Safety](https://polyhaven.com/models) | CC0 | Check individual model triangle counts; keep under `3k` tris each. |
| Concrete Plaster / Asphalt / Tile PBR Textures | [ambientCG](https://ambientcg.com/) / [Poly Haven Textures](https://polyhaven.com/textures) | CC0 | Use `512px` or `1024px` compressed `.jpg`/`.webp` maps. |
| Doors, Handrails, Ceiling Lights | [Sketchfab Downloadable](https://sketchfab.com/3d-models?features=downloadable) | Verify exact CC license | Place into `public/models/props/` and record attribution in `public/models/ASSET_CREDITS.md`. |
