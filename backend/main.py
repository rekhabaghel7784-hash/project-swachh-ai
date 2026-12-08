"""
Optional Python FastAPI + SQLite backend for PROJECT SWACHH AI (Jabalpur).
Use when running a standalone Python API alongside the React + Vite frontend.
"""

from datetime import datetime, timezone
import sqlite3
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DB_PATH = Path(__file__).resolve().parent / "swachh_jabalpur.db"

app = FastAPI(
    title="PROJECT SWACHH AI API",
    description="Jabalpur Smart Waste Management API (FastAPI + SQLite)",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS complaints (
                id TEXT PRIMARY KEY,
                ward TEXT NOT NULL,
                location_text TEXT NOT NULL,
                category TEXT NOT NULL,
                priority TEXT NOT NULL,
                description TEXT NOT NULL,
                status TEXT NOT NULL,
                alias TEXT NOT NULL,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS hotspots (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                ward TEXT NOT NULL,
                type TEXT NOT NULL,
                lat REAL NOT NULL,
                lng REAL NOT NULL,
                severity TEXT NOT NULL,
                estimated_load_kg INTEGER NOT NULL,
                status TEXT NOT NULL,
                notes TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )


init_db()


class ComplaintCreate(BaseModel):
    ward: str = Field(..., min_length=2)
    location_text: str = Field(..., min_length=5)
    category: str = Field(..., min_length=3)
    priority: str = Field(default="Medium")
    description: str = Field(..., min_length=10)
    alias: Optional[str] = Field(default="Anonymous Citizen", max_length=32)


class ComplaintStatusUpdate(BaseModel):
    status: str = Field(..., pattern="^(Pending|In Progress|Resolved)$")


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "PROJECT SWACHH AI FastAPI", "city": "Jabalpur"}


@app.get("/complaints")
def list_complaints():
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM complaints ORDER BY created_at DESC").fetchall()
        return [dict(r) for r in rows]


@app.post("/complaints", status_code=201)
def create_complaint(payload: ComplaintCreate):
    now = datetime.now(timezone.utc).isoformat()
    complaint_id = f"SWC-JBP-{int(datetime.now().timestamp()) % 10000:04d}"
    with get_conn() as conn:
        conn.execute(
            """
            INSERT INTO complaints (id, ward, location_text, category, priority, description, status, alias, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?, ?)
            """,
            (
                complaint_id,
                payload.ward,
                payload.location_text,
                payload.category,
                payload.priority,
                payload.description,
                payload.alias or "Anonymous Citizen",
                now,
                now,
            ),
        )
    return {"id": complaint_id, "status": "Pending", "created_at": now}


@app.patch("/complaints/{complaint_id}")
def update_complaint_status(complaint_id: str, payload: ComplaintStatusUpdate):
    now = datetime.now(timezone.utc).isoformat()
    with get_conn() as conn:
        cur = conn.execute(
            "UPDATE complaints SET status = ?, updated_at = ? WHERE id = ?",
            (payload.status, now, complaint_id),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Complaint not found")
    return {"id": complaint_id, "status": payload.status, "updated_at": now}
