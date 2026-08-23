def calculate_risk(event):
    """
    Calculate a basic risk score for a security event.
    """

    severity_scores = {
        "LOW": 20,
        "MEDIUM": 40,
        "HIGH": 70,
        "CRITICAL": 90
    }

    severity = event.get("severity", "LOW").upper()

    score = severity_scores.get(severity, 20)

    if event.get("event_type") == "FAILED_LOGIN":
        score += 10

    score = min(score, 100)

    if score >= 80:
        risk_level = "CRITICAL"
    elif score >= 60:
        risk_level = "HIGH"
    elif score >= 40:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "risk_score": score,
        "risk_level": risk_level
    }