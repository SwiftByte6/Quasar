import json

floors = json.load(open("features/campus/data/floors.json"))
locs = json.load(open("features/campus/data/locations.json"))
g = json.load(open("features/campus/data/navigation-graph.json"))
b = json.load(open("features/campus/data/buildings.json"))[0]

print("=== FLOOR-BY-FLOOR AUDIT (AICTE Architect Plan.pdf) ===")
total_rooms = 0
total_area = 0.0
for fl in floors:
    fl_locs = [l for l in locs if l["floorId"] == fl["id"] and not l.get("isVirtual")]
    area = sum(l["areaSqm"] for l in fl_locs)
    total_rooms += len(fl_locs)
    total_area += area
    wings = ",".join(sorted(set(l["wing"] for l in fl_locs)))
    ids = ", ".join(l["roomNumber"] for l in fl_locs)
    print(f"{fl['label']:13s} | {len(fl_locs):2d} rooms | {area:6.1f} m² | Wings: {wings} | {ids}")

print(f"\nTOTAL: {total_rooms} rooms ({total_area:.1f} m² mapped) | {len(floors)} floors | {len(g['nodes'])} nav nodes | {len(g['edges'])} nav edges | {len(b['verticalConnectors'])} vertical connectors")
