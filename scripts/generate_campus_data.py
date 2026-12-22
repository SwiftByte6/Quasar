import json
import math
import os

# Coordinate system:
# 1 unit = 1 metre, Three.js Y-up
# +X = East (toward A-Wing right), +Z = South (front lawn / camera)
# Origin (0, 0) near building centroid

FLOOR_HEIGHT = 3.6
EXPLODED_STEP = 7.0

FLOORS = [
    {"id": "ground",  "level": 0, "shortLabel": "G", "label": "Ground Floor", "elevation": 0.0,  "explodedOffset": 0.0},
    {"id": "floor-1", "level": 1, "shortLabel": "1", "label": "First Floor",  "elevation": 3.6,  "explodedOffset": 7.0},
    {"id": "floor-2", "level": 2, "shortLabel": "2", "label": "Second Floor", "elevation": 7.2,  "explodedOffset": 14.0},
    {"id": "floor-3", "level": 3, "shortLabel": "3", "label": "Third Floor",  "elevation": 10.8, "explodedOffset": 21.0},
    {"id": "floor-4", "level": 4, "shortLabel": "4", "label": "Fourth Floor", "elevation": 14.4, "explodedOffset": 28.0},
    {"id": "floor-5", "level": 5, "shortLabel": "5", "label": "Fifth Floor",  "elevation": 18.0, "explodedOffset": 35.0},
    {"id": "floor-6", "level": 6, "shortLabel": "6", "label": "Sixth Floor",  "elevation": 21.6, "explodedOffset": 42.0},
]

# Wing angle: Middle wing runs NE at 31 degrees CCW in plan (x right, z down -> angle -31 deg in XZ)
MID_ANGLE = -math.radians(31.0)
COS_M = math.cos(MID_ANGLE)
SIN_M = math.sin(MID_ANGLE)

def mid_local_to_world(u, v, origin_x=-20.5, origin_z=2.5):
    """u runs NE along middle wing (0..30m), v runs SE perpendicular (positive toward courtyard)."""
    return (
        round(origin_x + u * COS_M - v * SIN_M, 2),
        round(origin_z + u * SIN_M + v * COS_M, 2),
    )

# Exact calibrated footprints (metres) derived from ground-grid.jpg & floor-6-grid.jpg (~36.1 px/m)
# B-Wing (West horizontal block)
B_WING = {"x": -29.5, "z": 13.5, "w": 22.0, "d": 9.2, "rotY": 0.0, "corridorSide": "north"}

# Middle Wing North Block (main spine: labs/classrooms + south courtyard corridor)
# Anchored so west end meets B-Wing NW stair and east end meets A-Wing lift core
MID_ORIGIN = (-22.0, 4.0)
MID_NORTH_ROOMS = {"origin": MID_ORIGIN, "uStart": 0.0, "uLen": 27.0, "vCenter": -4.6, "d": 8.6, "angle": MID_ANGLE}
MID_CORRIDOR    = {"origin": MID_ORIGIN, "uStart": -1.5, "uLen": 31.0, "vCenter": 0.9, "d": 2.3, "angle": MID_ANGLE}

# Middle Wing South Block (across courtyard: 003/004, 105, 205, 305, 405, 504, 603-604)
MID_SOUTH_ORIGIN = (-14.5, 16.0)
MID_SOUTH_BLOCK  = {"origin": MID_SOUTH_ORIGIN, "uStart": 0.0, "uLen": 13.5, "vCenter": -3.2, "d": 7.6, "angle": MID_ANGLE}

# A-Wing (East horizontal block — iconic long front facade with red signage)
A_WING_ROOMS    = {"x": 27.5, "z": -1.0, "w": 32.0, "d": 11.8, "rotY": 0.0}
A_WING_CORRIDOR = {"x": 27.5, "z": 6.05, "w": 32.0, "d": 2.3,  "rotY": 0.0}

# Central Junction / Core (Stair A-Main, 2 Lifts, Toilet/Lobby)
CORE_HUB = {"x": 6.8, "z": -1.8, "w": 11.5, "d": 11.0, "rotY": 0.0}

# Verified vertical connectors (present on all 7 floors)
VERTICAL_CONNECTORS = [
    {"id": "stair-b-west",     "type": "stair", "label": "B-Wing West Staircase",     "x": -27.2, "z": 5.2,   "w": 3.4, "d": 4.4, "rotY": -MID_ANGLE, "accessible": False, "evidence": "PDF-P7..P13"},
    {"id": "stair-b-junction", "type": "stair", "label": "B-Wing Junction Staircase", "x": -18.0, "z": 10.2,  "w": 2.4, "d": 3.0, "rotY": round(math.pi, 4), "accessible": False, "evidence": "PDF-P7..P13"},
    {"id": "stair-a-main",     "type": "stair", "label": "A-Wing Main Staircase",     "x": 9.8,   "z": -3.8,  "w": 3.8, "d": 5.2, "rotY": 0.0,        "accessible": False, "evidence": "PDF-P7..P13"},
    {"id": "lift-core",        "type": "lift",  "label": "Main Elevators (2 Lifts)",  "x": 3.6,   "z": -0.2,  "w": 3.2, "d": 2.6, "rotY": -MID_ANGLE, "accessible": True,  "evidence": "PDF-P7..P13"},
    {"id": "stair-a-east",     "type": "stair", "label": "A-Wing East MS Staircase",  "x": 31.8,  "z": -9.0,  "w": 3.4, "d": 3.8, "rotY": 0.0,        "accessible": False, "evidence": "PDF-P13 (secondary/external)"},
]

