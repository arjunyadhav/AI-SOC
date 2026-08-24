import win32evtlog
import requests
import time


API_URL = "http://127.0.0.1:8000/events"

SERVER = "localhost"
LOG_TYPE = "Security"

processed_records = set()


def send_to_ai_soc(username, source_ip):
    """Send a real Windows failed-login event to AI-SOC."""

    if not username or username == "-":
        username = "Unknown"

    if not source_ip or source_ip in ["-", "::1"]:
        source_ip = "Unknown"

    payload = {
        "source_ip": source_ip,
        "username": username,
        "event_type": "FAILED_LOGIN",
        "severity": "HIGH",
        "message": (
            f"Real Windows failed login detected for user "
            f"'{username}' from IP '{source_ip}'"
        )
    }

    try:
        response = requests.post(
            API_URL,
            json=payload,
            timeout=10
        )

        print("\n[AI-SOC] Security event detected")

        if response.status_code in [200, 201]:
            print("[AI-SOC] Event sent successfully")
            print("[AI-SOC] Response:", response.json())
        else:
            print("[AI-SOC] Failed to send event")
            print("[AI-SOC] Response:", response.text)

    except requests.exceptions.RequestException as error:
        print("[AI-SOC] API connection error:", error)


def get_failed_login_details(event):
    """Extract details from Windows Event ID 4625."""

    data = event.StringInserts

    username = "SYSTEM / UNKNOWN"
    source_ip = "UNKNOWN"
    process = "UNKNOWN"
    logon_type = "UNKNOWN"

    if data:
        print("[WINDOWS] Raw Event Data:")
        print(data)

        # Target username
        if len(data) > 5 and data[5] and data[5] != "-":
            username = data[5]

        # Logon type
        if len(data) > 10:
            logon_type = data[10]

        # Process responsible
        if len(data) > 18 and data[18]:
            process = data[18]

        # Source IP
        if len(data) > 19 and data[19]:
            source_ip = data[19]

    return username, source_ip, process, logon_type
def monitor_windows_events():

    print("=" * 55)
    print(" AI-SOC WINDOWS SECURITY LOG MONITOR")
    print("=" * 55)
    print("Monitoring Windows Security Event ID: 4625")
    print("Waiting for NEW failed login events...")
    print("Press CTRL + C to stop")
    print("=" * 55)

    handle = win32evtlog.OpenEventLog(
        SERVER,
        LOG_TYPE
    )

    flags = (
        win32evtlog.EVENTLOG_SEQUENTIAL_READ
        | win32evtlog.EVENTLOG_BACKWARDS_READ
    )

    # Mark existing failed-login records as already processed.
    existing_events = win32evtlog.ReadEventLog(
        handle,
        flags,
        0
    )

    if existing_events:
        for event in existing_events:
            if event.EventID == 4625:
                processed_records.add(event.RecordNumber)

    print("\n[AI-SOC] Monitor initialized successfully.")
    print("[AI-SOC] Watching for new Windows failed-login events...\n")

    while True:

        try:
            events = win32evtlog.ReadEventLog(
                handle,
                flags,
                0
            )

            if events:

                for event in events:

                    if event.EventID != 4625:
                        continue

                    if event.RecordNumber in processed_records:
                        continue

                    processed_records.add(event.RecordNumber)

                    print(
                        f"\n[WINDOWS] Failed login detected "
                        f"(Record: {event.RecordNumber})"
                    )

                    try:
                        username, source_ip, process, logon_type = get_failed_login_details(event)

                        print(f"[WINDOWS] Username: {username}")
                        print(f"[WINDOWS] Source IP: {source_ip}")
                        print(f"[WINDOWS] Process: {process}")
                        print(f"[WINDOWS] Logon Type: {logon_type}")

                        send_to_ai_soc(
                            username,
                            source_ip
                        )

                    except Exception as error:
                        print(
                            "[AI-SOC] Error processing event:",
                            error
                        )

            time.sleep(5)

        except Exception as error:
            print(
                "[AI-SOC] Monitoring error:",
                error
            )

            time.sleep(5)


if __name__ == "__main__":

    try:
        monitor_windows_events()

    except KeyboardInterrupt:
        print("\nAI-SOC Log Monitor stopped.")