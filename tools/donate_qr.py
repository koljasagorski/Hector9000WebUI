"""Writes media/donate.svg: the QR code of the live window, a link to the donation page of the c3RE e.V.

    pip install segno && python3 tools/donate_qr.py
"""

from pathlib import Path

import segno

URL = "https://spenden.c3re.de"
OUT = Path(__file__).resolve().parent.parent / "media" / "donate.svg"

segno.make_qr(URL, error="m").save(str(OUT), border=4, dark="#031202", light="#ffffff", omitsize=True,
                                   xmldecl=False, title=URL)
