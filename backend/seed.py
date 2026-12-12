
import json
from datetime import datetime

from db import init_db, get_connection
from locations import get_coordinates


SELLERS = [
    ("Ravi Demolition Co.", "seller", "9000000001", "Banashankari"),
    ("GreenBuild Materials", "seller", "9000000002", "Peenya"),
    ("Urban Salvage Hub", "seller", "9000000003", "Kengeri"),
    ("EcoConstruct Traders", "seller", "9000000004", "Whitefield"),
    ("ReUse Building Store", "seller", "9000000005", "Jayanagar"),
]

BUYERS = [
    ("Aarav Builders", "buyer", "9000000011", "Jayanagar"),
    ("Namma Construction", "buyer", "9000000012", "Indiranagar"),
]

# Sample listings based on the execution plan.
# These are invented demo entries, not real marketplace offers.
LISTINGS = [
    ("Surplus fly-ash bricks", "Bricks", 1200, "pieces", 5, "Peenya", "Good", 2),
    ("Broken-edge bricks for fill", "Bricks", 800, "pieces", 1.5, "Kengeri", "Fair", 3),
    ("Old wire-cut bricks", "Bricks", 300, "pieces", 4, "Whitefield", "Fair", 4),
    ("Reclaimed bricks - small lot", "Bricks", 250, "pieces", 3.5, "Hebbal", "Good", 5),

    ("Teak planks from demolition", "Wood / Timber", 150, "kg", 120, "Jayanagar", "Fair", 2),
    ("Vitrified floor tiles", "Tiles", 400, "sq ft", 25, "Indiranagar", "Good", 3),
    ("Window glass panes", "Glass", 60, "sq ft", 30, "Hebbal", "Fair", 4),
    ("TMT rods offcuts", "Metal / Steel", 300, "kg", 40, "Electronic City", "Good", 5),
    ("Concrete paver blocks", "Concrete", 600, "kg", 3, "Yelahanka", "Fair", 1),
    ("Salvaged wooden door", "Doors and Windows", 4, "pieces", 1200, "Rajajinagar", "Needs inspection", 2),
    ("Assorted PVC pipe lengths", "Other construction materials", 120, "kg", 25, "Marathahalli", "Fair", 3),

    ("Reclaimed wooden beams", "Wood / Timber", 90, "kg", 95, "Banashankari", "Good", 1),
    ("Ceramic wall tiles", "Tiles", 250, "sq ft", 18, "Whitefield", "Fair", 2),
    ("Aluminium window frames", "Metal / Steel", 80, "kg", 55, "Peenya", "Good", 4),
    ("Concrete slabs for reuse", "Concrete", 350, "kg", 4, "Kengeri", "Needs inspection", 5),
    ("Salvaged window shutters", "Doors and Windows", 6, "pieces", 900, "Indiranagar", "Fair", 1),
]


def seed_database():
    init_db()
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Avoid inserting the same demo users and listings twice.
        cursor.execute(
            "SELECT id FROM users WHERE name = ?",
            ("Ravi Demolition Co.",)
        )
        if cursor.fetchone():
            print("Sample data already exists. No duplicate rows inserted.")
            return

        now = datetime.now().isoformat(timespec="seconds")
        seller_ids = []

        # Insert five sellers.
        for name, role, phone, area in SELLERS:
            cursor.execute(
                """
                INSERT INTO users (name, role, phone, area)
                VALUES (?, ?, ?, ?)
                """,
                (name, role, phone, area)
            )
            seller_ids.append(cursor.lastrowid)

        # Insert two buyers.
        for name, role, phone, area in BUYERS:
            cursor.execute(
                """
                INSERT INTO users (name, role, phone, area)
                VALUES (?, ?, ?, ?)
                """,
                (name, role, phone, area)
            )

        # Insert material listings.
        for title, category, quantity, unit, price, area, condition, seller_no in LISTINGS:
            coordinates = get_coordinates(area)

            cursor.execute(
                """
                INSERT INTO materials (
                    seller_id, title, category, quantity, unit,
                    price_per_unit, area, lat, lng, image_path,
                    condition_label, status, created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    seller_ids[seller_no - 1],
                    title,
                    category,
                    quantity,
                    unit,
                    price,
                    area,
                    coordinates["lat"],
                    coordinates["lng"],
                    "",
                    condition,
                    "available",
                    now
                )
            )

        conn.commit()

        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]

        cursor.execute("SELECT COUNT(*) FROM materials")
        listing_count = cursor.fetchone()[0]

        print("Sample database data inserted successfully!")
        print(f"Users in database: {user_count}")
        print(f"Material listings in database: {listing_count}")

    except Exception:
        conn.rollback()
        raise

    finally:
        conn.close()


if __name__ == "__main__":
    seed_database()
