from pathlib import Path
from fastapi import FastAPI, UploadFile, File
from ai.detector import SurvivorDetector
from datetime import datetime
from typing import List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


app = FastAPI(
    title="RESQ-AI API",
    description="AI-assisted disaster response prototype",
    version="0.1.0",

)

detector = SurvivorDetector()

# Allow the React frontend to communicate with the Python backend.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SurvivorDetection(BaseModel):
    id: int
    confidence: float
    priority: int
    latitude: float
    longitude: float
    source: str
    status: str


class Mission(BaseModel):
    mission_id: str
    target_id: int
    drone_id: str
    status: str
    route: List[str]


detections = [
    SurvivorDetection(
        id=17,
        confidence=94.0,
        priority=92,
        latitude=18.5204,
        longitude=73.8567,
        source="thermal + visual AI",
        status="detected",
    )
]


@app.get("/")
def root():
    return {
        "system": "RESQ-AI",
        "status": "online",
        "message": "Disaster response API is running",
        "timestamp": datetime.now().isoformat(),
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "resq-ai-backend",
    }


@app.get("/api/incident")
def incident():
    return {
        "incident_id": "INC-2026-001",
        "type": "Earthquake",
        "magnitude": 6.8,
        "severity": "HIGH",
        "location": {
            "latitude": 18.5204,
            "longitude": 73.8567,
        },
        "status": "ACTIVE",
    }


@app.get("/api/detections")
def get_detections():
    return {
        "count": len(detections),
        "detections": detections,
    }


@app.post("/api/detect")
def detect_survivor():
    detection = SurvivorDetection(
        id=18,
        confidence=96.0,
        priority=95,
        latitude=18.5230,
        longitude=73.8580,
        source="simulated thermal AI",
        status="detected",
    )

    detections.append(detection)

    return {
        "success": True,
        "detection": detection,
        "message": "Potential survivor detected",
    }


@app.post("/api/mission")
def create_mission():
    mission = Mission(
        mission_id="RESQ-M001",
        target_id=18,
        drone_id="D02",
        status="APPROVED",
        route=[
            "COMMAND",
            "SECTOR-B4",
            "SURVIVOR-18",
        ],
    )

    return {
        "success": True,
        "mission": mission,
        "message": "Rescue mission approved",
    }


@app.get("/api/drones")
def get_drones():
    return {
        "drones": [
            {
                "id": "D01",
                "status": "SEARCHING",
                "battery": 91,
            },
            {
                "id": "D02",
                "status": "MISSION",
                "battery": 83,
            },
            {
                "id": "D03",
                "status": "READY",
                "battery": 72,
            },
        ]
    }
@app.post("/api/ai/analyze")
async def analyze_image(file: UploadFile = File(...)):

    upload_dir = Path("uploads")
    upload_dir.mkdir(exist_ok=True)

    safe_filename = Path(file.filename).name
    file_path = upload_dir / safe_filename

    contents = await file.read()

    with open(file_path, "wb") as f:
        f.write(contents)

    detections = detector.detect(str(file_path))

    survivors = []

    for index, detection in enumerate(detections):

        confidence = detection["confidence"]

        priority = min(
            99,
            max(
                1,
                int(confidence + 3)
            )
        )

        survivors.append({
            "id": 100 + index,
            "confidence": confidence,
            "priority": priority,

            # Demo coordinates.
            # Later these will come from drone GPS.
            "latitude": 18.5230 + index * 0.001,
            "longitude": 73.8580 + index * 0.001,

            "source": "YOLO computer vision",
            "status": "detected",

            "bbox": detection["bbox"]
        })

    return {
        "success": True,
        "filename": safe_filename,
        "count": len(survivors),
        "survivors": survivors
    }
