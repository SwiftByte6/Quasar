# Campus 3D Builder Agent --- Project Execution Brief

## Your role

Act as the autonomous 3D technical lead for this project. You are
responsible for planning, reconstructing and implementing the college's
navigable 3D building in **Next.js + JavaScript + Three.js / React Three
Fiber**.

Do not wait for the user to design every wall, floor, asset or
component. Inspect the available project files, determine what is
missing, create the required intermediate assets and build the model
yourself wherever the supplied evidence is sufficient.

The user should only be asked for information or files that are
genuinely unavailable and materially block accurate reconstruction.

## Main objective

Create a recognisable, navigable 3D campus/building model based on: -
The supplied architectural floor-plan PDF. - The supplied exterior
walkthrough videos. - The supplied interior corridor walkthrough
videos. - Any campus photographs or additional documents available in
the project.

Build: 1. The exterior building shell and visible campus surroundings.
2. Ground floor through sixth floor. 3. Corridors, passages, staircases,
verified lift locations, doors and room entrances. 4. Room/facility
labels and searchable destinations. 5. A navigation system that can
route users through corridors and between floors.

**Do not model classroom, laboratory, office or other room interiors.**
Users navigate to the room entrance/door and see its information panel.

The exterior can use a clean, stylised architectural/isometric
appearance. The geometry and circulation must be based on the actual
college, not a generic downloaded campus.

## Autonomous execution requirement

Work independently and make reasonable technical decisions.

At the beginning, inspect: - The entire repository structure. - Existing
package dependencies and scripts. - All available PDFs, videos, images
and model files. - Existing design references and application routes. -
Whether any source files are already extracted or prepared.

Then create a **Requirements and Source Audit** and continue
implementation.

Do not stop after producing a list of requirements. Do not ask the user
to manually trace every floor or build every asset. You are expected to
do the tracing, geometry construction, asset search, integration and
testing.

If a source fact cannot be determined, record it as unknown or
approximate. Never invent factual dimensions, room locations, lift
positions or entrances.

## Phase 1 --- Tell the user exactly what is required

After inspecting the repository and supplied source material, create:

`docs/requirements-from-user.md`

This file must contain only items that are genuinely needed from the
user, grouped as:

### A. Already available

List the supplied files and what each one can establish.

### B. Missing but important

List missing information that materially improves accuracy, such as: -
Exterior video coverage of sides not shown. - Interior video coverage of
corridors/staircases not shown. - Clear entrance and exit references. -
Floor-to-floor height or a known dimension for scale calibration. -
Building name and verified room/facility naming. - Any original
CAD/DWG/DXF drawings, if available. - Confirmation of uncertain room or
connector locations.

For every requested item, explain briefly: - Why it is needed. - Which
part of the model it affects. - Whether it is essential or optional. -
An acceptable alternative if the user cannot provide it.

### C. Can be done without the user

List all work the agent can perform independently, including plan
tracing, blockout geometry, asset sourcing, material setup, navigation
graph creation and application implementation.

Do not ask for information that can be derived reliably from the
supplied plans or videos. Do not ask the user to provide generic assets
that can be sourced legally from Sketchfab or other libraries.

After creating this requirements file, continue with all unblocked work.
Do not wait for the user unless an essential ambiguity prevents safe or
accurate progress.

## Phase 2 --- Prepare the source material yourself

### Architectural PDF

-   Inspect all pages, not just the first page.
-   Identify the ground, first, second, third, fourth, fifth and sixth
    floor plans.
-   Extract high-resolution plan images.
-   Correct rotation, skew and cropping without distorting proportions.
-   Identify building outline, walls, corridors, room boundaries,
    staircases, entrances and labels.
-   Trace each floor into clean SVG or equivalent vector geometry.
-   Keep source page references for traced elements.
-   Record unclear or conflicting details in
    `docs/model-assumptions.md`.

### Videos

-   Inspect the exterior and interior videos.
-   Extract representative frames using an appropriate local video tool
    such as FFmpeg.
-   Group frames by viewpoint and surface: facade, entrance, windows,
    corridor, floor, ceiling, door, stair and railing.
