"""Recorta calles reales de OSM. Datos ODbL: https://www.openstreetmap.org/copyright."""
import json, sys, pathlib, os
import osmium
WEST, SOUTH, EAST, NORTH = -60.88, -33.10, -60.53, -32.82
class Streets(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.features=[]
        self.quads=[0,0,0,0]
    def way(self,w):
        name=w.tags.get("name")
        if not name or not w.tags.get("highway"):
            return
        try:
            points=[[round(n.lon,6),round(n.lat,6)] for n in w.nodes]
        except osmium.InvalidLocationError:
            return
        if len(points)<2 or not all(-61.1<=x<=-60.3 and -33.4<=y<=-32.5 for x,y in points):
            return
        if not any(WEST<=x<=EAST and SOUTH<=y<=NORTH for x,y in points):
            return
        self.features.append({"type":"Feature","properties":{"name":name},"geometry":{"type":"LineString","coordinates":points}})
        for q in {(int(x>=-60.705)+2*int(y>=-32.96)) for x,y in points if WEST<=x<=EAST and SOUTH<=y<=NORTH}:
            self.quads[q]+=1
h=Streets()
h.apply_file(sys.argv[1],locations=True,idx="flex_mem")
if len(h.features)<5000 or min(h.quads)<100:
    raise RuntimeError(f"Cobertura insuficiente: {len(h.features)}, sectores {h.quads}")
data={"type":"FeatureCollection","source":"OpenStreetMap via Geofabrik","license":"ODbL-1.0","attribution":"© OpenStreetMap contributors","count":len(h.features),"features":h.features}
output=pathlib.Path("data/rosario-osm.geojson")
output.parent.mkdir(exist_ok=True)
tmp=output.with_suffix(".tmp")
tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
if tmp.stat().st_size>40*1024*1024:
    raise RuntimeError("Archivo demasiado grande")
os.replace(tmp,output)
print(f"{len(h.features)} calles/tramos, sectores {h.quads}, {output.stat().st_size} bytes")
