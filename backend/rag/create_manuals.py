from pathlib import Path

from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

MANUALS_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "public" / "manuals"

RETURNS_TEXT = (
    "If you need to return this product, you can request a return for any order with the status "
    "Placed from the My Orders page or by asking the ShopEasy Assistant in the chat. "
    "Once submitted, the order status changes to Return Requested. "
    "An admin reviews and approves or rejects the request on the Dashboard. "
    "After approval, the order status becomes Returned and the product quantities are added back to stock."
)

MANUALS = [
    {
        "filename": "wireless-headphones.pdf",
        "product_name": "Wireless Headphones",
        "how_to_use": (
            "Charge your Wireless Headphones fully for two hours using the included USB-C cable before first use. "
            "Press and hold the power button for three seconds until the blue indicator flashes to enter Bluetooth pairing mode. "
            "Select Wireless Headphones from your phone or laptop Bluetooth menu. Use the right earcup buttons to adjust volume or skip tracks."
        ),
        "troubleshooting": (
            "If there is no sound, confirm the headphones are paired and volume is turned up on both devices. "
            "If audio cuts out, move closer to your device and clear other active Bluetooth connections. "
            "If the headphones will not turn on, charge them for thirty minutes and try holding the power button again."
        ),
        "warranty": (
            "Wireless Headphones include a one-year limited warranty covering manufacturing defects in speakers, "
            "headband hinges, and battery performance under normal daily use. Physical damage or water exposure is not covered."
        ),
    },
    {
        "filename": "smart-watch.pdf",
        "product_name": "Smart Watch",
        "how_to_use": (
            "Place the Smart Watch on its magnetic charger until the screen shows 100 percent battery. "
            "Hold the side button for two seconds to power on, then pair it with your smartphone Bluetooth settings to sync notifications. "
            "Swipe left or right on the bright display to check daily steps, heart rate, and recent alerts."
        ),
        "troubleshooting": (
            "If steps or heart rate do not update, tighten the strap slightly so the rear sensor sits flat against your wrist. "
            "If notifications stop arriving, verify Bluetooth is enabled on your phone and reconnect the watch. "
            "If the screen freezes, hold the side button for ten seconds to restart."
        ),
        "warranty": (
            "Your Smart Watch is covered by a one-year limited warranty against display, sensor, and battery defects. "
            "Normal strap wear, scratches, and accidental drops are excluded from warranty coverage."
        ),
    },
    {
        "filename": "ceramic-coffee-mug.pdf",
        "product_name": "Ceramic Coffee Mug",
        "how_to_use": (
            "Wash the Ceramic Coffee Mug with warm soapy water before first use. "
            "This minimalist 350ml ceramic mug is designed for hot coffee, tea, or warm milk. "
            "It is safe for everyday microwave reheating and top-rack dishwasher cleaning. Always handle with care when filled with hot liquids."
        ),
        "troubleshooting": (
            "If coffee stains appear inside the mug over time, soak it for fifteen minutes in warm water with a teaspoon of baking soda, then rinse gently. "
            "Avoid sudden extreme temperature changes, such as pouring boiling water into a freezer-cold mug, to prevent hairline cracks."
        ),
        "warranty": (
            "The Ceramic Coffee Mug includes a ninety-day limited warranty covering glazing defects or cracks present upon delivery. "
            "Chips or breakage caused by drops or impact after delivery are not covered."
        ),
    },
    {
        "filename": "bluetooth-speaker.pdf",
        "product_name": "Bluetooth Speaker",
        "how_to_use": (
            "Charge the Bluetooth Speaker with the included cable until the charging light turns solid green. "
            "Press the power button once to turn it on, then press the Bluetooth icon to pair with your phone, tablet, or computer. "
            "Its portable waterproof design delivers deep bass and up to 12 hours of playtime indoors or outdoors."
        ),
        "troubleshooting": (
            "If the speaker fails to pair, turn Bluetooth off and on again on your phone and move within ten meters. "
            "If sound is distorted at high volume, lower the source device volume slightly. "
            "If the speaker gets wet, wipe the charging port dry before plugging in any cable."
        ),
        "warranty": (
            "The Bluetooth Speaker carries a one-year limited warranty for internal battery, amplifier, and button defects. "
            "Damage from submerging with an open port cover or dropping the unit is not covered."
        ),
    },
]


def build_manual_pdf(manual: dict) -> Path:
    """Create a single synthetic product manual PDF in frontend/public/manuals/."""
    MANUALS_DIR.mkdir(parents=True, exist_ok=True)
    output_path = MANUALS_DIR / manual["filename"]

    doc = SimpleDocTemplate(str(output_path), pagesize=letter)
    styles = getSampleStyleSheet()
    story = [
        Paragraph("Synthetic manual for learning", styles["Normal"]),
        Spacer(1, 8),
        Paragraph(manual["product_name"], styles["Title"]),
        Spacer(1, 12),
        Paragraph("How to Use", styles["Heading2"]),
        Paragraph(manual["how_to_use"], styles["Normal"]),
        Spacer(1, 10),
        Paragraph("Troubleshooting", styles["Heading2"]),
        Paragraph(manual["troubleshooting"], styles["Normal"]),
        Spacer(1, 10),
        Paragraph("Warranty", styles["Heading2"]),
        Paragraph(manual["warranty"], styles["Normal"]),
        Spacer(1, 10),
        Paragraph("Returns", styles["Heading2"]),
        Paragraph(RETURNS_TEXT, styles["Normal"]),
    ]
    doc.build(story)
    return output_path


def create_all_manuals() -> int:
    """Generate all 4 synthetic PDF manuals and return the count created."""
    for manual in MANUALS:
        build_manual_pdf(manual)
    return len(MANUALS)


if __name__ == "__main__":
    count = create_all_manuals()
    print(f"Created {count} manual PDFs in {MANUALS_DIR}")
