import klayout.db as db

# Create a new layout
layout = db.Layout()
layout.dbu = 0.001  # 1 database unit = 1 nanometer

# Create a top cell
top = layout.create_cell("TEST_CHIP")

# Create a layer (layer number 1, datatype 0 — like a metal layer)
layer_metal = layout.layer(1, 0)

# Draw a simple rectangle representing a "chip" block (10um x 10um)
rect1 = db.Box(0, 0, 10000, 10000)
top.shapes(layer_metal).insert(rect1)

# Draw a smaller rectangle inside it (like a core block)
layer_core = layout.layer(2, 0)
rect2 = db.Box(2000, 2000, 8000, 8000)
top.shapes(layer_core).insert(rect2)

# Save as a real GDSII file
layout.write("test_chip.gds")
print("test_chip.gds created successfully!")