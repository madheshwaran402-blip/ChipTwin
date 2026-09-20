import klayout.db as db
import klayout.lay as lay

# Load the layout
layout = db.Layout()
layout.read("test_chip.gds")

# Create a layout view for rendering
view = lay.LayoutView()
view.load_layout("test_chip.gds", 0)
view.max_hier()  # zoom to show everything
view.save_image("test_chip.png", 800, 800)

print("test_chip.png created successfully!")