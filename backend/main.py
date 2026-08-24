from investigation_engine import investigate_incident
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import get_connection
from models import SecurityEvent
from risk_engine import calculate_risk


app = FastAPI(
    title="AI-SOC",
    description="Autonomous AI Cybersecurity Analyst",
    version="0.1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------------------------
# ROOT API
# ----------------------------

@app.get("/")
def root():
    return {
        "project": "AI-SOC",
        "status": "running",
        "message": "Autonomous AI Cybersecurity Analyst API"
    }


# ----------------------------
# HEALTH CHECK
# ----------------------------

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


# ----------------------------
# DATABASE HEALTH
# ----------------------------

@app.get("/db-health")
def database_health():
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT 1;")
        result = cursor.fetchone()

        cursor.close()
        conn.close()

        return {
            "database": "connected",
            "test": result[0]
        }

    except Exception as e:
        return {
            "database": "error",
            "message": str(e)
        }


# ----------------------------
# CREATE SECURITY EVENT
# ----------------------------

@app.post("/events")
def create_event(event: SecurityEvent):

    risk = calculate_risk({
    "event_type": event.event_type,
    "severity": event.severity,
    "source_ip": event.source_ip
})

    conn = get_connection()
    cursor = conn.cursor()

    try:

        # Check whether the exact same event already exists
        cursor.execute(
            """
            SELECT id
            FROM security_events
            WHERE source_ip = %s
              AND username = %s
              AND event_type = %s
              AND severity = %s
              AND message = %s
            ORDER BY timestamp DESC
            LIMIT 1;
            """,
            (
                event.source_ip,
                event.username,
                event.event_type,
                event.severity,
                event.message,
            ),
        )

        existing_event = cursor.fetchone()

        # Ignore duplicate event
        if existing_event:
            return {
                "message": "Duplicate security event ignored",
                "event_id": existing_event[0],
                "duplicate": True
            }

        # Insert security event
        cursor.execute(
            """
            INSERT INTO security_events
            (source_ip, username, event_type, severity, message)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING id;
            """,
            (
                event.source_ip,
                event.username,
                event.event_type,
                event.severity,
                event.message,
            ),
        )

        event_id = cursor.fetchone()[0]

        incident_id = None

        # Create incident for high-risk event
        if risk["risk_score"] >= 60:

            cursor.execute(
                """
                INSERT INTO incidents
                (event_id, title, risk_score, risk_level)
                VALUES (%s, %s, %s, %s)
                RETURNING id;
                """,
                (
                    event_id,
                    event.message,
                    risk["risk_score"],
                    risk["risk_level"],
                ),
            )

            incident_id = cursor.fetchone()[0]

        conn.commit()

        return {
            "message": "Security event stored successfully",
            "event_id": event_id,
            "risk_score": risk["risk_score"],
            "risk_level": risk["risk_level"],
            "incident_id": incident_id,
            "duplicate": False
        }

    except Exception as e:
        conn.rollback()
        raise e

    finally:
        cursor.close()
        conn.close()


# ----------------------------
# GET SECURITY EVENTS
# ----------------------------

@app.get("/events")
def get_events():

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT
            id,
            timestamp,
            source_ip,
            username,
            event_type,
            severity,
            message
        FROM security_events
        ORDER BY timestamp DESC;
        """
    )

    rows = cursor.fetchall()

    cursor.close()
    conn.close()

    events = []

    for row in rows:
        events.append({
            "id": row[0],
            "timestamp": row[1],
            "source_ip": row[2],
            "username": row[3],
            "event_type": row[4],
            "severity": row[5],
            "message": row[6]
        })

    return events


# ----------------------------
# GET INCIDENTS
# ----------------------------

@app.get("/incidents")
def get_incidents():

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT
            id,
            event_id,
            title,
            risk_score,
            risk_level,
            status,
            created_at
        FROM incidents
        ORDER BY created_at DESC;
        """
    )

    rows = cursor.fetchall()

    cursor.close()
    conn.close()

    incidents = []

    for row in rows:
        incidents.append({
            "id": row[0],
            "event_id": row[1],
            "title": row[2],
            "risk_score": row[3],
            "risk_level": row[4],
            "status": row[5],
            "created_at": row[6]
        })

    return incidents


# ----------------------------
# UPDATE INCIDENT STATUS
# ----------------------------

@app.put("/incidents/{incident_id}/status")
def update_incident_status(
    incident_id: int,
    status: str
):

    conn = get_connection()

    try:
        cursor = conn.cursor()

        cursor.execute(
            """
            UPDATE incidents
            SET status = %s
            WHERE id = %s
            RETURNING id, status;
            """,
            (
                status.upper(),
                incident_id
            ),
        )

        result = cursor.fetchone()

        if result is None:
            return {
                "error": "Incident not found"
            }

        conn.commit()

        return {
            "message": "Incident status updated successfully",
            "incident_id": result[0],
            "status": result[1]
        }

    except Exception as e:
        conn.rollback()
        raise e

    finally:
        cursor.close()
        conn.close()


# ----------------------------
# AI INCIDENT INVESTIGATION
# ----------------------------

# ----------------------------
# AI INCIDENT INVESTIGATION
# ----------------------------

@app.get("/incidents/{incident_id}/investigate")
def investigate(incident_id: int):

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT
            incidents.id,
            incidents.title,
            incidents.risk_score,
            incidents.risk_level,
            security_events.event_type
        FROM incidents
        JOIN security_events
            ON incidents.event_id = security_events.id
        WHERE incidents.id = %s;
        """,
        (incident_id,)
    )

    row = cursor.fetchone()

    cursor.close()
    conn.close()

    if row is None:
        return {
            "error": "Incident not found"
        }

    incident = {
        "id": row[0],
        "title": row[1],
        "risk_score": row[2],
        "risk_level": row[3],
        "event_type": row[4]
    }

    result = investigate_incident(incident)

    return {
        "incident_id": incident_id,
        "investigation": result
    }