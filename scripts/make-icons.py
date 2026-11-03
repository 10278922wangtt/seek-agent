#!/usr/bin/env python3
"""Draw the app icon as a PNG without third-party libraries."""

import struct
import zlib
from pathlib import Path


def chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def write_png(path: Path, size: int, pixels: bytes) -> None:
    raw = bytearray()
    stride = size * 4
    for y in range(size):
        raw.append(0)
        raw.extend(pixels[y * stride : (y + 1) * stride])
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def blend(dst: bytearray, index: int, color: tuple[int, int, int, int], cover: float) -> None:
    src_r, src_g, src_b, src_a = color
    alpha = src_a / 255 * cover
    if alpha <= 0:
        return
    inv = 1 - alpha
    dst[index] = int(src_r * alpha + dst[index] * inv)
    dst[index + 1] = int(src_g * alpha + dst[index + 1] * inv)
    dst[index + 2] = int(src_b * alpha + dst[index + 2] * inv)
    dst[index + 3] = 255


def rounded_rect(size: int, radius: float) -> bytearray:
    pixels = bytearray(size * size * 4)
    indigo = (49, 78, 122, 255)
    for y in range(size):
        for x in range(size):
            # Coverage of a rounded rectangle, with a 1px antialiased edge.
            dx = max(radius - x, 0, x - (size - 1 - radius))
            dy = max(radius - y, 0, y - (size - 1 - radius))
            dist = (dx * dx + dy * dy) ** 0.5
            cover = max(0.0, min(1.0, radius - dist + 0.5)) if dx or dy else 1.0
            if x > radius and x < size - 1 - radius and y > radius and y < size - 1 - radius:
                cover = 1.0
            blend(pixels, (y * size + x) * 4, indigo, cover)
    return pixels


def fill_rect(pixels: bytearray, size: int, x0: int, y0: int, x1: int, y1: int, color: tuple[int, int, int, int]) -> None:
    x0, x1 = max(0, x0), min(size, x1)
    y0, y1 = max(0, y0), min(size, y1)
    for y in range(y0, y1):
        for x in range(x0, x1):
            blend(pixels, (y * size + x) * 4, color, 1)


def draw_icon(size: int, radius: float) -> bytearray:
    pixels = rounded_rect(size, radius)
    ink = (244, 239, 230, 255)
    # Stylized 四: an open box with two inner strokes, kept inside the maskable safe zone.
    left = int(size * 0.28)
    right = int(size * 0.72)
    top = int(size * 0.30)
    bottom = int(size * 0.70)
    stroke = max(int(size * 0.045), 2)
    fill_rect(pixels, size, left, top, right, top + stroke, ink)
    fill_rect(pixels, size, left, top, left + stroke, bottom, ink)
    fill_rect(pixels, size, right - stroke, top, right, bottom, ink)
    fill_rect(pixels, size, left, bottom - stroke, right, bottom, ink)
    gap = (right - left) / 3
    for step in (1, 2):
        x = int(left + gap * step - stroke / 2)
        fill_rect(pixels, size, x, top + stroke, x + stroke, bottom - stroke, ink)
    return pixels


def main() -> None:
    public = Path(__file__).resolve().parents[1] / "public"
    public.mkdir(exist_ok=True)
    for name, size, radius in (
        ("icon-192.png", 192, 192 * 0.22),
        ("icon-512.png", 512, 512 * 0.22),
        ("apple-touch-icon.png", 180, 180 * 0.22),
        ("icon-maskable.png", 512, 0),
    ):
        write_png(public / name, size, bytes(draw_icon(size, radius)))


if __name__ == "__main__":
    main()
