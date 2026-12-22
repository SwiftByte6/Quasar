# Coordinate System Specification

## World Axes (Three.js Right-Handed, Y-Up)

- **Scale**: `1 world unit = 1.0 metre` (calibrated from `floor-6.jpg` metric labels at `36.1 px/m`).
- **+Y**: Up (elevation above ground datum `y = 0.0 m`).
- **+X**: East (along A-Wing corridor towards Computer Center `019` / Library `616`).
- **-X**: West (towards B-Wing Workshop `001` / Labs `101–301`).
- **+Z**: South (front lawn, main entrance porch, colorful garden curb, camera default viewpoint).
- **-Z**: North (rear facade, generator yard, toilets, A-Wing far-end external MS staircase).

## Building Origin `(0, 0, 0)`

The building origin `(0, 0, 0)` sits at **ground level (`y = 0`) near the center of the Open-To-Sky courtyard / Middle-Wing centroid** so the full ~`86 m × 36 m` footprint sits comfortably balanced around `(0, 0)` for orbit camera framing.

## Floor IDs & Elevations

| Floor ID | Label | Slab Base `y` (m) | Floor-to-Floor Height (m) | Exploded Offset `y` (m) |
| --- | --- | --- | --- | --- |
| `ground` | Ground Floor (0) | `0.0` | `3.6` | `0.0` |
| `floor-1` | First Floor (1) | `3.6` | `3.6` | `7.0` |
| `floor-2` | Second Floor (2) | `7.2` | `3.6` | `14.0` |
| `floor-3` | Third Floor (3) | `10.8` | `3.6` | `21.0` |
| `floor-4` | Fourth Floor (4) | `14.4` | `3.6` | `28.0` |
| `floor-5` | Fifth Floor (5) | `18.0` | `3.6` | `35.0` |
| `floor-6` | Sixth Floor (6) | `21.6` | `3.6` | `42.0` |

## Scene Group Hierarchy

```text
CampusScene
├── GroundAndLandscape   (lawn, colorful curb, walkways, trees, shrubs, parking)
├── CampusBuilding
│   ├── ExteriorShell    (facade mullions, louver grilles, signage fascia, entrance canopy)
│   ├── VerticalCores    (stair-b-west, stair-b-junction, stair-a-main, stair-a-east, lifts)
│   ├── Floor_ground     (slab, corridor, room shells, doors, entrance markers)
│   ├── Floor_floor-1
│   ├── Floor_floor-2
│   ├── Floor_floor-3
│   ├── Floor_floor-4
│   ├── Floor_floor-5
│   ├── Floor_floor-6
│   └── RoofStructure    (roof slab, parapet walls, stair bulkheads, water tanks)
├── NavigationOverlay    (active route tube, waypoints, floor-transition indicators)
└── RoomLabels           (active-floor & selected-room floating badges)
```
