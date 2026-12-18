
from flask import Flask, jsonify, request
from flask_cors import CORS
from pathlib import Path
from threading import Lock
from uuid import uuid4
import json

app = Flask(__name__)
CORS(app)

DATA_FILE = Path(__file__).parent / "data.json"
data_lock = Lock()

DEFAULT_DATA = {
    "donations": [
        {"id": "d1", "item": "Blankets", "quantity": 50, "available": 50},
        {"id": "d2", "item": "Jackets", "quantity": 30, "available": 30},
        {"id": "d3", "item": "Winter Kits", "quantity": 20, "available": 20}
    ],
    "requests": [
        {"id": "r1", "shelter": "Hope Shelter", "item": "Blankets",
         "quantity": 15, "status": "Open"},
        {"id": "r2", "shelter": "Care Foundation", "item": "Jackets",
         "quantity": 10, "status": "Open"},
        {"id": "r3", "shelter": "Helping Hands", "item": "Winter Kits",
         "quantity": 5, "status": "Open"}
    ],
    "deliveries": []
}


def load_data():
    if not DATA_FILE.exists():
        save_data(DEFAULT_DATA)
        return DEFAULT_DATA.copy()

    with DATA_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def save_data(data):
    with DATA_FILE.open("w", encoding="utf-8") as file:
        json.dump(data, file, indent=4)


@app.get("/api/health")
def health():
    return jsonify({
        "success": True,
        "message": "BlanketRun API is running!"
    })


@app.get("/api/state")
def get_state():
    with data_lock:
        return jsonify(load_data())


@app.post("/api/donations")
def add_donation():
    body = request.get_json(silent=True) or {}

    item = str(body.get("item", "")).strip()
    quantity = body.get("quantity")

    if not item or not isinstance(quantity, int) or isinstance(quantity, bool) or quantity <= 0:
        return jsonify({"success": False, "message": "Enter a valid item and quantity."}), 400

    with data_lock:
        data = load_data()

        existing = next(
            (d for d in data["donations"]
             if d["item"].lower() == item.lower()),
            None
        )

        if existing:
            existing["quantity"] += quantity
            existing["available"] += quantity
        else:
            data["donations"].append({
                "id": str(uuid4()),
                "item": item,
                "quantity": quantity,
                "available": quantity
            })

        save_data(data)

    return jsonify({"success": True, "message": "Donation added."}), 201


@app.post("/api/requests")
def add_request():
    body = request.get_json(silent=True) or {}

    shelter = str(body.get("shelter", "")).strip()
    item = str(body.get("item", "")).strip()
    quantity = body.get("quantity")

    if not shelter or not item or not isinstance(quantity, int) or isinstance(quantity, bool) or quantity <= 0:
        return jsonify({"success": False, "message": "Enter valid request details."}), 400

    with data_lock:
        data = load_data()

        data["requests"].append({
            "id": str(uuid4()),
            "shelter": shelter,
            "item": item,
            "quantity": quantity,
            "status": "Open"
        })

        save_data(data)

    return jsonify({"success": True, "message": "Shelter request added."}), 201


@app.post("/api/requests/<request_id>/reserve")
def reserve_request(request_id):
    with data_lock:
        data = load_data()

        shelter_request = next(
            (r for r in data["requests"] if r["id"] == request_id),
            None
        )

        if not shelter_request:
            return jsonify({"success": False, "message": "Request not found."}), 404

        if shelter_request["status"] != "Open":
            return jsonify({"success": False, "message": "Request is already reserved or completed."}), 409

        donation = next(
            (d for d in data["donations"]
             if d["item"].lower() == shelter_request["item"].lower()
             and d["available"] >= shelter_request["quantity"]),
            None
        )

        if not donation:
            return jsonify({"success": False, "message": "Not enough available stock."}), 409

        donation["available"] -= shelter_request["quantity"]
        shelter_request["status"] = "Reserved"

        delivery = {
            "id": str(uuid4()),
            "shelter": shelter_request["shelter"],
            "item": shelter_request["item"],
            "quantity": shelter_request["quantity"],
            "status": "Reserved"
        }

        data["deliveries"].append(delivery)
        save_data(data)

    return jsonify({"success": True, "message": "Inventory reserved.", "delivery": delivery})


@app.patch("/api/deliveries/<delivery_id>")
def update_delivery(delivery_id):
    with data_lock:
        data = load_data()

        delivery = next(
            (d for d in data["deliveries"] if d["id"] == delivery_id),
            None
        )

        if not delivery:
            return jsonify({"success": False, "message": "Delivery not found."}), 404

        if delivery["status"] != "Reserved":
            return jsonify({"success": False, "message": "Delivery cannot be updated."}), 409

        delivery["status"] = "Delivered"
        save_data(data)

    return jsonify({"success": True, "message": "Delivery marked as delivered."})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