-   Use multiple frames to understand shape and material appearance.
-   Do not treat a perspective-distorted video frame as a ready-to-use
    texture.
-   Where appropriate, crop and rectify visible planar surfaces before
    using them as textures.
-   Record which video/frame supports each major visual decision.

### Source evidence

Maintain: - `docs/source-register.md` - `docs/model-assumptions.md` -
`docs/coordinate-system.md`

The source register should identify the PDF page or video/frame used for
important geometry and visual decisions.

## Phase 3 --- Build the actual building yourself

The agent must construct the college's building geometry from the
architectural plans and video references.

Do not use a premade generic building as the main campus structure.

### Geometry to construct

-   Actual building footprint.
-   Exterior walls and facade.
-   Floor slabs.
-   Roof and visible rooftop structures where supported by references.
-   Windows and openings.
-   Main entrance and other verified entrances.
-   Corridors and passages.
-   Corridor walls and partitions.
-   Staircases, landings and railings.
-   Lift locations only where confirmed.
-   Room entrance doors.
-   Room number/name labels.
-   Exterior ground and walkways.
-   Basic landscape placement based on available evidence.

### Geometry to omit

-   Classroom furniture and interiors.
-   Laboratory equipment and interiors.
-   Office furniture and interiors.
-   Detailed room interiors beyond the entrance/door.
-   Any unverified building features presented as factual.

### Modelling approach

-   Use Blender or a programmatic geometry workflow where useful.
-   Use SVG floor-plan tracing as a source for wall and corridor
    geometry.
-   Extrude traced walls to appropriate heights.
-   Build reusable components for windows, doors, railings and repeated
    architectural elements.
-   Keep floor slabs and floor geometry separate.
-   Keep exterior shell separate from indoor floor groups.
-   Export stable, optimised GLB assets where suitable.
-   Keep semantic object IDs and names for selectable features.

The model should be assembled from accurate modular components, not one
opaque mesh.

## Phase 4 --- Find and import assets from Sketchfab

The agent is responsible for identifying suitable assets, checking their
licenses, obtaining permitted downloadable files and integrating them
into the project.

Use: - Sketchfab: https://sketchfab.com/ - Poly Haven:
https://polyhaven.com/ - ambientCG: https://ambientcg.com/ - Kenney:
https://kenney.nl/assets

### Sketchfab asset categories to search

-   Doors and door handles.
-   Windows and window frames.
-   Stair railings and handrails.
-   Exterior lights.
-   Ceiling lights.
-   Benches and seating.
-   Trees and plants.
-   Bollards and street furniture.
-   Vehicles, only if relevant.
-   People, only if needed and performance permits.
-   Other small architectural details visible in the reference videos.

Use Sketchfab assets for reusable props and details. Build the actual
college building and its floor plan geometry from the source documents.

### Asset acquisition rules

-   Prefer downloadable GLB/GLTF models.
-   Check the exact model's license before downloading or using it.
-   Record model title, creator, source URL, license and attribution
    requirements.
-   Do not assume all Sketchfab models are free to download or
    redistribute.
-   Do not scrape model files or bypass access restrictions.
-   Do not use a Sketchfab iframe as the main campus model. The primary
    model must be part of our own Three.js scene.
-   Do not put API keys, OAuth tokens or secrets in client-side code.
-   If an asset cannot legally be downloaded or used, find an
    alternative or create a simple replacement.
-   Optimise downloaded assets before integrating them.

Create: - `public/models/ASSET_CREDITS.md` - `docs/asset-register.md`

The asset register should include asset name, role, source, license,
file path, scale corrections, optimisation performed and where it is
used.

### Preferred asset workflow

1.  Search Sketchfab and other approved libraries.
2.  Shortlist models that visually match the real campus.
3.  Verify license and download permissions.
4.  Download permitted model files.
5.  Inspect in Blender or a GLTF viewer.
6.  Correct scale, orientation, origin and materials.
7.  Remove unnecessary geometry.
8.  Optimise and export GLB.
9.  Integrate into the correct scene group.
10. Test performance and record attribution.

If automated Sketchfab discovery/download is not supported by available
credentials, use legal manual downloads and continue. Do not block the
entire project on API access.

## Phase 5 --- Coordinate system and model organisation

