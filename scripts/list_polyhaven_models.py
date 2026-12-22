import json
import os
import urllib.request

HEADERS = {"User-Agent": "VPPCOE-Campus3D/1.0"}

def fetch_json(url):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode())

data = fetch_json("https://api.polyhaven.com/assets?t=models")
print(f"Total Poly Haven CC0 models: {len(data)}")
matches = []
for k, v in data.items():
    txt = (k + " " + v.get("name", "") + " " + " ".join(v.get("tags", [])) + " " + " ".join(v.get("categories", []))).lower()
    if any(w in txt for w in ["palm", "tree", "bench", "bollard", "street", "lamp", "plant", "shrub", "bush", "potted"]):
        matches.append((k, v.get("name", ""), v.get("categories", [])))

for k, name, cats in sorted(matches):
    print(f"{k} | {name} | {cats}")
