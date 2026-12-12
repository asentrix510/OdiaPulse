"""CLI helper to generate VAPID keypair for browser Web Push notifications."""

from __future__ import annotations

import base64

from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat
from py_vapid import Vapid01


def generate_vapid_keys() -> tuple[str, str]:
    """Generate URL-safe base64 (public_key, private_key_pem) pair."""
    vapid = Vapid01()
    vapid.generate_keys()
    raw_pub = vapid.public_key.public_bytes(
        Encoding.X962, PublicFormat.UncompressedPoint
    )
    pub_b64 = base64.urlsafe_b64encode(raw_pub).rstrip(b"=").decode("ascii")
    priv_pem = vapid.private_pem().decode("utf-8").strip()
    return pub_b64, priv_pem


if __name__ == "__main__":
    pub, priv = generate_vapid_keys()
    print("VAPID_PUBLIC_KEY=" + pub)
    print("VAPID_PRIVATE_KEY=" + repr(priv))
