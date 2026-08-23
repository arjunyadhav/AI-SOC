def map_to_mitre(likely_attack):

    attack = likely_attack.lower()

    if "brute force" in attack or "credential" in attack:
        return {
            "technique_id": "T1110",
            "technique_name": "Brute Force",
            "tactic": "Credential Access"
        }

    elif "phishing" in attack:
        return {
            "technique_id": "T1566",
            "technique_name": "Phishing",
            "tactic": "Initial Access"
        }

    elif "malware" in attack:
        return {
            "technique_id": "T1204",
            "technique_name": "User Execution",
            "tactic": "Execution"
        }

    elif "privilege" in attack:
        return {
            "technique_id": "T1068",
            "technique_name": "Exploitation for Privilege Escalation",
            "tactic": "Privilege Escalation"
        }

    else:
        return {
            "technique_id": "UNKNOWN",
            "technique_name": "Unknown Technique",
            "tactic": "Unknown"
        }