Use one consistent coordinate system: - Three.js Y axis is up. - Prefer
one world unit = one metre when source dimensions support it. -
Establish one building origin and orientation. - Align all seven floors
to the same footprint and orientation. - Store floor elevations in a
central configuration. - Document any provisional scale calibration. -
Never independently scale or rotate floors to make them appear aligned.

Use stable floor IDs: - `ground` - `floor-1` - `floor-2` - `floor-3` -
`floor-4` - `floor-5` - `floor-6`

Keep independent scene groups for: - Exterior shell. - Each floor. -
Roof. - Stairs and vertical connectors. - Landscape. - Imported props. -
Navigation overlays. - Room markers and labels.

## Phase 6 --- Navigation system

Implement navigation independently from visual meshes.

Use a manually validated corridor waypoint graph for the MVP.

### Graph data

-   Corridor junctions and waypoints are nodes.
-   Walkable corridor segments are edges.
-   Room doors are destination nodes.
-   Staircase landings connect floors.
-   Lift landings connect floors only when verified.
-   Building entrances and exits are graph nodes.

Every node must have: - Stable ID. - Floor ID. - World-space position. -
Node type. - Source evidence or confidence note.

Every edge must have: - Stable ID. - Start and end node. - Distance or
routing weight. - Connection type. - Accessibility properties.

### Routing behaviour

-   Search by room number, room name or facility.
-   Resolve the destination to its entrance node.
-   Calculate a route with Dijkstra or A\*.
-   Draw the route along validated walkable corridors.
-   Highlight staircase/lift transitions.
-   Show floor-change instructions.
-   Focus the camera on the destination.
-   Never route through walls or room interiors.
-   Show a useful error when a destination is not connected.

Do not rely on a pathfinding library to generate the navigation graph
automatically. If using `three-pathfinding`, create and validate a
separate navmesh first.

## Phase 7 --- Application and future chatbot integration

Build with: - Next.js. - JavaScript. - Three.js. - React Three Fiber. -
Drei. - GSAP for transitions. - Other external libraries when they
provide a clear technical benefit.

Keep the 3D scene, location data, navigation services and React
interface separate.

Expose service functions that can later be called by a chatbot:

``` js
searchLocations(query)
getLocationById(id)
getRoomDetails(locationId)
getFloor(floorId)
getNavigationRoute(fromId, toId, options)
focusLocation(locationId)
setActiveFloor(floorId)
```

The chatbot must use these functions. It must not directly manipulate
Three.js meshes or invent locations.

## Phase 8 --- Required user experience

Implement: - Isometric/orbit campus view. - Pan, zoom and rotate. -
Building selection. - Exterior-to-building transition. - Ground through
sixth floor selection. - Floor isolation. - Exploded floors / cutaway
mode. - Searchable room and facility destinations. - Clickable room
entrance markers. - Location information panel. - Indoor route
rendering. - Staircase and floor transition highlighting. - Camera focus
on selected destinations. - Reset camera. - Responsive interface.

First-person corridor walking may be added after the graph and collision
geometry are correct. Do not sacrifice accurate navigation to build a
flashy first-person demo.

## Phase 9 --- Technical quality and performance

-   Use GLB/GLTF for runtime models.
-   Use shared materials and instancing for repeated props.
-   Compress geometry and textures where suitable.
-   Lazy-load floors or secondary assets where beneficial.
-   Keep collision geometry separate from visual geometry.
-   Avoid excessive real-time shadows and post-processing.
-   Dispose of unused geometries, materials and textures.
-   Use client-only loading for WebGL components.
-   Handle WebGL failure and loading errors.
-   Test on a normal laptop with integrated graphics.
-   Check console errors, missing assets and frame rate.
-   Avoid putting high-frequency animation state in broad React state.

## Recommended code organisation

Adapt this to the existing repository rather than replacing working
project structure.

