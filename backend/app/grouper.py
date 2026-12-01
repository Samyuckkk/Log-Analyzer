
from datetime import timezone
from dateutil import parser as date_parser


# Maximum time gap between detections belonging
# to the same incident.
MAX_GAP_MINUTES = 5


def normalize_timestamp(timestamp):
    """
    Convert timestamps into timezone-aware UTC datetimes.

    Timestamps without timezone information are treated as UTC,
    which matches the standard timestamps in our sample logs.
    """

    if not timestamp:
        return None

    try:
        parsed = date_parser.parse(timestamp)

        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)

        return parsed.astimezone(timezone.utc)

    except (ValueError, TypeError, OverflowError):
        return None


def group_incidents(detections):
    """
    Group related detection events by incident type and time.

    Two consecutive detections of the same type are grouped
    when their time difference is within MAX_GAP_MINUTES.
    """

    # Prepare detections with normalized timestamps
    valid_detections = []

    for detection in detections:

        normalized_time = normalize_timestamp(
            detection.get("timestamp")
        )

        if normalized_time is None:
            continue

        valid_detections.append({
            **detection,
            "_normalized_timestamp": normalized_time
        })

    # Group similar incident types together
    valid_detections.sort(
        key=lambda item: (
            item["incident_type"],
            item["_normalized_timestamp"]
        )
    )

    incidents = []

    for detection in valid_detections:

        incident = None

        # Check whether the latest incident of this type
        # is close enough in time to include this detection.
        if incidents:
            latest = incidents[-1]

            if latest["incident_type"] == detection["incident_type"]:

                time_gap = (
                    detection["_normalized_timestamp"]
                    - latest["_last_datetime"]
                ).total_seconds() / 60

                if time_gap <= MAX_GAP_MINUTES:
                    incident = latest

        # Create a new incident if no suitable group exists
        if incident is None:

            incident = {
                "incident_type": detection["incident_type"],
                "severity": detection["severity"],
                "description": detection["description"],
                "start_time": detection["timestamp"],
                "end_time": detection["timestamp"],
                "services": [],
                "events": [],
                "evidence_line_numbers": [],
                "_last_datetime": detection["_normalized_timestamp"]
            }

            incidents.append(incident)

        # Add the detection to its incident
        incident["events"].append({
            key: value
            for key, value in detection.items()
            if key != "_normalized_timestamp"
        })

        service = detection.get("service")

        if service and service not in incident["services"]:
            incident["services"].append(service)

        for line_number in detection.get("line_numbers", []):

            if line_number not in incident["evidence_line_numbers"]:
                incident["evidence_line_numbers"].append(line_number)

        incident["end_time"] = detection["timestamp"]
        incident["_last_datetime"] = detection["_normalized_timestamp"]

    # Sort incidents chronologically and assign IDs
    incidents.sort(
        key=lambda item: normalize_timestamp(item["start_time"])
    )

    for index, incident in enumerate(incidents, start=1):
        incident["incident_id"] = f"INC-{index:03d}"

        incident["evidence_line_numbers"].sort()

        # Internal field, not needed in API responses
        del incident["_last_datetime"]

    return incidents
