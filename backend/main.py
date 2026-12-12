
import json
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Query, Request, UploadFile, File
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
import uuid
from io import BytesIO
from PIL import Image, UnidentifiedImageError
from ai import classify

from db import get_connection, init_db
from locations import get_coordinates, get_locations_list
from assessment import assess_condition
from matching import calculate_scores
from impact import IMPACT_ASSUMPTIONS, calculate_transaction_impact


# --------------------------------------------------
# APP SETUP
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

app = FastAPI(
    title="REBUILD AI Backend",
    description="Construction material reuse and smart matching API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


# --------------------------------------------------
# ERROR RESPONSES
# --------------------------------------------------

@app.exception_handler(HTTPException)
async def http_error_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": str(exc.detail)},
    )


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=422,
        content={"error": "Invalid request data", "details": exc.errors()},
    )


# --------------------------------------------------
# DATABASE STARTUP
# --------------------------------------------------

@app.on_event("startup")
def startup():
    init_db()


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

class SellerDetails(BaseModel):
    name: str = Field(min_length=1)
    phone: str = Field(min_length=1)

class BuyerDetails(BaseModel):
    name: str = Field(min_length=1)
    phone: Optional[str] = None

class AIResult(BaseModel):
    category: Optional[str] = None
    score: Optional[float] = None
    overridden: bool = False
    top3: list = []


class Checklist(BaseModel):
    cracks: str
    moisture: str
    residue: str
    age: str


class ListingCreate(BaseModel):
    seller: SellerDetails
    title: str = Field(min_length=1)
    category: str
    quantity: float = Field(gt=0)
    unit: str
    price_per_unit: float = Field(ge=0)
    area: str
    image_path: Optional[str] = None
    ai: Optional[AIResult] = None
    checklist: Checklist


class MatchRequest(BaseModel):
    category: str
    quantity: float = Field(gt=0)
    area: str
    max_distance_km: float = Field(gt=0)
    max_price: float = Field(gt=0)


class TransactionCreate(BaseModel):
    material_id: int
    buyer: BuyerDetails
    quantity: float = Field(gt=0)


# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def get_suggested_use(category: str, condition: str) -> str:
    """Return cautious, demo-level reuse guidance."""
    suggestions = {
        "Bricks": "Non-structural masonry, subject to inspection.",
        "Wood / Timber": "Furniture or non-structural reuse, subject to inspection.",
        "Tiles": "Flooring or wall finishes, subject to inspection.",
        "Glass": "Suitable non-structural reuse, subject to professional inspection.",
        "Metal / Steel": "Non-structural reuse, subject to inspection.",
        "Concrete": "Non-structural fill or reuse, subject to inspection.",
        "Doors and Windows": "Repair or reuse after checking fit and condition.",
        "Other construction materials": "Reuse only after material-specific inspection.",
    }
    advice = suggestions.get(
        category,
        "Reuse only after appropriate professional inspection.",
    )

    if condition == "Needs inspection":
        return "Professional inspection required before deciding on reuse. " + advice

    return advice


def get_or_create_user(name: str, phone: str, role: str, area: str = "") -> int:
    """Find a user by phone and role, or create one."""
    conn = get_connection()
    try:
        row = conn.execute(
            "SELECT id FROM users WHERE phone = ? AND role = ?",
            (phone, role),
        ).fetchone()

        if row:
            user_id = row["id"]
            conn.execute(
                "UPDATE users SET name = ?, area = ? WHERE id = ?",
                (name, area, user_id),
            )
        else:
            cursor = conn.execute(
                """
                INSERT INTO users (name, role, phone, area)
                VALUES (?, ?, ?, ?)
                """,
                (name, role, phone, area),
            )
            user_id = cursor.lastrowid

        conn.commit()
        return user_id
    finally:
        conn.close()


def row_to_dict(row):
    return dict(row) if row is not None else None


# --------------------------------------------------
# BASIC HEALTH CHECK
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "REBUILD AI backend is running",
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "Backend is healthy"}

