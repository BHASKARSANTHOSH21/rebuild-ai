
import sqlite3
from pathlib import Path

# Database file location
BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "rebuild.db"


# Connect to the database
def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    # Enable foreign key relationships
    conn.execute("PRAGMA foreign_keys = ON")

    return conn


# Create all four database tables
def init_db():

    conn = get_connection()
    cursor = conn.cursor()

    # 1. USERS TABLE
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('seller', 'buyer')),
            phone TEXT,
            area TEXT
        )
    """)

    # 2. MATERIALS TABLE
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS materials (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            seller_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            quantity REAL NOT NULL,
            unit TEXT NOT NULL,
            price_per_unit REAL NOT NULL,
            area TEXT NOT NULL,
            lat REAL,
            lng REAL,
            image_path TEXT,
            condition_label TEXT,
            status TEXT DEFAULT 'available',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (seller_id) REFERENCES users(id)
        )
    """)

    # 3. ASSESSMENTS TABLE
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS assessments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            material_id INTEGER NOT NULL UNIQUE,
            ai_category TEXT,
            ai_score REAL,
            ai_top3 TEXT,
            overridden INTEGER DEFAULT 0,
            checklist TEXT,
            checklist_points INTEGER,
            suggested_use TEXT,

            FOREIGN KEY (material_id) REFERENCES materials(id)
        )
    """)

    # 4. TRANSACTIONS TABLE
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            material_id INTEGER NOT NULL,
            buyer_id INTEGER NOT NULL,
            seller_id INTEGER NOT NULL,
            quantity REAL NOT NULL,
            price_per_unit REAL NOT NULL,
            status TEXT DEFAULT 'completed',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (material_id) REFERENCES materials(id),
            FOREIGN KEY (buyer_id) REFERENCES users(id),
            FOREIGN KEY (seller_id) REFERENCES users(id)
        )
    """)

    # Create indexes for frequently queried fields
    cursor.execute("""
        CREATE INDEX IF NOT EXISTS idx_materials_category
        ON materials(category)
    """)

    cursor.execute("""
        CREATE INDEX IF NOT EXISTS idx_materials_status
        ON materials(status)
    """)

    conn.commit()
    conn.close()

    print("REBUILD AI database initialized successfully!")
    print("All four tables are ready.")


# Allow this file to be run directly
if __name__ == "__main__":
    init_db()
