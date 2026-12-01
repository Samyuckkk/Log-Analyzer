import json
import re


# Format 1: Standard application logs
# Example:
# 2025-03-14 09:12:01.924 INFO [api-gateway] POST /api/v1/cart 404 58ms

STANDARD_LOG_PATTERN = re.compile(
    r"^(?P<timestamp>\d{4}-\d{2}-\d{2} "
    r"\d{2}:\d{2}:\d{2}(?:\.\d+)?)\s+"
    r"(?P<level>DEBUG|INFO|WARN|WARNING|ERROR|CRITICAL)\s+"
    r"\[(?P<service>[^\]]+)\]\s+"
    r"(?P<message>.*)$",
    re.IGNORECASE
)


# Format 2: ISO timestamp logs
# Example:
# 2025-03-14T11:12:29+02:00 [payment-service] INFO authorization approved

ISO_LOG_PATTERN = re.compile(
    r"^(?P<timestamp>\d{4}-\d{2}-\d{2}T"
    r"\d{2}:\d{2}:\d{2}(?:\.\d+)?"
    r"(?:Z|[+-]\d{2}:\d{2}))\s+"
    r"\[(?P<service>[^\]]+)\]\s+"
    r"(?P<level>DEBUG|INFO|WARN|WARNING|ERROR|CRITICAL)\s+"
    r"(?P<message>.*)$",
    re.IGNORECASE
)


# Format 3: PostgreSQL logs
# Example:
# 2025-03-14 09:12:17 UTC [postgres-db] LOG: checkpoint complete

POSTGRES_LOG_PATTERN = re.compile(
    r"^(?P<timestamp>\d{4}-\d{2}-\d{2} "
    r"\d{2}:\d{2}:\d{2})\s+UTC\s+"
    r"\[(?P<service>[^\]]+)\]\s+"
    r"(?P<level>LOG|ERROR|FATAL|WARNING):\s*"
    r"(?P<message>.*)$",
    re.IGNORECASE
)


def parse_json_log(line):
    """
    Parses a JSON-formatted log entry.
    Returns None if the line is not valid JSON.
    """

    try:
        data = json.loads(line)

        if not isinstance(data, dict):
            return None

        timestamp = data.get("ts") or data.get("timestamp")

        if not timestamp:
            return None

        return {
            "timestamp": timestamp,
            "level": str(data.get("level", "UNKNOWN")).upper(),
            "service": data.get("service", "unknown"),
            "message": str(data.get("msg", data.get("message", ""))),
            "metadata": {
                key: value
                for key, value in data.items()
                if key not in {"ts", "timestamp", "level", "service", "msg", "message"}
            }
        }

    except (json.JSONDecodeError, TypeError, ValueError):
        return None


def parse_text_log(line):
    """
    Parses standard application, ISO timestamp,
    and PostgreSQL log formats.
    """

    patterns = [
        STANDARD_LOG_PATTERN,
        ISO_LOG_PATTERN,
        POSTGRES_LOG_PATTERN
    ]

    for pattern in patterns:
        match = pattern.match(line)

        if match:
            return {
                "timestamp": match.group("timestamp"),
                "level": match.group("level").upper(),
                "service": match.group("service"),
                "message": match.group("message"),
                "metadata": {}
            }

    return None


def parse_log_text(log_text):
    """
    Parses complete log text into structured log records.

    Preserves original source line numbers.
    Also attaches multiline stack-trace continuations
    to the preceding log entry.
    """

    parsed_logs = []

    for line_number, raw_line in enumerate(log_text.splitlines(), start=1):

        line = raw_line.strip()

        if not line:
            continue

        # Try JSON format first
        parsed = parse_json_log(line)

        # If not JSON, try supported text formats
        if parsed is None:
            parsed = parse_text_log(line)

        # If neither parser recognizes the line,
        # treat it as a continuation of the previous entry
        if parsed is None:

            if parsed_logs:
                previous = parsed_logs[-1]

                previous["message"] += "\n" + line
                previous["raw_lines"].append(raw_line)
                previous["line_numbers"].append(line_number)

            else:
                parsed_logs.append({
                    "timestamp": None,
                    "level": "UNKNOWN",
                    "service": "unknown",
                    "message": line,
                    "metadata": {},
                    "line_number": line_number,
                    "line_numbers": [line_number],
                    "raw_lines": [raw_line]
                })

            continue

        # Store source information with every parsed record
        parsed["line_number"] = line_number
        parsed["line_numbers"] = [line_number]
        parsed["raw_lines"] = [raw_line]

        parsed_logs.append(parsed)

    return parsed_logs
