import sys
import json
import klayout.db as db

gds_path = sys.argv[1]
json_path = sys.argv[2]

layout = db.Layout()
layout.read(gds_path)

top_cells = layout.top_cells()
if not top_cells:
    print("ERROR: no top cell found")
    sys.exit(1)

top = top_cells[0]
dbu = layout.dbu
bbox = top.bbox()

MAX_POLYGONS_PER_LAYER = 4000  # keeps large designs from producing huge/slow exports

layers_data = []
for layer_info in layout.layer_infos():
    layer_index = layout.layer(layer_info)
    polygons = []

    it = top.begin_shapes_rec(layer_index)
    count = 0
    while not it.at_end() and count < MAX_POLYGONS_PER_LAYER:
        shape = it.shape()
        poly = None

        if shape.is_polygon():
            poly = shape.polygon
        elif shape.is_box():
            poly = db.Polygon(shape.box)
        elif shape.is_path():
            poly = shape.path.polygon()

        if poly is not None:
            pts = [[round(p.x * dbu, 4), round(p.y * dbu, 4)] for p in poly.each_point_hull()]
            polygons.append(pts)
            count += 1

        it.next()

    if polygons:
        layers_data.append({
            "layer": layer_info.layer,
            "datatype": layer_info.datatype,
            "polygons": polygons,
        })

result = {
    "cell_name": top.name,
    "bbox": {
        "left": round(bbox.left * dbu, 4),
        "bottom": round(bbox.bottom * dbu, 4),
        "right": round(bbox.right * dbu, 4),
        "top": round(bbox.top * dbu, 4),
    },
    "layers": layers_data,
}

with open(json_path, "w") as f:
    json.dump(result, f)

print("EXPORT_OK")