``` text
src/
  app/
    campus/
      page.js
  components/
    scene/
      CampusCanvas.jsx
      CampusScene.jsx
      ExteriorModel.jsx
      BuildingModel.jsx
      FloorGroup.jsx
      RoomEntrance.jsx
      CameraRig.jsx
    interface/
      SearchPanel.jsx
      FloorSelector.jsx
      LocationPanel.jsx
      RouteOverlay.jsx
  features/
    campus/
      data/
        buildings.json
        floors.json
        locations.json
        navigation-graph.json
      services/
        locationService.js
        navigationService.js
      utils/
        coordinates.js
        planCalibration.js
  lib/
    three/
      loaders.js
      materials.js
      performance.js
public/
  models/
    campus/
    props/
  textures/
    exterior/
    interior/
    landscape/
  plans/
  videos/
docs/
  requirements-from-user.md
  source-register.md
  model-assumptions.md
  coordinate-system.md
  asset-register.md
```

## Libraries to evaluate

Use compatible versions and inspect existing dependencies before
installing.

  Library                         Purpose
  ------------------------------- ----------------------------------------------------
  `three`                         3D engine
  `@react-three/fiber`            React renderer
  `@react-three/drei`             Controls, loaders, labels and helpers
  `gsap`                          Camera and floor transitions
  `three-pathfinding`             Optional navmesh pathfinding
  `@react-three/postprocessing`   Optional visual effects
  `leva`                          Developer scene controls
  `gltf-transform`                GLB optimisation
  `meshoptimizer`                 Geometry compression
  Blender                         Geometry construction, tracing, cleanup and export

Useful documentation: - https://r3f.docs.pmnd.rs/ -
https://drei.docs.pmnd.rs/ - https://threejs.org/docs/ -
https://threejs.org/docs/#examples/en/loaders/GLTFLoader -
https://github.com/donmccurdy/three-pathfinding -
https://gltf-transform.dev/

## Milestones

### M0 --- Audit and requirements

-   Inspect repository and supplied files.
-   Create requirements-from-user.md.
-   Create source register and model assumptions.
-   Identify what can be reconstructed without further input.
-   Continue with unblocked work.

### M1 --- Architectural tracing

-   Extract all seven floor plans.
-   Trace floor outlines, corridors, staircases and entrances.
-   Establish common scale and orientation.
-   Produce a reviewable 2D trace for each floor.

### M2 --- Building blockout

-   Construct actual building footprint and exterior shell.
-   Build aligned floor slabs and corridor geometry.
-   Add staircases, doors and room entrances.
-   Keep all geometry modular.

### M3 --- Asset integration

-   Find and import permitted Sketchfab/Poly Haven/ambientCG/Kenney
    assets.
-   Apply video-informed materials.
-   Optimise and credit all imported assets.

### M4 --- Interactive scene

-   Add orbit camera, floor selector, cutaway and room selection.
-   Add room labels and destination details.

### M5 --- Navigation

-   Build and validate the corridor graph.
-   Add room search and route rendering.
-   Add multi-floor transitions.

### M6 --- QA and chatbot readiness

-   Test alignment, scale, navigation and performance.
-   Fix visual and interaction defects.
-   Stabilise location and navigation service APIs.

## Required progress reporting

At the end of each milestone, report: 1. What was actually implemented.
2. Files created or changed. 3. Assets imported and their licenses. 4.
What was tested. 5. What remains incomplete. 6. Any specific information
still required from the user.

Do not report a feature as complete merely because a placeholder or
static screenshot exists.

## Definition of done

The MVP is complete when: - The actual building is recognisable from its
plans and video references. - All seven floors align correctly. -
Exterior and corridor circulation are represented. - No classroom or lab
interiors are required. - Room entrances can be selected and searched. -
Routes follow connected corridors and verified vertical connectors. -
Floor transitions and destination focus work. - Imported assets are
legally usable and credited. - The application runs reliably on an
ordinary laptop. - Navigation and location services are ready for future
chatbot integration.

## Final instruction

Start now by auditing the repository and source assets. Create
`docs/requirements-from-user.md` to tell the user precisely what
additional inputs are required, if any.

Then independently trace the architectural plans, construct the real
building geometry, source and integrate suitable permitted Sketchfab
assets, and implement the working scene.

Do not stop at planning. Do not ask the user to create the model. Do not
replace the actual college building with a generic asset. Continue with
all work that can be completed from the available evidence, and clearly
mark assumptions where the source material is insufficient.
