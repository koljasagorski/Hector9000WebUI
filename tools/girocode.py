"""Writes media/girocode.svg: the GiroCode (EPC QR code, SEPA transfer) of the live window.

    pip install segno && python3 tools/girocode.py

Same account as the donation box of https://github.com/c3re/buttoc.c3re.de, with its own reference.
The IBAN is also in Main.html (#live-donate). No amount: people type it in their banking app.
"""

from pathlib import Path

NAME = "c3RE e.V."
IBAN = "DE66428613870260296100"
BIC = "GENODEM1BOB"
PURPOSE = "Spende Cocktails 40C3"
OUT = Path(__file__).resolve().parent.parent / "media" / "girocode.svg"


def iban_ok(iban):
    return int("".join(str(int(c, 36)) for c in iban[4:] + iban[:4])) % 97 == 1


def payload():
    """EPC069-12 version 002, UTF-8, the amount stays empty."""
    assert iban_ok(IBAN), "wrong IBAN checksum"
    return "\n".join(["BCD", "002", "1", "SCT", BIC, NAME, IBAN, "", "", "", PURPOSE])


if __name__ == "__main__":
    import segno

    # the standard wants error correction M
    qr = segno.make_qr(payload(), error="m", boost_error=False, encoding="utf-8")
    qr.save(str(OUT), border=4, dark="#031202", light="#ffffff", omitsize=True, xmldecl=False,
            title="GiroCode: Spende an c3RE e.V.")
