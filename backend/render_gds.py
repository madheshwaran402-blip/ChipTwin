import sys
import klayout.db as db
import klayout.lay as lay

gds_path = sys.argv[1]
png_path = sys.argv[2]

view = lay.LayoutView()
view.load_layout(gds_path, 0)
view.max_hier()
view.save_image(png_path, 800, 800)

print("RENDER_OK")