# --------------------------------------------------
# AI IMAGE ANALYSIS
# POST /api/analyze
# --------------------------------------------------

@app.post("/api/analyze")
async def analyze_image(image: UploadFile = File(...)):
    allowed_types = {
        "image/jpeg": ".jpg",
        "image/png": ".png",
    }

    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPEG and PNG images are allowed"
        )

    image_bytes = await image.read(8 * 1024 * 1024 + 1)

    if len(image_bytes) > 8 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Image must be smaller than 8 MB"
        )

    try:
        with Image.open(BytesIO(image_bytes)) as uploaded_image:
            uploaded_image.verify()

        with Image.open(BytesIO(image_bytes)) as uploaded_image:
            uploaded_image.load()
            result = classify(uploaded_image)

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid image file"
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"AI analysis failed: {str(exc)}"
        )

    extension = allowed_types[image.content_type]
    filename = f"{uuid.uuid4().hex}{extension}"
    file_path = UPLOAD_DIR / filename

    file_path.write_bytes(image_bytes)

    return {
        "image_path": f"uploads/{filename}",
        **result
    }



# --------------------------------------------------
# 1. CREATE LISTING
# POST /api/listings
# --------------------------------------------------

@app.post("/api/listings", status_code=201)
def create_listing(data: ListingCreate):
    try:
        coordinates = get_coordinates(data.area)
        assessment = assess_condition(data.checklist.model_dump())

        seller_id = get_or_create_user(
            name=data.seller.name,
            phone=data.seller.phone,
            role="seller",
            area=data.area,
        )

        ai_data = data.ai.model_dump() if data.ai else {}
        ai_category = ai_data.get("category") or data.category
        ai_score = ai_data.get("score")
        ai_top3 = ai_data.get("top3", [])
        overridden = ai_data.get("overridden", False)

        conn = get_connection()
        try:
            cursor = conn.execute(
                """
                INSERT INTO materials (
                    seller_id, title, category, quantity, unit,
                    price_per_unit, area, lat, lng, image_path,
                    condition_label, status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'available')
                """,
                (
                    seller_id,
                    data.title,
                    data.category,
                    data.quantity,
                    data.unit,
                    data.price_per_unit,
                    data.area,
                    coordinates["lat"],
                    coordinates["lng"],
                    data.image_path,
                    assessment["condition_label"],
                ),
            )

            material_id = cursor.lastrowid

            conn.execute(
                """
                INSERT INTO assessments (
                    material_id, ai_category, ai_score, ai_top3,
                    overridden, checklist, checklist_points, suggested_use
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    material_id,
                    ai_category,
                    ai_score,
                    json.dumps(ai_top3),
                    int(overridden),
                    data.checklist.model_dump_json(),
                    assessment["checklist_points"],
                    get_suggested_use(
                        data.category,
                        assessment["condition_label"],
                    ),
                ),
            )

            conn.commit()

            return {
                "id": material_id,
                "condition_label": assessment["condition_label"],
                "checklist_points": assessment["checklist_points"],
                "suggested_use": get_suggested_use(
                    data.category,
                    assessment["condition_label"],
                ),
                "status": "available",
            }
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


# --------------------------------------------------
# 2. GET MARKETPLACE LISTINGS
# GET /api/listings
# --------------------------------------------------

@app.get("/api/listings")
def get_listings(
    category: Optional[str] = None,
    area: Optional[str] = None,
    max_price: Optional[float] = Query(default=None, ge=0),
    condition: Optional[str] = None,
    q: Optional[str] = None,
):
    conn = get_connection()
    try:
        sql = """
            SELECT
                m.id, m.title, m.category, m.quantity, m.unit,
                m.price_per_unit, m.area, m.image_path,
                m.condition_label, m.status,
                u.name AS seller_name,
                a.ai_category, a.ai_score, a.suggested_use
            FROM materials m
            JOIN users u ON m.seller_id = u.id
            LEFT JOIN assessments a ON a.material_id = m.id
            WHERE 1 = 1
        """
        params = []

        if category:
            sql += " AND m.category = ?"
            params.append(category)

        if area:
            sql += " AND m.area = ?"
            params.append(area)

        if max_price is not None:
            sql += " AND m.price_per_unit <= ?"
            params.append(max_price)

        if condition:
            sql += " AND m.condition_label = ?"
            params.append(condition)

        if q:
            sql += " AND m.title LIKE ?"
            params.append(f"%{q}%")

        sql += " ORDER BY m.created_at DESC"

        rows = conn.execute(sql, params).fetchall()

        listings = []
        for row in rows:
            item = dict(row)
            image_path = item.pop("image_path", None)
            item["image_url"] = (
                "/" + image_path.lstrip("/")
                if image_path else None
            )
            listings.append(item)

        return {"listings": listings}
    finally:
        conn.close()


# --------------------------------------------------
# 3. SMART MATCHING
# POST /api/matches
# --------------------------------------------------

@app.post("/api/matches")
def get_matches(buyer: MatchRequest):
    try:
        buyer_data = buyer.model_dump()
        buyer_coordinates = get_coordinates(buyer.area)

        conn = get_connection()
        try:
            rows = conn.execute(
                """
                SELECT
                    m.*,
                    u.name AS seller_name,
                    a.ai_category,
                    a.ai_score,
                    a.suggested_use
                FROM materials m
                JOIN users u ON u.id = m.seller_id
                LEFT JOIN assessments a ON a.material_id = m.id
                WHERE m.status = 'available' AND m.quantity > 0
                """
            ).fetchall()
        finally:
            conn.close()

        buyer_for_scoring = {
            **buyer_data,
            "lat": buyer_coordinates["lat"],
            "lng": buyer_coordinates["lng"],
        }

        matches = []

        for row in rows:
            listing = dict(row)

            result = calculate_scores(listing, buyer_for_scoring)
            if result is None:
                continue

            image_path = listing.get("image_path")
            matches.append({
                "listing": {
                    "id": listing["id"],
                    "title": listing["title"],
                    "category": listing["category"],
                    "quantity": listing["quantity"],
                    "unit": listing["unit"],
                    "price_per_unit": listing["price_per_unit"],
                    "area": listing["area"],
                    "condition_label": listing["condition_label"],
                    "seller_name": listing["seller_name"],
                    "image_url": (
                        "/" + image_path.lstrip("/")
                        if image_path else None
                    ),
                },
                "distance_km": result["distance_km"],
                "score": result["score"],
                "breakdown": result["breakdown"],
            })

        matches.sort(
            key=lambda item: (
                -item["score"],
                item["listing"]["price_per_unit"],
            )
        )

        return {"matches": matches[:10]}

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


# --------------------------------------------------
# 4. RECORD TRANSACTION
# POST /api/transactions
# --------------------------------------------------

@app.post("/api/transactions", status_code=201)
def create_transaction(data: TransactionCreate):
    conn = get_connection()
    try:
        material = conn.execute(
            """
            SELECT m.*, u.name AS seller_name, u.phone AS seller_phone
            FROM materials m
            JOIN users u ON u.id = m.seller_id
            WHERE m.id = ?
            """,
            (data.material_id,),
        ).fetchone()

        if material is None:
            raise HTTPException(status_code=404, detail="Listing not found")

        if material["status"] != "available":
            raise HTTPException(status_code=400, detail="Listing is not available")

        if data.quantity <= 0 or data.quantity > material["quantity"]:
            raise HTTPException(
                status_code=400,
                detail="Quantity must be positive and cannot exceed available stock",
            )

        buyer_id = get_or_create_user(
        name=data.buyer.name,
        phone=data.buyer.phone or f"no-phone-{data.buyer.name}",
        role="buyer",
        )
        cursor = conn.execute(
            """
            INSERT INTO transactions (
                material_id, buyer_id, seller_id,
                quantity, price_per_unit, status
            )
            VALUES (?, ?, ?, ?, ?, 'completed')
            """,
            (
                data.material_id,
                buyer_id,
                material["seller_id"],
                data.quantity,
                material["price_per_unit"],
            ),
        )

        remaining_quantity = material["quantity"] - data.quantity

        new_status = "completed" if remaining_quantity == 0 else "available"

        conn.execute(
            """
            UPDATE materials
            SET quantity = ?, status = ?
            WHERE id = ?
            """,
            (remaining_quantity, new_status, data.material_id),
        )

        conn.commit()

        return {
            "id": cursor.lastrowid,
            "status": "completed",
            "remaining_quantity": remaining_quantity,
            "seller_contact": {
                "name": material["seller_name"],
                "phone": material["seller_phone"],
            },
        }

    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


# --------------------------------------------------
# 5. DASHBOARD AND IMPACT
# GET /api/dashboard
# --------------------------------------------------

@app.get("/api/dashboard")
def get_dashboard():
    conn = get_connection()
    try:
        total_listings = conn.execute(
            "SELECT COUNT(*) AS total FROM materials"
        ).fetchone()["total"]

        available_listings = conn.execute(
            "SELECT COUNT(*) AS total FROM materials WHERE status = 'available'"
        ).fetchone()["total"]

        transactions_completed = conn.execute(
            "SELECT COUNT(*) AS total FROM transactions WHERE status = 'completed'"
        ).fetchone()["total"]

        materials_reused_units = conn.execute(
            """
            SELECT COALESCE(SUM(quantity), 0) AS total
            FROM transactions
            WHERE status = 'completed'
            """
        ).fetchone()["total"]

        transaction_rows = conn.execute(
            """
            SELECT
                t.quantity, t.price_per_unit,
                m.category, m.unit
            FROM transactions t
            JOIN materials m ON m.id = t.material_id
            WHERE t.status = 'completed'
            """
        ).fetchall()

        recent_rows = conn.execute(
            """
            SELECT
                t.id, m.title, t.quantity, t.created_at
            FROM transactions t
            JOIN materials m ON m.id = t.material_id
            WHERE t.status = 'completed'
            ORDER BY t.created_at DESC
            LIMIT 10
            """
        ).fetchall()

        category_listing_rows = conn.execute(
            """
            SELECT category, COUNT(*) AS listings
            FROM materials
            GROUP BY category
            """
        ).fetchall()

    finally:
        conn.close()

    waste_diverted_kg = 0.0
    estimated_savings_inr = 0.0
    waste_by_category = {}

    for transaction in transaction_rows:
        category = transaction["category"]
        quantity = transaction["quantity"]
        price = transaction["price_per_unit"]
        unit = transaction["unit"]

        assumptions = IMPACT_ASSUMPTIONS.get(category)

        # The plan says to skip a transaction when its unit does not
        # match the category's demo assumption unit.
        if not assumptions or unit != assumptions["unit"]:
            continue

        impact = calculate_transaction_impact(category, quantity, price)
        if impact is None:
            continue

        waste = impact["waste_diverted_kg"]
        savings = impact["estimated_savings_inr"]

        waste_diverted_kg += waste
        estimated_savings_inr += savings
        waste_by_category[category] = (
            waste_by_category.get(category, 0) + waste
        )

    by_category = []
    for row in category_listing_rows:
        category = row["category"]
        by_category.append({
            "category": category,
            "listings": row["listings"],
            "waste_diverted_kg": round(
                waste_by_category.get(category, 0), 2
            ),
        })

    return {
        "total_listings": total_listings,
        "available_listings": available_listings,
        "transactions_completed": transactions_completed,
        "materials_reused_units": materials_reused_units,
        "waste_diverted_kg": round(waste_diverted_kg, 2),
        "estimated_savings_inr": round(estimated_savings_inr, 2),
        "by_category": by_category,
        "recent_transactions": [
            dict(row) for row in recent_rows
        ],
        "impact_note": "Impact figures are estimated, based on demo assumptions.",
    }


# --------------------------------------------------
# 6. LOCATIONS
# GET /api/locations
# --------------------------------------------------

@app.get("/api/locations")
def get_locations():
    return {"locations": get_locations_list()}
