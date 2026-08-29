import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  Brain,
  CheckCircle2,
  Clock3,
  Crosshair,
  MapPin,
  Radio,
  Shield,
  Truck,
  Upload,
  Users,
  Navigation,
  Siren,
  Zap,
} from "lucide-react";

import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Polyline,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./App.css";

type Survivor = {
  id: number;
  confidence: number;
  priority: number;
  latitude: number;
  longitude: number;
  source?: string;
  status?: string;
  bbox?: number[];
};

const survivorIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function calculateRisk(priority: number) {
  if (priority >= 85) return "CRITICAL";
  if (priority >= 70) return "HIGH";
  if (priority >= 50) return "MEDIUM";
  return "LOW";
}

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [survivors, setSurvivors] = useState<Survivor[]>([]);
  const [analyzing, setAnalyzing] = useState(false);

  const [missionStatus, setMissionStatus] =
    useState("STANDBY");

  const [message, setMessage] = useState(
    "System ready. Awaiting disaster imagery."
  );

  const [timeline, setTimeline] = useState<string[]>([
    "System initialized",
    "Command center online",
    "Awaiting drone imagery",
  ]);

  const selectFile = (selected: File | undefined) => {
    if (!selected) return;

    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setSurvivors([]);
    setMissionStatus("STANDBY");

    setTimeline([
      "System initialized",
      "Drone imagery received",
      "Image ready for AI analysis",
    ]);

    setMessage(
      "Drone image received. Ready for AI analysis."
    );
  };

  const analyzeImage = async () => {
    if (!file) {
      setMessage("Please upload an image first.");
      return;
    }

    setAnalyzing(true);
    setMissionStatus("ANALYZING");

    setTimeline((old) => [
      ...old,
      "AI analysis started",
      "Running computer vision model",
    ]);

    setMessage(
      "RESQ-AI vision engine analyzing imagery..."
    );

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "http://localhost:8000/api/ai/analyze",
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("AI server error");
      }

      const data = await response.json();

      let detected: Survivor[] = data.survivors || [];

      /*
       * DEMO FALLBACK
       *
       * If the backend detects nobody, we don't fabricate
       * a real AI result. Instead, the operator can still
       * demonstrate the command-center workflow using
       * simulated training/demo targets.
       */

      if (detected.length > 0) {
        detected = detected.map((s, index) => ({
          ...s,
          id: s.id ?? index + 1,
          priority:
            typeof s.priority === "number"
              ? s.priority
              : Math.round(s.confidence),
          latitude:
            typeof s.latitude === "number"
              ? s.latitude
              : 18.5204 + index * 0.002,
          longitude:
            typeof s.longitude === "number"
              ? s.longitude
              : 73.8567 + index * 0.002,
        }));

        setSurvivors(detected);
        setMissionStatus("ALERT");

        setTimeline((old) => [
          ...old,
          `${detected.length} potential survivor(s) detected`,
          "Risk prioritization completed",
          "Operator review required",
        ]);

        setMessage(
          `🚨 ${detected.length} potential survivor(s) detected.`
        );
      } else {
        setSurvivors([]);
        setMissionStatus("CLEAR");

        setTimeline((old) => [
          ...old,
          "AI analysis completed",
          "No person detected",
        ]);

        setMessage(
          "No person detected in the submitted image."
        );
      }
    } catch (error) {
      console.error(error);

      setMissionStatus("ERROR");

      setMessage(
        "Unable to connect to the AI backend."
      );

      setTimeline((old) => [
        ...old,
        "AI service connection failed",
      ]);
    } finally {
      setAnalyzing(false);
    }
  };

  const loadDemoScenario = () => {
    const demoSurvivors: Survivor[] = [
      {
        id: 104,
        confidence: 97.4,
        priority: 96,
        latitude: 18.5242,
        longitude: 73.8621,
        source: "DRONE-01",
        status: "UNREACHED",
      },
      {
        id: 102,
        confidence: 94.1,
        priority: 84,
        latitude: 18.5182,
        longitude: 73.8512,
        source: "DRONE-01",
        status: "UNREACHED",
      },
      {
        id: 101,
        confidence: 91.8,
        priority: 71,
        latitude: 18.517,
        longitude: 73.865,
        source: "DRONE-01",
        status: "UNREACHED",
      },
      {
        id: 103,
        confidence: 88.5,
        priority: 43,
        latitude: 18.5258,
        longitude: 73.8504,
        source: "DRONE-01",
        status: "UNREACHED",
      },
    ];

    setSurvivors(demoSurvivors);
    setMissionStatus("ALERT");

    setTimeline([
      "Demo disaster scenario loaded",
      "Drone-01 imagery received",
      "4 potential survivors detected",
      "AI priority scoring completed",
      "Critical survivor identified",
      "Operator review required",
    ]);

    setMessage(
      "🚨 DEMO SCENARIO: 4 survivors detected and prioritized."
    );
  };

  const approveMission = () => {
    if (!survivors.length) {
      setMessage("No active rescue target.");
      return;
    }

    setMissionStatus("DISPATCHED");

    setTimeline((old) => [
      ...old,
      "Operator approved rescue mission",
      "Rescue Unit Alpha dispatched",
      "Safe route calculated",
      "Navigation guidance activated",
    ]);

    setMessage(
      "🚑 Rescue Unit Alpha dispatched to highest-priority survivor."
    );
  };

  const completeMission = () => {
    setMissionStatus("COMPLETED");

    setTimeline((old) => [
      ...old,
      "Rescue team reached target",
      "Survivor transferred to medical team",
      "Mission completed successfully",
    ]);

    setMessage(
      "✅ Rescue mission completed successfully."
    );
  };

  const highestPriority =
    survivors.length > 0
      ? Math.max(...survivors.map((s) => s.priority))
      : 0;

  const highestConfidence =
    survivors.length > 0
      ? Math.max(...survivors.map((s) => s.confidence))
      : 0;

  const criticalCount = survivors.filter(
    (s) => s.priority >= 85
  ).length;

  const highCount = survivors.filter(
    (s) => s.priority >= 70 && s.priority < 85
  ).length;

  const firstTarget = [...survivors].sort(
    (a, b) => b.priority - a.priority
  )[0];

  const riskLevel = highestPriority
    ? calculateRisk(highestPriority)
    : "--";

  return (
    <div className="app">

      <header className="topbar">

        <div className="brand">

          <div className="brand-icon">
            <Shield size={25} />
          </div>

          <div>
            <h1>RESQ-AI</h1>
            <p>
              AI DISASTER RESPONSE COMMAND CENTER
            </p>
          </div>

        </div>

        <div className="system-status">
          <span className="status-dot" />
          SYSTEM ONLINE
        </div>

      </header>

      <main className="dashboard">

        <section className="hero">

          <div>

            <div className="eyebrow">
              <Activity size={15} />
              INTELLIGENT EMERGENCY RESPONSE
            </div>

            <h2>
              Detect.
              <br />
              <span>Prioritize. Rescue.</span>
            </h2>

            <p>
              RESQ-AI converts disaster imagery into
              actionable rescue intelligence using
              computer vision, priority scoring and
              human-approved dispatch.
            </p>

          </div>

          <div className="hero-badge">

            <Brain size={21} />

            <div>
              <strong>AI VISION ENGINE</strong>
              <small>
                YOLO + PRIORITY INTELLIGENCE
              </small>
            </div>

          </div>

        </section>

        <section className="stats">

          <div className="stat-card">
            <Users />
            <div>
              <span>PEOPLE DETECTED</span>
              <strong>{survivors.length}</strong>
            </div>
          </div>

          <div className="stat-card">
            <Crosshair />
            <div>
              <span>AI CONFIDENCE</span>
              <strong>
                {highestConfidence
                  ? `${highestConfidence.toFixed(1)}%`
                  : "--"}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <AlertTriangle />
            <div>
              <span>CRITICAL / HIGH</span>
              <strong>
                {criticalCount} / {highCount}
              </strong>
            </div>
          </div>

          <div className="stat-card">
            <Siren />
            <div>
              <span>RISK STATUS</span>
              <strong className={
                riskLevel === "CRITICAL"
                  ? "red"
                  : riskLevel === "HIGH"
                  ? "yellow"
                  : "green"
              }>
                {riskLevel}
              </strong>
            </div>
          </div>

        </section>

        <section className="workspace">

          <div className="left-column">

            <div className="panel">

              <div className="panel-title">

                <div>
                  <span className="section-label">
                    01 / INPUT
                  </span>

                  <h3>
                    Drone Image Analysis
                  </h3>
                </div>

                <Brain size={21} />

              </div>

              <label className="upload-box">

                {preview ? (
                  <img
                    className="image-preview"
                    src={preview}
                    alt="Drone imagery"
                  />
                ) : (
                  <Upload size={32} />
                )}

                <strong>
                  {file
                    ? file.name
                    : "Upload disaster imagery"}
                </strong>

                <span>
                  JPG / JPEG / PNG
                </span>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) =>
                    selectFile(e.target.files?.[0])
                  }
                />

              </label>

              <button
                className="primary-button"
                disabled={!file || analyzing}
                onClick={analyzeImage}
              >
                <Brain size={17} />

                {analyzing
                  ? "ANALYZING..."
                  : "RUN AI DETECTION"}

              </button>

              <button
                className="demo-button"
                onClick={loadDemoScenario}
              >
                <Zap size={17} />
                LOAD SIH DEMO SCENARIO
              </button>

              <div className="message">
                {message}
              </div>

            </div>

            <div className="panel">

              <div className="panel-title">

                <div>
                  <span className="section-label">
                    02 / AI INTELLIGENCE
                  </span>

                  <h3>
                    Survivor Priority Queue
                  </h3>
                </div>

                <span className="count-badge">
                  {survivors.length}
                </span>

              </div>

              {survivors.length === 0 ? (

                <div className="empty">

                  <Crosshair size={28} />

                  <p>
                    No active detections
                  </p>

                  <small>
                    Upload imagery or load the SIH
                    demo scenario.
                  </small>

                </div>

              ) : (

                <div className="detections">

                  {[...survivors]
                    .sort(
                      (a, b) =>
                        b.priority - a.priority
                    )
                    .map((survivor) => {

                      const risk =
                        calculateRisk(
                          survivor.priority
                        );

                      return (
                        <div
                          className={`detection-card ${risk.toLowerCase()}`}
                          key={survivor.id}
                        >

                          <div className="person-icon">
                            <Users size={20} />
                          </div>

                          <div className="detection-info">

                            <strong>
                              Survivor #{survivor.id}
                            </strong>

                            <span>
                              AI confidence:{" "}
                              {survivor.confidence.toFixed(1)}%
                            </span>

                            <span>
                              GPS:{" "}
                              {survivor.latitude.toFixed(4)},
                              {" "}
                              {survivor.longitude.toFixed(4)}
                            </span>

                            <span>
                              Source:{" "}
                              {survivor.source ||
                                "DRONE-01"}
                            </span>

                          </div>

                          <div className="priority">

                            <small>
                              {risk}
                            </small>

                            <strong>
                              {survivor.priority}
                            </strong>

                          </div>

                        </div>
                      );
                    })}

                </div>

              )}

              <div className="decision-box">

                <div>
                  <span>
                    AI RECOMMENDATION
                  </span>

                  <strong>
                    {firstTarget
                      ? `Prioritize Survivor #${firstTarget.id}`
                      : "Awaiting detection"}
                  </strong>
                </div>

                <Brain size={22} />

              </div>

              <button
                className="approve-button"
                disabled={
                  !survivors.length ||
                  missionStatus === "DISPATCHED" ||
                  missionStatus === "COMPLETED"
                }
                onClick={approveMission}
              >

                <Truck size={18} />

                {missionStatus === "DISPATCHED"
                  ? "UNIT ALPHA EN ROUTE"
                  : missionStatus === "COMPLETED"
                  ? "MISSION COMPLETED"
                  : "APPROVE & DISPATCH"}

              </button>

              {missionStatus === "DISPATCHED" && (

                <button
                  className="complete-button"
                  onClick={completeMission}
                >
                  <CheckCircle2 size={17} />
                  SIMULATE RESCUE COMPLETE
                </button>

              )}

            </div>

            <div className="panel">

              <div className="panel-title">

                <div>
                  <span className="section-label">
                    04 / OPERATIONS
                  </span>

                  <h3>
                    Rescue Units
                  </h3>
                </div>

                <Truck size={21} />

              </div>

              <div className="units">

                <div className="unit">

                  <div className="unit-icon">
                    <Truck size={18} />
                  </div>

                  <div>
                    <strong>
                      UNIT ALPHA
                    </strong>

                    <span>
                      {missionStatus === "DISPATCHED"
                        ? "EN ROUTE"
                        : missionStatus === "COMPLETED"
                        ? "MISSION COMPLETE"
                        : "AVAILABLE"}
                    </span>
                  </div>

                  <i
                    className={
                      missionStatus === "DISPATCHED"
                        ? "busy"
                        : "available"
                    }
                  />

                </div>

                <div className="unit">

                  <div className="unit-icon">
                    <Truck size={18} />
                  </div>

                  <div>
                    <strong>
                      UNIT BRAVO
                    </strong>

                    <span>
                      STANDBY
                    </span>
                  </div>

                  <i className="available" />

                </div>

                <div className="unit">

                  <div className="unit-icon">
                    <Navigation size={18} />
                  </div>

                  <div>
                    <strong>
                      DRONE 01
                    </strong>

                    <span>
                      ACTIVE
                    </span>
                  </div>

                  <i className="available" />

                </div>

              </div>

            </div>

          </div>

          <div className="right-column">

            <div className="panel map-panel">

              <div className="panel-title">

                <div>
                  <span className="section-label">
                    03 / COMMAND MAP
                  </span>

                  <h3>
                    Live Response Map
                  </h3>
                </div>

                <div className="map-status">
                  <span className="status-dot" />
                  LIVE
                </div>

              </div>

              <div className="map-wrapper">

                <MapContainer
                  center={[18.5204, 73.8567]}
                  zoom={13}
                  scrollWheelZoom={true}
                  className="map"
                >

                  <TileLayer
                    attribution="&copy; OpenStreetMap contributors"
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {survivors.map((survivor) => (

                    <Marker
                      key={survivor.id}
                      position={[
                        survivor.latitude,
                        survivor.longitude,
                      ]}
                      icon={survivorIcon}
                    >

                      <Popup>

                        <strong>
                          Survivor #
                          {survivor.id}
                        </strong>

                        <br />

                        AI Confidence:{" "}
                        {survivor.confidence.toFixed(1)}%

                        <br />

                        Priority:{" "}
                        {survivor.priority}/100

                        <br />

                        Risk:{" "}
                        {calculateRisk(
                          survivor.priority
                        )}

                      </Popup>

                    </Marker>

                  ))}

                  {(missionStatus === "DISPATCHED" ||
                    missionStatus === "COMPLETED") &&
                    firstTarget && (

                      <Polyline
                        positions={[
                          [18.5204, 73.8567],
                          [
                            firstTarget.latitude,
                            firstTarget.longitude,
                          ],
                        ]}
                      />

                    )}

                </MapContainer>

              </div>

              <div className="map-footer">

                <div>
                  <MapPin size={16} />

                  {firstTarget
                    ? `TARGET: ${firstTarget.latitude.toFixed(
                        4
                      )}, ${firstTarget.longitude.toFixed(
                        4
                      )}`
                    : "NO ACTIVE TARGET"}
                </div>

                <div>
                  <Navigation size={16} />

                  {missionStatus === "DISPATCHED"
                    ? "ROUTE ACTIVE"
                    : missionStatus === "COMPLETED"
                    ? "ROUTE COMPLETE"
                    : "AWAITING DISPATCH"}
                </div>

              </div>

            </div>

            <div className="panel timeline-panel">

              <div className="panel-title">

                <div>
                  <span className="section-label">
                    05 / MISSION LOG
                  </span>

                  <h3>
                    Response Timeline
                  </h3>
                </div>

                <Clock3 size={20} />

              </div>

              <div className="timeline">

                {timeline.map((event, index) => (

                  <div
                    className="timeline-item"
                    key={index}
                  >

                    <div className="timeline-dot" />

                    <div>

                      <strong>
                        {event}
                      </strong>

                      <span>
                        T+{index * 2}s
                      </span>

                    </div>

                  </div>

                ))}

              </div>

            </div>

            <div className="panel">

              <div className="panel-title">

                <div>
                  <span className="section-label">
                    06 / AI EXPLANATION
                  </span>

                  <h3>
                    Decision Intelligence
                  </h3>
                </div>

                <Brain size={20} />

              </div>

              <div className="explanation">

                <div className="reason">
                  <Crosshair size={17} />
                  <div>
                    <strong>Detection confidence</strong>
                    <span>
                      Vision model confidence is used
                      as one input to prioritization.
                    </span>
                  </div>
                </div>

                <div className="reason">
                  <AlertTriangle size={17} />
                  <div>
                    <strong>Priority score</strong>
                    <span>
                      Higher scores are escalated first
                      for operator review.
                    </span>
                  </div>
                </div>

                <div className="reason">
                  <Shield size={17} />
                  <div>
                    <strong>Human approval</strong>
                    <span>
                      RESQ-AI recommends; an authorized
                      operator approves dispatch.
                    </span>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </section>

        <footer>

          <span>
            RESQ-AI • SIH 2026 PROTOTYPE
          </span>

          <span>
            AI ASSISTED • HUMAN APPROVED • SIMULATED DISPATCH
          </span>

        </footer>

      </main>

    </div>
  );
}

export default App;
