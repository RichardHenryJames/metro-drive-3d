"""Downscale the downloaded textures to 512 px JPEGs to keep the APK and web build small.

Run: blender -b -P scripts/blender/resize_textures.py
"""
import os

import bpy

folder = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "public", "textures"))
scene = bpy.context.scene
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 82
scene.view_settings.view_transform = "Standard"

for name in sorted(os.listdir(folder)):
    if not name.endswith(".jpg"):
        continue
    path = os.path.join(folder, name)
    img = bpy.data.images.load(path)
    w, h = img.size
    if max(w, h) <= 512:
        continue
    img.colorspace_settings.name = "sRGB"
    img.scale(round(w * 512 / max(w, h)), round(h * 512 / max(w, h)))
    img.filepath_raw = path
    img.file_format = "JPEG"
    img.save(quality=82)
    print(f"resized {name}: {os.path.getsize(path) // 1024} KB")
