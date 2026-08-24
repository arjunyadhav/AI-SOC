from datetime import datetime, timedelta


# Track failed login attempts by IP address
failed_attempts = {}


def calculate_risk(event):
    event_type = event.get("event_type", "")
    severity = event.get("severity", "LOW")
    source_ip = event.get("source_ip", "Unknown")

    risk_score = 0
    risk_level = "LOW"

    # Base score from severity
    severity_scores = {
        "LOW": 20,
        "MEDIUM": 40,
        "HIGH": 60,
        "CRITICAL": 90
    }

    risk_score = severity_scores.get(severity.upper(), 20)

    # Detect repeated failed logins
    if event_type == "FAILED_LOGIN":

        now = datetime.now()

        if source_ip not in failed_attempts:
            failed_attempts[source_ip] = []

        # Add current attempt
        failed_attempts[source_ip].append(now)

        # Keep only attempts from the last 5 minutes
        cutoff_time = now - timedelta(minutes=5)

        failed_attempts[source_ip] = [
            attempt
            for attempt in failed_attempts[source_ip]
            if attempt > cutoff_time
        ]

        attempt_count = len(failed_attempts[source_ip])

        # Increase risk based on repeated attempts
        if attempt_count == 1:
            risk_score = max(risk_score, 30)

        elif attempt_count <= 2:
            risk_score = max(risk_score, 50)

        elif attempt_count <= 4:
            risk_score = max(risk_score, 70)

        else:
            risk_score = 90

    # Determine risk level
    if risk_score >= 80:
        risk_level = "CRITICAL"

    elif risk_score >= 60:
        risk_level = "HIGH"

    elif risk_score >= 40:
        risk_level = "MEDIUM"

    else:
        risk_level = "LOW"

    return {
        "risk_score": risk_score,
        "risk_level": risk_level
    }