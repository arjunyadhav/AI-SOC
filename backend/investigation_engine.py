from mitre_mapper import map_to_mitre


def investigate_incident(incident):
    risk_level = incident.get("risk_level", "UNKNOWN")
    risk_score = incident.get("risk_score", 0)
    title = incident.get("title", "")
    event_type = incident.get("event_type", "").upper()

    # Detect failed login events directly
    if event_type == "FAILED_LOGIN":
        likely_attack = "Brute Force / Credential Attack"

        if risk_level == "CRITICAL":
            summary = (
                f"A critical failed-login security incident was detected: {title}. "
                "The activity indicates a potential brute-force or credential attack."
            )

            recommendation = (
                "Immediately investigate the affected account, review authentication "
                "logs, and temporarily block the suspicious source."
            )

        else:
            summary = (
                f"A suspicious failed-login security incident was detected: {title}. "
                "The activity may indicate a potential credential attack."
            )

            recommendation = (
                "Review recent authentication activity, monitor the affected account, "
                "and investigate repeated login failures."
            )

    elif risk_level == "CRITICAL":
        likely_attack = "Brute Force / Credential Attack"

        summary = (
            f"A critical security incident was detected: {title}. "
            "The activity indicates a potential unauthorized access attempt."
        )

        recommendation = (
            "Immediately investigate the affected account, "
            "review authentication logs, and temporarily block the suspicious source."
        )

    elif risk_level == "HIGH":
        likely_attack = "Suspicious Authentication Activity"

        summary = (
            f"A high-risk security incident was detected: {title}. "
            "Further investigation is recommended."
        )

        recommendation = (
            "Review recent authentication activity and monitor the affected system."
        )

    else:
        likely_attack = "Unknown / Low Risk Activity"

        summary = (
            f"The incident was analyzed: {title}. "
            "No immediate critical action is required."
        )

        recommendation = (
            "Continue monitoring this activity for unusual behavior."
        )

    # Map attack to MITRE ATT&CK
    mitre = map_to_mitre(likely_attack)

    return {
        "risk_level": risk_level,
        "risk_score": risk_score,
        "likely_attack": likely_attack,
        "summary": summary,
        "recommendation": recommendation,
        "mitre": mitre
    }