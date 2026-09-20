import sys
import json
import klayout.db as db

gds_path = sys.argv[1]

layout = db.Layout()
layout.read(gds_path)

top_cells = layout.top_cells()
top_cell = top_cells[0] if top_cells else None

layers_info = []
for layer_info in layout.layer_infos():
    layers_info.append({
        "layer": layer_info.layer,
        "datatype": layer_info.datatype,
    })

if top_cell:
    bbox = top_cell.bbox()
    dbu = layout.dbu
    result = {
        "cell_name": top_cell.name,
        "layer_count": len(layers_info),
        "layers": layers_info,
        "width_um": round(bbox.width() * dbu, 3),
        "height_um": round(bbox.height() * dbu, 3),
    }
else:
    result = {"error": "No top cell found"}

print(json.dumps(result))