import json
import os
import urllib.request

HEADERS = {"User-Agent": "VPPCOE-Campus3D/1.0"}
ASSETS = [
    "painted_wooden_bench",
    "street_lamp_01",
    "potted_plant_02",
    "planter_pot_clay",
    "fire_hydrant",
    "shrub_02",
]
OUT_ROOT = "public/models/props"

def fetch_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.loads(r.read().decode())

def download_file(url, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=60) as r, open(dest, "wb") as f:
        f.write(r.read())

downloaded = []
for asset_id in ASSETS:
    try:
        files = fetch_json(f"https://api.polyhaven.com/files/{asset_id}")
        gltf_info = files.get("gltf", {}).get("1k", {}).get("gltf")
        if not gltf_info:
            print(f"SKIP {asset_id}: no 1k gltf")
            continue

        asset_dir = os.path.join(OUT_ROOT, asset_id)
        os.makedirs(asset_dir, exist_ok=True)

        main_name = os.path.basename(gltf_info["url"])
        main_dest = os.path.join(asset_dir, main_name)
        print(f"Downloading {asset_id} ({gltf_info.get('size',0)//1024} KB gltf)...")
        download_file(gltf_info["url"], main_dest)

        total_bytes = os.path.getsize(main_dest)
        for rel_path, inc in gltf_info.get("include", {}).items():
            inc_dest = os.path.join(asset_dir, rel_path)
            download_file(inc["url"], inc_dest)
            total_bytes += os.path.getsize(inc_dest)

        downloaded.append({
            "id": asset_id,
            "path": f"/models/props/{asset_id}/{main_name}",
            "sizeKB": total_bytes // 1024,
            "source": f"https://polyhaven.com/a/{asset_id}",
            "license": "CC0 1.0 Universal (Public Domain)",
        })
        print(f"  OK {asset_id}: {main_name} (total {total_bytes//1024} KB)")
    except Exception as e:
        print(f"FAIL {asset_id}: {e}")

with open("public/models/props/manifest.json", "w") as f:
    json.dump(downloaded, f, indent=2)
print(f"\nDownloaded {len(downloaded)}/{len(ASSETS)} CC0 GLTF assets.")
