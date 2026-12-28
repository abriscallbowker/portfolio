"""Regenerate the Latin font with python3, fonttools and brotli."""
from pathlib import Path

from fontTools.ttLib import TTFont

fonts = Path(__file__).resolve().parents[1] / "app/fonts"
font = TTFont(fonts / "inter-latin.woff2", recalcTimestamp=False)

# Trim only the left side of the full stop. Keep the right bearing and pair kerning.
period = font.getBestCmap()[ord(".")]
trim = round(font["head"].unitsPerEm * 0.04)
font["glyf"][period].coordinates.translate((-trim, 0))
width, left = font["hmtx"][period]
font["hmtx"][period] = width - trim, left - trim

for entry in font["name"].names:
    if entry.nameID in (1, 3, 4, 6, 16, 25):
        entry.string = entry.toUnicode().replace("Inter", "PortfolioSans").encode(entry.getEncoding())

font.save(fonts / "portfolio-sans.woff2")
