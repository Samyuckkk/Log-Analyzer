
from fastapi import FastAPI, UploadFile, File, HTTPException

from app.parser import parse_log_text
from app.detector import detect_incidents
from app.grouper import group_incidents
from app.llm_analyzer import analyze_incident

app = FastAPI(
    title="LogLens AI",
    description="AI-powered application log analyzer",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to LogLens AI",
        "status": "running"
    }


@app.post("/analyze")
async def analyze_logs(file: UploadFile = File(...)):

    if not file.filename.lower().endswith((".log", ".txt")):
        raise HTTPException(
            status_code=400,
            detail="Only .log and .txt files are supported"
        )

    try:
        content = await file.read()

        if not content:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty"
            )

        log_text = content.decode("utf-8")

        parsed_logs = parse_log_text(log_text)
        detections = detect_incidents(parsed_logs)
        incidents = group_incidents(detections)

        analyses = []

        for incident in incidents:
            analysis = analyze_incident(incident)
            analyses.append(analysis)

        return {
            "filename": file.filename,
            "total_logs": len(parsed_logs),
            "total_detections": len(detections),
            "total_incidents": len(incidents),
            "incidents": analyses
        }

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="File must use UTF-8 encoding"
        )

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    finally:
        await file.close()
