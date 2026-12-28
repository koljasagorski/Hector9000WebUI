#!/usr/bin/env python3
"""Jersey 10 has no letters for Esperanto with a circumflex: puts them together from its own letters.

Writes fonts/congress/jersey-10-esperanto-400-normal.woff2 (SIL OFL 1.1 like the original).
Needs: pip install fonttools brotli
"""
from pathlib import Path

from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.subset import Subsetter
from fontTools.ttLib import TTFont

FONTS = Path(__file__).resolve().parent.parent / "fonts" / "congress"
# letter: what it is made of, how far the circumflex moves (a pixel of the font is 75 units)
LETTERS = {"ĉ": ("c", 75, 0), "ĝ": ("g", 75, 0), "ĥ": ("h", 75, 150), "ĵ": ("ȷ", -75, 0), "ŝ": ("s", 75, 0),
           "Ĉ": ("C", 75, 150), "Ĝ": ("G", 75, 150), "Ĥ": ("H", 75, 150), "Ĵ": ("J", 75, 150), "Ŝ": ("S", 75, 150)}

latin = TTFont(FONTS / "jersey-10-latin-400-normal.woff2")
extended = TTFont(FONTS / "jersey-10-latin-ext-400-normal.woff2")


def draw(font, char, pen):
    glyphs = font.getGlyphSet()
    shape = DecomposingRecordingPen(glyphs)
    glyphs[font.getBestCmap()[ord(char)]].draw(shape)
    shape.replay(pen)


made = {}
for letter, (base, x, y) in LETTERS.items():
    source = latin if ord(base) in latin.getBestCmap() else extended
    pen = TTGlyphPen(None)
    draw(source, base, pen)
    draw(latin, "ˆ", TransformPen(pen, (1, 0, 0, 1, x, y)))
    glyph = pen.glyph()
    glyph.recalcBounds(latin["glyf"])
    made[letter] = (glyph, source["hmtx"][source.getBestCmap()[ord(base)]][0])

for letter, (glyph, width) in made.items():
    name = f"uni{ord(letter):04X}"
    latin["glyf"][name] = glyph
    latin["hmtx"][name] = (width, glyph.xMin)
    for table in latin["cmap"].tables:
        if table.isUnicode():
            table.cmap[ord(letter)] = name
latin.setGlyphOrder(latin["glyf"].glyphOrder)

subset = Subsetter()
subset.populate(unicodes=[ord(c) for c in LETTERS])
subset.subset(latin)
latin.flavor = "woff2"
latin.save(FONTS / "jersey-10-esperanto-400-normal.woff2")
