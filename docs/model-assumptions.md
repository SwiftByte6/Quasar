# Model Assumptions & Calibration Notes

1. **Floor Count Discrepancy (Resolved)**:
   - Page 1 of `AICTE Architect Plan.pdf` certifies *"Ground + 6th floors"*.
   - Page 2's Area Statement table header reads *"Ground + 5 Upper Floors"*, likely left over from an older template.
   - Pages 5–6 list 6th-floor rooms (601–604) and Page 13 is the complete signed **Sixth Floor Plan** (601–616).
   - **Decision**: Model all **7 floors** (`ground`, `floor-1`, `floor-2`, `floor-3`, `floor-4`, `floor-5`, `floor-6`).

2. **Horizontal Scale Calibration (High Confidence)**:
   - Calibrated directly from Page 13 (`floor-6.jpg`, `3784×2376 px`) using printed metric dimensions:
     - Room 612 (`10.47 m × 12.87 m`): `378 px / 10.47 m = 36.10 px/m`, `464 px / 12.87 m = 36.05 px/m`.
     - Room 613 (`5.16 m × 12.79 m`): `186 px / 5.16 m = 36.05 px/m`.
     - Room 614 (`5.13 m × 13.05 m`): `186 px / 5.13 m = 36.26 px/m`.
   - Common scale adopted: **`~36.1 px/m`** (`~0.0277 m/px` on `floor-6.jpg`).

3. **Vertical Scale / Floor-to-Floor Height (Provisional)**:
   - No section/elevation sheet is present in the PDF.
   - **Provisional Assumption**: **`3.6 m` floor-to-floor height** (slab thickness `0.28 m`, clear floor height `3.32 m`), giving:
     - `ground`: `y = 0.0 m`
     - `floor-1`: `y = 3.6 m`
     - `floor-2`: `y = 7.2 m`
     - `floor-3`: `y = 10.8 m`
     - `floor-4`: `y = 14.4 m`
     - `floor-5`: `y = 18.0 m`
     - `floor-6`: `y = 21.6 m`
     - Roof slab: `y = 25.2 m`, parapet top: `y = 26.3 m`.

4. **Wing Orientation & Angle (Derived from Plan)**:
   - The building consists of three connected wings forming the distinctive angled C/Z footprint:
     - **B-Wing** (west/left): oriented horizontally along +X (`length ≈ 24.5 m`, `depth ≈ 13.2 m`), with Workshop 001 on ground floor and classrooms/labs above.
     - **Middle / Connecting Wing** (center): rotated **`32°` CCW** from +X (going NE from B-Wing junction toward A-Wing junction), enclosing the south **Open-To-Sky courtyard**, containing the main labs/classrooms on the north side and a smaller lower block (Exam Section 003 / Tutorial 004 / HOD 104–404 / Labs 105–305 / Boys Common Room 603-604) on the south side.
     - **A-Wing** (east/right): oriented horizontally along +X (`length ≈ 38.3 m`, `depth ≈ 15.1 m`), featuring the single-loaded **front corridor** (`~2.05 m` wide) overlooking the front lawn (`+Z` direction).

5. **Vertical Connectors**:
   - **3 primary staircases** confirmed on every floor plan:
     1. `stair-b-west` — B-Wing north-west end near toilets and 001/101/201/301.
     2. `stair-b-junction` — B-Wing / Middle-Wing bend near 003/104/204/304.
     3. `stair-a-main` — A-Wing west junction directly adjacent to the **2 lifts** and protruding ventilation-grille core visible in exterior photos.
   - **1 secondary external MS staircase** (`stair-a-east`) shown on A-Wing far-east back facade (marked *"proposed"* on upper plans). Included visually as a steel stair core; marked secondary in routing.
   - **2 lifts** (`lift-1`, `lift-2`) verified on all 7 plans adjacent to `stair-a-main`.

6. **Room Interiors (Intentionally Omitted)**:
   - Per project brief (`campus-3d-builder-agent.md`), classroom, lab, studio, and office interiors are **not modeled**. Each room is represented as a clean architectural volume with an exterior door/entrance frame and clickable navigation marker facing the corridor.
