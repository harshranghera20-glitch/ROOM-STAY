"""
RoomStay - Python FastAPI Backend & Partner Admin System
Built for Harsh (Primary Admin) and Vansh (Partner Admin)
Optimized for Apple Silicon Mac M4 256GB with SQLite & Cloudflare R2 / S3 Storage Strategy.
"""

import os
import sqlite3
import json
from typing import List, Optional
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import qrcode
import io
import base64

app = FastAPI(
    title="RoomStay Partner Backend",
    description="Gurugram & Faridabad Room Discovery, Direct Negotiation, and UPI Fee Settlement System",
    version="1.0.0"
)

# Enable CORS for local React dev server and production URLs
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(__file__), "roomstay.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Rooms table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS rooms (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        city TEXT NOT NULL,
        locality TEXT NOT NULL,
        address TEXT NOT NULL,
        lat REAL,
        lng REAL,
        price INTEGER NOT NULL,
        original_price INTEGER,
        deposit INTEGER NOT NULL,
        room_type TEXT,
        furnishing TEXT,
        nearest_metro TEXT,
        metro_distance_m INTEGER,
        walking_time_min INTEGER,
        student_friendly INTEGER DEFAULT 1,
        working_pro_friendly INTEGER DEFAULT 1,
        verified INTEGER DEFAULT 1,
        owner_name TEXT,
        owner_phone TEXT,
        description TEXT,
        food_included INTEGER DEFAULT 0,
        image_urls TEXT
    )
    """)
    
    # Bookings & Platform Fee Settlements (Harsh & Vansh revenue)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS settlements (
        id TEXT PRIMARY KEY,
        room_id TEXT,
        room_title TEXT,
        city TEXT,
        locality TEXT,
        renter_name TEXT,
        renter_phone TEXT,
        agreed_rent INTEGER,
        deposit_amount INTEGER,
        platform_fee INTEGER,
        upi_id_used TEXT,
        transaction_ref TEXT,
        paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'confirmed'
    )
    """)
    
    # Admin Settings
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS admin_config (
        key TEXT PRIMARY KEY,
        value TEXT
    )
    """)
    
    # Seed default Harsh & Vansh admin config if empty
    cursor.execute("SELECT COUNT(*) FROM admin_config")
    if cursor.fetchone()[0] == 0:
        default_config = {
            "harsh_upi": "harshranghera20@oksbi",
            "vansh_upi": "vansh.roomstay@upi",
            "active_upi": "harshranghera20@oksbi",
            "partner_name": "Harsh Ranghera (RoomStay Founder)",
            "fee_type": "flat",
            "flat_fee": 499,
            "percentage_fee": 3.5,
            "fee_payer": "renter",
            "master_key_harsh": "HARSH-SUPERADMIN-2026",
            "master_key_vansh": "VANSH-ADMIN-2026",
            "security_answer": "Gurugram"
        }
        for k, v in default_config.items():
            cursor.execute("INSERT INTO admin_config (key, value) VALUES (?, ?)", (k, str(v)))
            
    conn.commit()
    conn.close()

init_db()

# Models
class RoomModel(BaseModel):
    id: str
    title: str
    city: str
    locality: str
    address: str
    lat: float
    lng: float
    price: int
    deposit: int
    room_type: str
    furnishing: str
    nearest_metro: str
    metro_distance_m: int
    walking_time_min: int
    student_friendly: bool
    verified: bool
    owner_name: str
    owner_phone: str
    owner_email: Optional[str] = None
    description: str
    food_included: bool
    image_urls: List[str]

class NegotiationRequest(BaseModel):
    room_id: str
    proposed_rent: int
    user_note: str

class SettlementRequest(BaseModel):
    room_id: str
    room_title: str
    city: str
    locality: str
    renter_name: str
    renter_phone: str
    agreed_rent: int
    deposit_amount: int
    platform_fee: int
    owner_amount: Optional[int] = 0
    owner_email: Optional[str] = None
    transaction_ref: str

class ScrapeRequest(BaseModel):
    raw_text: str

# API Routes
@app.get("/")
def home():
    return {
        "app": "RoomStay API",
        "partners": ["Harsh (Primary Admin)", "Vansh (Partner Admin)"],
        "status": "online",
        "supported_cities": ["Gurugram", "Faridabad"],
        "active_upi": "harshranghera20@okaxis"
    }

@app.get("/api/rooms")
def get_rooms(city: Optional[str] = None):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    if city and city != "All":
        cursor.execute("SELECT * FROM rooms WHERE city = ?", (city,))
    else:
        cursor.execute("SELECT * FROM rooms")
    rows = cursor.fetchall()
    conn.close()
    return {"count": len(rows), "rooms": rows}

@app.post("/api/negotiate/evaluate")
def evaluate_negotiation(data: NegotiationRequest):
    """
    Intelligent room negotiation engine: evaluates student offers against market rents.
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT price FROM rooms WHERE id = ?", (data.room_id,))
    row = cursor.fetchone()
    conn.close()
    
    listed_price = row[0] if row else 12000
    discount = listed_price - data.proposed_rent
    discount_pct = (discount / listed_price) * 100
    
    if discount_pct <= 10:
        return {
            "status": "accepted",
            "agreed_rent": data.proposed_rent,
            "message": f"Owner accepted your offer of ₹{data.proposed_rent:,}/month!"
        }
    elif discount_pct <= 22:
        counter = round((listed_price + data.proposed_rent) / 2)
        return {
            "status": "counter_offer",
            "counter_rent": counter,
            "message": f"Owner proposed middle counter at ₹{counter:,}/month."
        }
    else:
        bottom_price = round(listed_price * 0.9)
        return {
            "status": "declined",
            "counter_rent": bottom_price,
            "message": f"Offer too steep. Lowest acceptable rent is ₹{bottom_price:,}/month."
        }

