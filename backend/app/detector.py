import re


# Each rule identifies a known failure pattern.
# We use regex so that slightly different log messages
# can still match the same incident category.

DETECTION_RULES = [
    {
        "incident_type": "database_connection_exhaustion",
        "severity": "CRITICAL",
        "description": "Database connection limit or connection pool exhaustion",
        "patterns": [
            r"remaining connection slots are reserved",
            r"too many connections",
            r"connection pool.*exhaust",
            r"timeout acquiring database connection",
            r"active[=:]\s*(\d+).*max[=:]\s*\1",
        ],
    },
    {
        "incident_type": "payment_tls_failure",
        "severity": "HIGH",
        "description": "Payment provider TLS or certificate validation failure",
        "patterns": [
            r"TLS handshake failed",
            r"SSLHandshakeException",
            r"PKIX path validation failed",
            r"CertPathValidatorException",
            r"CertificateExpiredException",
            r"certificate.*expired",
        ],
    },
    {
        "incident_type": "application_memory_failure",
        "severity": "CRITICAL",
        "description": "Application memory exhaustion or Java heap failure",
        "patterns": [
            r"OutOfMemoryError",
            r"Java heap space",
            r"memory allocation failed",
        ],
    },
]


def detect_incidents(parsed_logs):
    """
    Scan parsed log records and identify known failure signals.

    Returns a list of detection events.
    Each event retains the original log record and source line numbers.
    """

    detections = []

    for log in parsed_logs:

        message = log.get("message", "")
        metadata = log.get("metadata", {})

        # Include metadata because some important errors
        # may be stored in JSON fields instead of the message.
        searchable_text = message + " " + str(metadata)

        for rule in DETECTION_RULES:

            matched = any(
                re.search(pattern, searchable_text, re.IGNORECASE)
                for pattern in rule["patterns"]
            )

            if matched:

                detections.append({
                    "incident_type": rule["incident_type"],
                    "severity": rule["severity"],
                    "description": rule["description"],
                    "timestamp": log.get("timestamp"),
                    "service": log.get("service"),
                    "message": message,
                    "line_number": log.get("line_number"),
                    "line_numbers": log.get("line_numbers", []),
                    "metadata": metadata,
                })

                # One log record can match only one category
                # for now, so stop checking other rules.
                break

    return detections