# Complete room inventory from AICTE Architect Plan PDF pages 3-13
FLOOR_ROOMS = {
    "ground": [
        # B-Wing
        {"id": "001",   "name": "Workshop",                  "type": "Workshop",    "area": 200.0, "wing": "B", "zone": "b", "u": 0.50, "frac": 0.90},
        # Middle South
        {"id": "003",   "name": "Exam Section",              "type": "Admin",       "area": 48.0,  "wing": "B", "zone": "ms", "u": 0.28, "frac": 0.52},
        {"id": "004",   "name": "Tutorial Room",             "type": "Tutorial",    "area": 33.0,  "wing": "B", "zone": "ms", "u": 0.76, "frac": 0.44},
        # Middle North
        {"id": "002",   "name": "Central Stores",            "type": "Admin",       "area": 30.0,  "wing": "B", "zone": "mn", "u": 0.14, "frac": 0.18},
        {"id": "005",   "name": "Laboratory 005",            "type": "Laboratory",  "area": 84.0,  "wing": "B", "zone": "mn", "u": 0.36, "frac": 0.24},
        {"id": "006-A", "name": "Language Lab",              "type": "Laboratory",  "area": 35.0,  "wing": "B", "zone": "mn", "u": 0.56, "frac": 0.16},
        {"id": "006-B", "name": "Canteen & Kitchen",         "type": "Amenity",     "area": 133.0, "wing": "B", "zone": "mn", "u": 0.82, "frac": 0.34},
        # Core
        {"id": "009-A", "name": "Boys Common Room",          "type": "Amenity",     "area": 34.0,  "wing": "A", "zone": "core", "dx": -1.5, "dz": -3.2},
        # A-Wing
        {"id": "010",   "name": "Principal Office & PA",     "type": "Admin",       "area": 40.0,  "wing": "A", "zone": "a", "u": 0.10, "frac": 0.18},
        {"id": "011",   "name": "Admin Cabin",               "type": "Admin",       "area": 22.0,  "wing": "A", "zone": "a", "u": 0.24, "frac": 0.11},
        {"id": "012",   "name": "Administration Office",     "type": "Admin",       "area": 26.0,  "wing": "A", "zone": "a", "u": 0.35, "frac": 0.11},
        {"id": "013",   "name": "Registrar Cabin",           "type": "Admin",       "area": 20.0,  "wing": "A", "zone": "a", "u": 0.45, "frac": 0.10},
        {"id": "014",   "name": "Accounts Office",           "type": "Admin",       "area": 25.0,  "wing": "A", "zone": "a", "u": 0.55, "frac": 0.10},
        {"id": "015",   "name": "Board Room",                "type": "Admin",       "area": 50.0,  "wing": "A", "zone": "a", "u": 0.65, "frac": 0.12},
        {"id": "016",   "name": "Reception & Waiting Area",  "type": "Entrance",    "area": 32.0,  "wing": "A", "zone": "a", "u": 0.75, "frac": 0.10},
        {"id": "018",   "name": "First Aid Room",            "type": "Amenity",     "area": 10.0,  "wing": "A", "zone": "a", "u": 0.82, "frac": 0.06},
        {"id": "019",   "name": "Computer Centre",           "type": "Laboratory",  "area": 152.0, "wing": "A", "zone": "a", "u": 0.92, "frac": 0.16},
    ],
    "floor-1": [
        {"id": "101",   "name": "Laboratory 101",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "b", "u": 0.18, "frac": 0.32},
        {"id": "102",   "name": "Laboratory 102",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "b", "u": 0.50, "frac": 0.32},
        {"id": "103",   "name": "Laboratory 103",            "type": "Laboratory",  "area": 69.0,  "wing": "B", "zone": "b", "u": 0.82, "frac": 0.32},
        {"id": "104",   "name": "HOD & Dept. Office",        "type": "Admin",       "area": 20.0,  "wing": "B", "zone": "ms", "u": 0.22, "frac": 0.36},
        {"id": "105",   "name": "Laboratory 105",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "ms", "u": 0.68, "frac": 0.58},
        {"id": "106",   "name": "Faculty Room 106",          "type": "Admin",       "area": 20.0,  "wing": "B", "zone": "mn", "u": 0.14, "frac": 0.16},
        {"id": "106-A", "name": "Server / Maintenance Room", "type": "Admin",       "area": 12.0,  "wing": "B", "zone": "mn", "u": 0.27, "frac": 0.10},
        {"id": "107",   "name": "Laboratory 107",            "type": "Laboratory",  "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.44, "frac": 0.24},
        {"id": "108",   "name": "Laboratory 108",            "type": "Laboratory",  "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.67, "frac": 0.24},
        {"id": "109",   "name": "Laboratory 109",            "type": "Laboratory",  "area": 70.0,  "wing": "B", "zone": "mn", "u": 0.89, "frac": 0.22},
        {"id": "111",   "name": "Faculty Room 111",          "type": "Admin",       "area": 45.0,  "wing": "A", "zone": "core", "dx": -1.2, "dz": 1.6},
        {"id": "112",   "name": "Laboratory 112",            "type": "Laboratory",  "area": 66.0,  "wing": "A", "zone": "a", "u": 0.18, "frac": 0.30},
        {"id": "113",   "name": "Library & Reading Room",    "type": "Library",     "area": 404.0, "wing": "A", "zone": "a", "u": 0.67, "frac": 0.66},
    ],
    "floor-2": [
        {"id": "201",   "name": "Laboratory 201",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "b", "u": 0.18, "frac": 0.32},
        {"id": "202",   "name": "Classroom 202",             "type": "Classroom",   "area": 67.0,  "wing": "B", "zone": "b", "u": 0.50, "frac": 0.32},
        {"id": "203",   "name": "Classroom 203",             "type": "Classroom",   "area": 67.0,  "wing": "B", "zone": "b", "u": 0.82, "frac": 0.32},
        {"id": "204",   "name": "HOD & Dept. Office",        "type": "Admin",       "area": 20.0,  "wing": "B", "zone": "ms", "u": 0.22, "frac": 0.36},
        {"id": "205",   "name": "Laboratory 205",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "ms", "u": 0.68, "frac": 0.58},
        {"id": "203-A", "name": "Faculty / Girls Common",    "type": "Admin",       "area": 39.3,  "wing": "B", "zone": "mn", "u": 0.16, "frac": 0.20},
        {"id": "206",   "name": "Mechanics Laboratory",      "type": "Laboratory",  "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.38, "frac": 0.24},
        {"id": "207",   "name": "Physics Laboratory",        "type": "Laboratory",  "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.62, "frac": 0.24},
        {"id": "208",   "name": "Classroom 208",             "type": "Classroom",   "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.86, "frac": 0.24},
        {"id": "210",   "name": "Faculty Room 210",          "type": "Admin",       "area": 45.0,  "wing": "A", "zone": "core", "dx": -1.2, "dz": 1.6},
        {"id": "211",   "name": "Classroom 211",             "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.10, "frac": 0.16},
        {"id": "212",   "name": "Classroom 212",             "type": "Classroom",   "area": 67.0,  "wing": "A", "zone": "a", "u": 0.26, "frac": 0.16},
        {"id": "213",   "name": "Classroom 213",             "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.42, "frac": 0.16},
        {"id": "214",   "name": "Classroom 214",             "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.58, "frac": 0.16},
        {"id": "215",   "name": "Placement Office",          "type": "Admin",       "area": 54.0,  "wing": "A", "zone": "a", "u": 0.72, "frac": 0.12},
        {"id": "216",   "name": "Seminar Hall",              "type": "Seminar",     "area": 146.0, "wing": "A", "zone": "a", "u": 0.89, "frac": 0.22},
    ],
    "floor-3": [
        {"id": "301",   "name": "Laboratory 301",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "b", "u": 0.18, "frac": 0.32},
        {"id": "302",   "name": "Laboratory 302",            "type": "Laboratory",  "area": 67.0,  "wing": "B", "zone": "b", "u": 0.50, "frac": 0.32},
        {"id": "303",   "name": "Laboratory 303",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "b", "u": 0.82, "frac": 0.32},
        {"id": "304",   "name": "HOD & Dept. Office",        "type": "Admin",       "area": 20.0,  "wing": "B", "zone": "ms", "u": 0.22, "frac": 0.36},
        {"id": "305",   "name": "Laboratory 305",            "type": "Laboratory",  "area": 66.0,  "wing": "B", "zone": "ms", "u": 0.68, "frac": 0.58},
        {"id": "303-A", "name": "Tutorial Room 303-A",       "type": "Tutorial",    "area": 37.6,  "wing": "B", "zone": "mn", "u": 0.16, "frac": 0.20},
        {"id": "306",   "name": "Laboratory 306",            "type": "Laboratory",  "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.38, "frac": 0.24},
        {"id": "307",   "name": "Laboratory 307",            "type": "Laboratory",  "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.62, "frac": 0.24},
        {"id": "308",   "name": "Classroom 308",             "type": "Classroom",   "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.86, "frac": 0.24},
        {"id": "310",   "name": "Office All Inclusive",      "type": "Admin",       "area": 45.0,  "wing": "A", "zone": "core", "dx": -1.2, "dz": 1.6},
        {"id": "311",   "name": "Classroom 311",             "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.10, "frac": 0.16},
        {"id": "312",   "name": "Classroom 312",             "type": "Classroom",   "area": 67.0,  "wing": "A", "zone": "a", "u": 0.26, "frac": 0.16},
        {"id": "313",   "name": "Classroom 313",             "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.42, "frac": 0.16},
        {"id": "314",   "name": "Workshop / Studio 314",     "type": "Studio",      "area": 66.0,  "wing": "A", "zone": "a", "u": 0.58, "frac": 0.16},
        {"id": "315",   "name": "Girls Common Room",         "type": "Amenity",     "area": 64.0,  "wing": "A", "zone": "a", "u": 0.74, "frac": 0.14},
        {"id": "316",   "name": "Laboratory 316",            "type": "Laboratory",  "area": 68.0,  "wing": "A", "zone": "a", "u": 0.88, "frac": 0.12},
        {"id": "317",   "name": "Laboratory 317",            "type": "Laboratory",  "area": 68.0,  "wing": "A", "zone": "a", "u": 0.96, "frac": 0.10},
    ],
    "floor-4": [
        {"id": "401",   "name": "Laboratory 401",            "type": "Laboratory",  "area": 67.0,  "wing": "B", "zone": "b", "u": 0.20, "frac": 0.34},
        {"id": "402-403","name": "Drawing Hall (402 & 403)", "type": "Studio",      "area": 135.0, "wing": "B", "zone": "b", "u": 0.68, "frac": 0.62},
        {"id": "404",   "name": "HOD & Dept. Office",        "type": "Admin",       "area": 23.0,  "wing": "B", "zone": "ms", "u": 0.22, "frac": 0.36},
        {"id": "405",   "name": "Workshop / Studio 405",     "type": "Studio",      "area": 66.0,  "wing": "B", "zone": "ms", "u": 0.68, "frac": 0.58},
        {"id": "403-A", "name": "Tutorial / Faculty Room",   "type": "Tutorial",    "area": 37.6,  "wing": "B", "zone": "mn", "u": 0.14, "frac": 0.18},
        {"id": "406-A", "name": "Language Lab 406-A",        "type": "Laboratory",  "area": 33.0,  "wing": "B", "zone": "mn", "u": 0.30, "frac": 0.14},
        {"id": "406-B", "name": "Tutorial Room 406-B",       "type": "Tutorial",    "area": 33.0,  "wing": "B", "zone": "mn", "u": 0.44, "frac": 0.14},
        {"id": "407",   "name": "Laboratory 407",            "type": "Laboratory",  "area": 70.0,  "wing": "B", "zone": "mn", "u": 0.64, "frac": 0.24},
        {"id": "408",   "name": "Classroom 408",             "type": "Classroom",   "area": 70.0,  "wing": "B", "zone": "mn", "u": 0.87, "frac": 0.22},
        {"id": "410",   "name": "Faculty Room 410",          "type": "Admin",       "area": 45.0,  "wing": "A", "zone": "core", "dx": -1.2, "dz": 1.6},
        {"id": "411-412","name": "Studio / Display Room",    "type": "Studio",      "area": 133.0, "wing": "A", "zone": "a", "u": 0.18, "frac": 0.32},
        {"id": "413",   "name": "Applied Art Classroom",     "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.42, "frac": 0.14},
        {"id": "414",   "name": "Fine Art Classroom",        "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.56, "frac": 0.14},
        {"id": "415",   "name": "Craft Center",              "type": "Studio",      "area": 66.0,  "wing": "A", "zone": "a", "u": 0.70, "frac": 0.14},
        {"id": "416",   "name": "Workshop / Studio 416",     "type": "Studio",      "area": 68.0,  "wing": "A", "zone": "a", "u": 0.83, "frac": 0.13},
        {"id": "417",   "name": "Fine Art Classroom 417",    "type": "Classroom",   "area": 68.0,  "wing": "A", "zone": "a", "u": 0.94, "frac": 0.13},
    ],
    "floor-5": [
        {"id": "507",   "name": "Workshop / Studio 507",     "type": "Studio",      "area": 67.0,  "wing": "B", "zone": "b", "u": 0.18, "frac": 0.32},
        {"id": "502",   "name": "Applied Art Classroom 502", "type": "Classroom",   "area": 67.0,  "wing": "B", "zone": "b", "u": 0.50, "frac": 0.32},
        {"id": "503",   "name": "Applied Art Classroom 503", "type": "Classroom",   "area": 67.0,  "wing": "B", "zone": "b", "u": 0.82, "frac": 0.32},
        {"id": "504",   "name": "Common Workshop / Studio",  "type": "Studio",      "area": 89.7,  "wing": "B", "zone": "ms", "u": 0.52, "frac": 0.90},
        {"id": "505",   "name": "Tutorial Room 505",         "type": "Tutorial",    "area": 34.0,  "wing": "B", "zone": "mn", "u": 0.16, "frac": 0.20},
        {"id": "506",   "name": "Workshop / Studio 506",     "type": "Studio",      "area": 69.0,  "wing": "B", "zone": "mn", "u": 0.38, "frac": 0.24},
        {"id": "501",   "name": "Applied Art Classroom 501", "type": "Classroom",   "area": 67.0,  "wing": "B", "zone": "mn", "u": 0.62, "frac": 0.24},
        {"id": "508",   "name": "Applied Art Classroom 508", "type": "Classroom",   "area": 71.0,  "wing": "B", "zone": "mn", "u": 0.86, "frac": 0.24},
        {"id": "509",   "name": "Office All Inclusive",      "type": "Admin",       "area": 45.0,  "wing": "A", "zone": "core", "dx": -1.2, "dz": 1.6},
        {"id": "510",   "name": "Applied Art Classroom 510", "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.11, "frac": 0.16},
        {"id": "511",   "name": "Applied Art Classroom 511", "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.28, "frac": 0.16},
        {"id": "512",   "name": "Applied Art Classroom 512", "type": "Classroom",   "area": 67.0,  "wing": "A", "zone": "a", "u": 0.45, "frac": 0.16},
        {"id": "513",   "name": "Classroom 513",             "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.61, "frac": 0.16},
        {"id": "514",   "name": "Department Office 514",     "type": "Admin",       "area": 40.0,  "wing": "A", "zone": "a", "u": 0.75, "frac": 0.12},
        {"id": "515",   "name": "Applied Art Studio 515",    "type": "Studio",      "area": 70.6,  "wing": "A", "zone": "a", "u": 0.86, "frac": 0.12},
        {"id": "516",   "name": "Fine Art Painting Studio",  "type": "Studio",      "area": 70.6,  "wing": "A", "zone": "a", "u": 0.95, "frac": 0.10},
    ],
    "floor-6": [
        {"id": "601",   "name": "Classroom 601",             "type": "Classroom",   "area": 66.4,  "wing": "B", "zone": "b", "u": 0.22, "frac": 0.36},
        {"id": "602",   "name": "Seminar Hall 602",          "type": "Seminar",     "area": 132.8, "wing": "B", "zone": "b", "u": 0.69, "frac": 0.60},
        {"id": "603-604","name": "Boys Common Room",         "type": "Amenity",     "area": 89.7,  "wing": "B", "zone": "ms", "u": 0.50, "frac": 0.92},
        {"id": "602-A", "name": "Tutorial Room 602-A",       "type": "Tutorial",    "area": 40.5,  "wing": "B", "zone": "mn", "u": 0.12, "frac": 0.16},
        {"id": "605",   "name": "Tutorial Room 605",         "type": "Tutorial",    "area": 33.2,  "wing": "B", "zone": "mn", "u": 0.27, "frac": 0.13},
        {"id": "606",   "name": "Language Room 606",         "type": "Classroom",   "area": 33.2,  "wing": "B", "zone": "mn", "u": 0.40, "frac": 0.13},
        {"id": "607",   "name": "Computer Centre 607",       "type": "Laboratory",  "area": 35.3,  "wing": "B", "zone": "mn", "u": 0.54, "frac": 0.14},
        {"id": "608",   "name": "Staff Lounge 608",          "type": "Amenity",     "area": 35.3,  "wing": "B", "zone": "mn", "u": 0.68, "frac": 0.14},
        {"id": "609",   "name": "Classroom 609",             "type": "Classroom",   "area": 69.2,  "wing": "B", "zone": "mn", "u": 0.87, "frac": 0.24},
        {"id": "611",   "name": "Law Office 611",            "type": "Admin",       "area": 45.0,  "wing": "A", "zone": "core", "dx": -1.2, "dz": 1.6},
        {"id": "612",   "name": "Classroom 612",             "type": "Classroom",   "area": 132.8, "wing": "A", "zone": "a", "u": 0.18, "frac": 0.30},
        {"id": "613",   "name": "Classroom 613",             "type": "Classroom",   "area": 66.0,  "wing": "A", "zone": "a", "u": 0.42, "frac": 0.16},
        {"id": "614",   "name": "Classroom 614",             "type": "Classroom",   "area": 67.0,  "wing": "A", "zone": "a", "u": 0.58, "frac": 0.16},
        {"id": "615",   "name": "Principal Cabin 615",       "type": "Admin",       "area": 29.5,  "wing": "A", "zone": "a", "u": 0.72, "frac": 0.12},
        {"id": "616",   "name": "Library & Digital Library", "type": "Library",     "area": 151.0, "wing": "A", "zone": "a", "u": 0.89, "frac": 0.22},
    ],
}

def room_geometry(r):
    ztype = r["zone"]
    if ztype == "b":
        w = max(2.8, B_WING["w"] * r["frac"] - 0.15)
        d = B_WING["d"]
        cx = (B_WING["x"] - B_WING["w"] / 2) + B_WING["w"] * r["u"]
        cz = B_WING["z"]
        door_x, door_z = cx, cz - d / 2 - 0.05
        wp_x, wp_z = cx, cz - d / 2 - 1.25
        return (round(cx, 2), round(cz, 2), round(w, 2), round(d, 2), 0.0,
                round(door_x, 2), round(door_z, 2), round(wp_x, 2), round(wp_z, 2))
    if ztype == "a":
        w = max(2.4, A_WING_ROOMS["w"] * r["frac"] - 0.15)
        d = A_WING_ROOMS["d"]
        cx = (A_WING_ROOMS["x"] - A_WING_ROOMS["w"] / 2) + A_WING_ROOMS["w"] * r["u"]
        cz = A_WING_ROOMS["z"]
        door_x, door_z = cx, cz + d / 2 + 0.05
        wp_x, wp_z = cx, cz + d / 2 + 1.2
        return (round(cx, 2), round(cz, 2), round(w, 2), round(d, 2), 0.0,
                round(door_x, 2), round(door_z, 2), round(wp_x, 2), round(wp_z, 2))
    if ztype == "mn":
        u = r["u"] * MID_NORTH_ROOMS["uLen"]
        w = max(2.8, MID_NORTH_ROOMS["uLen"] * r["frac"] - 0.15)
        d = MID_NORTH_ROOMS["d"]
        cx, cz = mid_local_to_world(u, MID_NORTH_ROOMS["vCenter"], *MID_ORIGIN)
        dx, dz = mid_local_to_world(u, MID_NORTH_ROOMS["vCenter"] + d / 2 + 0.05, *MID_ORIGIN)
        wx, wz = mid_local_to_world(u, MID_NORTH_ROOMS["vCenter"] + d / 2 + 1.2, *MID_ORIGIN)
        return (cx, cz, round(w, 2), round(d, 2), round(-MID_ANGLE, 4), dx, dz, wx, wz)
    if ztype == "ms":
        u = r["u"] * MID_SOUTH_BLOCK["uLen"]
        w = max(2.8, MID_SOUTH_BLOCK["uLen"] * r["frac"] - 0.15)
        d = MID_SOUTH_BLOCK["d"]
        cx, cz = mid_local_to_world(u, MID_SOUTH_BLOCK["vCenter"], *MID_SOUTH_ORIGIN)
        dx, dz = mid_local_to_world(u, MID_SOUTH_BLOCK["vCenter"] - d / 2 - 0.05, *MID_SOUTH_ORIGIN)
        wx, wz = mid_local_to_world(u, MID_SOUTH_BLOCK["vCenter"] - d / 2 - 1.2, *MID_SOUTH_ORIGIN)
        return (cx, cz, round(w, 2), round(d, 2), round(-MID_ANGLE, 4), dx, dz, wx, wz)
    # core (north-central bay clear of lift-core at [3.6,-0.2] and stair-a-main at [9.8,-3.8])
    cx = CORE_HUB["x"] - 1.8
    cz = CORE_HUB["z"] - 4.2
    return (round(cx, 2), round(cz, 2), 4.6, 3.8, 0.0, round(cx + 1.6, 2), round(cz + 1.95, 2), round(cx + 1.6, 2), round(cz + 3.0, 2))

locations = []
nodes = []
edges = []

def add_edge(a, b, dist=None, edge_type="corridor", accessible=True):
    eid = f"e-{a}-{b}"
    if dist is None:
        na = next(n for n in nodes if n["id"] == a)
        nb = next(n for n in nodes if n["id"] == b)
        dx = na["position"][0] - nb["position"][0]
        dy = na["position"][1] - nb["position"][1]
        dz = na["position"][2] - nb["position"][2]
        dist = round(math.sqrt(dx * dx + dy * dy + dz * dz), 2)
    edges.append({
        "id": eid,
        "from": a,
        "to": b,
        "distance": dist,
        "type": edge_type,
        "accessible": accessible,
    })

# Build locations & corridor graph per floor
for fi, fl in enumerate(FLOORS):
    fid = fl["id"]
    y = fl["elevation"]

    # Spine corridor waypoints on every floor
    wp_b_west    = f"{fid}-wp-b-west"
    wp_b_mid     = f"{fid}-wp-b-mid"
    wp_b_junc    = f"{fid}-wp-b-junc"
    wp_m_west    = f"{fid}-wp-m-west"
    wp_m_mid     = f"{fid}-wp-m-mid"
    wp_m_east    = f"{fid}-wp-m-east"
    wp_core_west = f"{fid}-wp-core-west"
    wp_core_sw   = f"{fid}-wp-core-sw"
    wp_lift      = f"{fid}-wp-lift"
    wp_core_hub  = f"{fid}-wp-core-hub"
    wp_a_stair   = f"{fid}-wp-a-stair"
    wp_a_west    = f"{fid}-wp-a-west"
    wp_a_mid     = f"{fid}-wp-a-mid"
    wp_a_ent     = f"{fid}-wp-a-entrance"
    wp_a_east    = f"{fid}-wp-a-east"

    m_w = mid_local_to_world(1.0,  0.9, *MID_ORIGIN)
    m_m = mid_local_to_world(13.5, 0.9, *MID_ORIGIN)
    m_e = mid_local_to_world(26.5, 0.9, *MID_ORIGIN)

    spine = [
        (wp_b_west,    (-37.0, y, 7.6),  "corridor"),
        (wp_b_mid,     (-29.0, y, 7.6),  "corridor"),
        (wp_b_junc,    (-18.5, y, 7.6),  "junction"),
        (wp_m_west,    (m_w[0], y, m_w[1]), "corridor"),
        (wp_m_mid,     (m_m[0], y, m_m[1]), "junction"),
        (wp_m_east,    (m_e[0], y, m_e[1]), "corridor"),
        (wp_core_west, (0.5, y, -2.2),   "corridor"),
        (wp_core_sw,   (0.5, y, 2.2),    "corridor"),
        (wp_lift,      (3.6, y, 2.2),    "lift-lobby"),
        (wp_core_hub,  (6.6, y, 2.2),    "corridor"),
        (wp_a_stair,   (9.8, y, 6.05),   "stair-lobby"),
        (wp_a_west,    (13.0, y, 6.05),  "corridor"),
        (wp_a_mid,     (27.5, y, 6.05),  "junction"),
        (wp_a_ent,     (33.5, y, 6.05),  "corridor"),
        (wp_a_east,    (41.5, y, 6.05),  "corridor"),
    ]
    for nid, pos, ntype in spine:
        nodes.append({"id": nid, "floorId": fid, "position": list(pos), "type": ntype, "evidence": f"PDF-P{7+fi}"})

    # Connect spine
    spine_pairs = [
        (wp_b_west, wp_b_mid), (wp_b_mid, wp_b_junc),
        (wp_b_junc, wp_m_west), (wp_m_west, wp_m_mid),
        (wp_m_mid, wp_m_east), (wp_m_east, wp_core_west),
        (wp_core_west, wp_core_sw), (wp_core_sw, wp_lift),
        (wp_lift, wp_core_hub),
        (wp_core_hub, wp_a_stair), (wp_a_stair, wp_a_west),
        (wp_a_west, wp_a_mid), (wp_a_mid, wp_a_ent),
        (wp_a_ent, wp_a_east),
    ]
    for a, b in spine_pairs:
        add_edge(a, b, edge_type="corridor", accessible=True)

    # Vertical connector landing nodes (interior verified stairs & lifts only; stair-a-east is external/proposed)
    for vc in VERTICAL_CONNECTORS:
        if vc["id"] == "stair-a-east":
            continue
        vid = f"{fid}-{vc['id']}"
        nodes.append({"id": vid, "floorId": fid, "position": [vc["x"], y, vc["z"]], "type": vc["type"], "evidence": vc["evidence"]})
        if vc["id"] == "stair-b-west":
            add_edge(vid, wp_b_west, edge_type="corridor", accessible=False)
        elif vc["id"] == "stair-b-junction":
            wp_bj_entry = f"{fid}-wp-b-junc-stair"
            nodes.append({"id": wp_bj_entry, "floorId": fid, "position": [-18.0, y, 7.6], "type": "corridor", "evidence": vc["evidence"]})
            add_edge(wp_b_junc, wp_bj_entry, edge_type="corridor", accessible=False)
            add_edge(wp_bj_entry, vid, edge_type="corridor", accessible=False)
        elif vc["id"] == "stair-a-main":
            add_edge(vid, wp_a_stair, edge_type="corridor", accessible=False)
        elif vc["id"] == "lift-core":
            add_edge(vid, wp_lift, edge_type="corridor", accessible=True)

    # Ground floor main entrance nodes (straight north through open doorway into A-Wing corridor)
    if fid == "ground":
        nodes.append({"id": "main-entrance", "floorId": "ground", "position": [33.5, 0.0, 9.8], "type": "entrance", "evidence": "PHOTO-1 & PHOTO-2"})
        add_edge("main-entrance", wp_a_ent, edge_type="entrance", accessible=True)
        locations.append({
            "id": "main-entrance",
            "roomNumber": "GATE",
            "name": "Main Entrance (A-Wing Porch)",
            "type": "Entrance",
            "floorId": "ground",
            "wing": "A",
            "areaSqm": 0,
            "nodeId": "main-entrance",
            "position": [33.5, 0.0, 8.2],
            "doorPosition": [33.5, 0.0, 7.2],
            "size": [4.0, 2.0],
            "rotY": 0.0,
            "description": "Primary student entrance under the blue canopy facing the campus lawn.",
            "evidence": "PHOTO-1, PHOTO-2",
            "isVirtual": True,
        })

    # Vertical edges to previous floor (interior verified stairs & lifts)
    if fi > 0:
        prev_fid = FLOORS[fi - 1]["id"]
        for vc in VERTICAL_CONNECTORS:
            if vc["id"] == "stair-a-east":
                continue
            a = f"{prev_fid}-{vc['id']}"
            b = f"{fid}-{vc['id']}"
            is_lift = vc["type"] == "lift"
            add_edge(a, b, dist=5.0 if is_lift else 7.2, edge_type=vc["type"], accessible=is_lift)

    # Rooms for this floor
    for r in FLOOR_ROOMS[fid]:
        cx, cz, w, d, rotY, door_x, door_z, wp_x, wp_z = room_geometry(r)
        loc_id = f"room-{r['id'].lower()}"
        node_id = f"{fid}-door-{r['id'].lower()}"

        nodes.append({"id": node_id, "floorId": fid, "position": [wp_x, y, wp_z], "type": "door", "evidence": f"PDF-P{7+fi}"})

        # Connect door node to corridor spine (core rooms connect via open core passage)
        if r["zone"] == "core":
            best_s = wp_core_hub
        else:
            same_spine = [s[0] for s in spine]
            best_s = min(
                same_spine,
                key=lambda sid: (
                    (next(n for n in nodes if n["id"] == sid)["position"][0] - wp_x) ** 2 +
                    (next(n for n in nodes if n["id"] == sid)["position"][2] - wp_z) ** 2
                ),
            )
        add_edge(node_id, best_s, edge_type="corridor", accessible=True)

        locations.append({
            "id": loc_id,
            "roomNumber": r["id"],
            "name": r["name"],
            "type": r["type"],
            "floorId": fid,
            "wing": r["wing"],
            "zone": r["zone"],
            "areaSqm": r["area"],
            "nodeId": node_id,
            "position": [cx, y, cz],
            "doorPosition": [door_x, y, door_z],
            "size": [w, d],
            "rotY": rotY,
            "description": f"{r['name']} ({r['area']} sq.m) located in Wing {r['wing']} on the {fl['label']}.",
            "evidence": f"PDF-P{7+fi}",
        })

# Write JSON files
os.makedirs("features/campus/data", exist_ok=True)
with open("features/campus/data/buildings.json", "w") as f:
    json.dump([{
        "id": "vppcoe-main",
        "name": "Vasantdada Patil Pratishthan's College of Engineering & Visual Arts",
        "shortName": "VPPCOE&VA",
        "address": "Eastern Express Highway, Padmabhushan Vasantdada Patil Marg, Sion, Mumbai – 400022",
        "totalAreaSqm": 8934.49,
        "floorCount": 7,
        "floorHeight": FLOOR_HEIGHT,
        "wings": ["A-Wing", "B-Wing", "Connecting Wing"],
        "footprint": {
            "bWing": B_WING,
            "midOrigin": list(MID_ORIGIN),
            "midAngle": MID_ANGLE,
            "midNorth": MID_NORTH_ROOMS,
            "midCorridor": MID_CORRIDOR,
            "midSouthOrigin": list(MID_SOUTH_ORIGIN),
            "midSouth": MID_SOUTH_BLOCK,
            "aWingRooms": A_WING_ROOMS,
            "aWingCorridor": A_WING_CORRIDOR,
            "coreHub": CORE_HUB,
        },
        "verticalConnectors": VERTICAL_CONNECTORS,
    }], f, indent=2)

with open("features/campus/data/floors.json", "w") as f:
    json.dump(FLOORS, f, indent=2)

with open("features/campus/data/locations.json", "w") as f:
    json.dump(locations, f, indent=2)

with open("features/campus/data/navigation-graph.json", "w") as f:
    json.dump({"nodes": nodes, "edges": edges}, f, indent=2)

# Generate clean traced SVG floor plans for all 7 floors (M1 deliverable)
os.makedirs("public/plans/traced", exist_ok=True)
for fi, fl in enumerate(FLOORS):
    fid = fl["id"]
    fl_locs = [l for l in locations if l["floorId"] == fid and not l.get("isVirtual")]
    svg_lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-48 -23 102 47" width="1020" height="470">',
        f'  <title>VPPCOE&amp;VA — {fl["label"]} (Traced from AICTE PDF Page {7+fi})</title>',
        '  <rect x="-48" y="-23" width="102" height="47" fill="#0f172a"/>',
        '  <g font-family="system-ui, sans-serif">',
        f'    <text x="-46" y="-19.2" fill="#f8fafc" font-size="1.9" font-weight="700">{fl["label"]} — VPPCOE&amp;VA (Scale: 1 unit = 1m)</text>',
        '    <!-- Corridors -->',
        f'    <rect x="{A_WING_CORRIDOR["x"]-A_WING_CORRIDOR["w"]/2}" y="{A_WING_CORRIDOR["z"]-A_WING_CORRIDOR["d"]/2}" width="{A_WING_CORRIDOR["w"]}" height="{A_WING_CORRIDOR["d"]}" fill="#1e293b" stroke="#38bdf8" stroke-width="0.15"/>',
        f'    <rect x="{CORE_HUB["x"]-CORE_HUB["w"]/2}" y="{CORE_HUB["z"]-CORE_HUB["d"]/2}" width="{CORE_HUB["w"]}" height="{CORE_HUB["d"]}" fill="#1e293b" stroke="#475569" stroke-width="0.15"/>',
    ]
    # Middle corridor
    mc_x, mc_z = mid_local_to_world(MID_CORRIDOR["uStart"] + MID_CORRIDOR["uLen"]/2, MID_CORRIDOR["vCenter"], *MID_ORIGIN)
    svg_lines.append(
        f'    <rect x="{mc_x - MID_CORRIDOR["uLen"]/2}" y="{mc_z - MID_CORRIDOR["d"]/2}" width="{MID_CORRIDOR["uLen"]}" height="{MID_CORRIDOR["d"]}" '
        f'transform="rotate({round(math.degrees(MID_ANGLE), 1)} {mc_x} {mc_z})" fill="#1e293b" stroke="#38bdf8" stroke-width="0.15"/>'
    )
    # Rooms
    for l in fl_locs:
        cx, _, cz = l["position"]
        w, d = l["size"]
        deg = round(-math.degrees(l["rotY"]), 1)
        color = {
            "Classroom": "#1d4ed8",
            "Laboratory": "#0f766e",
            "Studio": "#7c3aed",
            "Admin": "#b45309",
            "Library": "#0369a1",
            "Seminar": "#be123c",
            "Workshop": "#4338ca",
            "Tutorial": "#0e7490",
            "Amenity": "#15803d",
            "Entrance": "#0284c7",
        }.get(l["type"], "#334155")
        svg_lines.append(
            f'    <g transform="rotate({deg} {cx} {cz})">'
            f'<rect x="{round(cx-w/2,2)}" y="{round(cz-d/2,2)}" width="{w}" height="{d}" fill="{color}" fill-opacity="0.7" stroke="#e2e8f0" stroke-width="0.12"/>'
            f'<text x="{cx}" y="{cz}" fill="#f8fafc" font-size="1.15" font-weight="600" text-anchor="middle" dominant-baseline="middle">{l["roomNumber"]}</text>'
            f'</g>'
        )
    # Vertical connectors
    for vc in VERTICAL_CONNECTORS:
        fill = "#f59e0b" if vc["type"] == "lift" else "#f97316"
        svg_lines.append(
            f'    <rect x="{vc["x"]-vc["w"]/2}" y="{vc["z"]-vc["d"]/2}" width="{vc["w"]}" height="{vc["d"]}" '
            f'transform="rotate({round(-math.degrees(vc["rotY"]),1)} {vc["x"]} {vc["z"]})" fill="{fill}" fill-opacity="0.85" stroke="#fff" stroke-width="0.12"/>'
            f'<text x="{vc["x"]}" y="{vc["z"]}" fill="#0f172a" font-size="0.8" font-weight="700" text-anchor="middle" dominant-baseline="middle">{"LIFT" if vc["type"]=="lift" else "ST"}</text>'
        )
    svg_lines.extend(['  </g>', '</svg>'])
    with open(f"public/plans/traced/{fid}.svg", "w") as f:
        f.write("\n".join(svg_lines))

print(f"Generated {len(locations)} locations, {len(nodes)} nodes, {len(edges)} edges, and 7 SVG floor plans!")