@app.get("/api/upi/qr")
def get_upi_qr(amount: int, note: str = "RoomStay Fee"):
    """
    Generates standard Indian UPI QR code image stream.
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT value FROM admin_config WHERE key = 'active_upi'")
    active_upi = cursor.fetchone()[0]
    cursor.execute("SELECT value FROM admin_config WHERE key = 'partner_name'")
    partner_name = cursor.fetchone()[0]
    conn.close()
    
    upi_payload = f"upi://pay?pa={active_upi}&pn={partner_name}&am={amount}.00&cu=INR&tn={note}"
    
    qr = qrcode.QRCode(box_size=8, border=2)
    qr.add_data(upi_payload)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    b64_qr = base64.b64encode(buffer.getvalue()).decode("utf-8")
    
    return {
        "upi_url": upi_payload,
        "qr_base64": f"data:image/png;base64,{b64_qr}",
        "payee_upi": active_upi,
        "amount": amount
    }

@app.post("/api/settlement/confirm")
def confirm_settlement(data: SettlementRequest):
    """
    Records completed booking fee cutout into Harsh & Vansh revenue ledger.
    """
    settle_id = f"RS-SETTLE-{int(os.urandom(3).hex(), 16)}"
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT value FROM admin_config WHERE key = 'active_upi'")
    active_upi = cursor.fetchone()[0]
    
    cursor.execute("""
    INSERT INTO settlements (
        id, room_id, room_title, city, locality, renter_name, renter_phone,
        agreed_rent, deposit_amount, platform_fee, upi_id_used, transaction_ref
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        settle_id, data.room_id, data.room_title, data.city, data.locality,
        data.renter_name, data.renter_phone, data.agreed_rent, data.deposit_amount,
        data.platform_fee, active_upi, data.transaction_ref
    ))
    conn.commit()
    conn.close()
    
    return {
        "status": "success",
        "settlement_id": settle_id,
        "message": "Room successfully settled! Platform fee credited to Harsh & Vansh."
    }

@app.get("/api/admin/analytics")
def get_admin_analytics(admin_key: Optional[str] = Header(None)):
    """
    Harsh and Vansh partner analytics ledger.
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT SUM(platform_fee), COUNT(*) FROM settlements")
    total_fee, total_deals = cursor.fetchone()
    
    cursor.execute("SELECT * FROM settlements ORDER BY paid_at DESC LIMIT 50")
    recent_settlements = cursor.fetchall()
    conn.close()
    
    return {
        "total_revenue": total_fee or 0,
        "total_settled_deals": total_deals or 0,
        "recent_settlements": recent_settlements
    }

if __name__ == "__main__":
    import uvicorn
    print("RoomStay Backend running on http://127.0.0.1:8000")
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
