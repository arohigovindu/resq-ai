from ultralytics import YOLO


class SurvivorDetector:

    def __init__(self):
        print("Loading RESQ-AI vision model...")
        self.model = YOLO("yolo11n.pt")
        print("Vision model ready.")

    def detect(self, image_path):

        results = self.model(
            image_path,
            verbose=False
        )

        detections = []

        for result in results:

            for box in result.boxes:

                class_id = int(box.cls[0])
                confidence = float(box.conf[0])

                class_name = result.names[class_id]

                # YOLO class 0 = person
                if class_name == "person":

                    x1, y1, x2, y2 = box.xyxy[0].tolist()

                    detections.append({
                        "class": "person",
                        "confidence": round(confidence * 100, 2),
                        "bbox": [
                            round(x1),
                            round(y1),
                            round(x2),
                            round(y2)
                        ]
                    })

        return detections

