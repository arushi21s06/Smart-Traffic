from flask import Flask, render_template, jsonify, request
from traffic.controller import TrafficController

app = Flask(__name__)

controller = TrafficController()

VALID_DIRECTIONS = ["NORTH", "SOUTH", "EAST", "WEST"]


# ==========================================
# WEBSITE PAGES
# ==========================================

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/simulation")
def simulation():
    return render_template("simulation.html")


# ==========================================
# SIMULATION STATE
# ==========================================

@app.route("/api/state")
def get_state():
    return jsonify(controller.get_state())


# ==========================================
# SIMULATION CONTROLS
# ==========================================

@app.route("/api/start", methods=["POST"])
def start():

    controller.start()

    return jsonify({
        "message": "Simulation started"
    })


@app.route("/api/pause", methods=["POST"])
def pause():

    controller.pause()

    return jsonify({
        "message": "Simulation paused"
    })


@app.route("/api/reset", methods=["POST"])
def reset():

    controller.reset()

    return jsonify({
        "message": "Simulation reset"
    })


# ==========================================
# PEDESTRIAN DIRECTION REQUEST
# ==========================================

@app.route("/api/pedestrian", methods=["POST"])
def pedestrian():

    data = request.get_json(silent=True) or {}

    direction = data.get("direction")

    if not isinstance(direction, str):

        return jsonify({
            "error": "Please select a pedestrian crossing direction"
        }), 400

    direction = direction.upper()

    if direction not in VALID_DIRECTIONS:

        return jsonify({
            "error": "Invalid pedestrian direction"
        }), 400

    try:

        controller.request_pedestrian(direction)

    except ValueError as error:

        return jsonify({
            "error": str(error)
        }), 400

    return jsonify({
        "message": f"Pedestrian crossing requested at {direction} zebra crossing",
        "direction": direction,
        "state": controller.get_state()
    })


# ==========================================
# EMERGENCY PRIORITY REQUEST
# ==========================================

@app.route("/api/emergency", methods=["POST"])
def emergency():

    data = request.get_json(silent=True) or {}

    direction = data.get("direction", "NORTH")

    if not isinstance(direction, str):

        return jsonify({
            "error": "Please select a valid emergency direction"
        }), 400

    direction = direction.upper()

    if direction not in VALID_DIRECTIONS:

        return jsonify({
            "error": "Invalid emergency direction"
        }), 400

    try:

        controller.request_emergency(direction)

    except ValueError as error:

        return jsonify({
            "error": str(error)
        }), 400

    return jsonify({
        "message": f"Emergency priority requested for {direction}",
        "direction": direction
    })


# ==========================================
# ADAPTIVE TRAFFIC DENSITY
# ==========================================

@app.route("/api/density", methods=["POST"])
def set_density():

    data = request.get_json(silent=True) or {}

    direction = data.get("direction")

    if not isinstance(direction, str):

        return jsonify({
            "error": "Please select NS or EW"
        }), 400

    direction = direction.upper()

    count = data.get("count")

    if direction not in ["NS", "EW"]:

        return jsonify({
            "error": "Direction must be NS or EW"
        }), 400

    try:

        count = int(count)

        controller.set_vehicle_density(direction, count)

    except (TypeError, ValueError) as error:

        return jsonify({
            "error": str(error)
        }), 400

    return jsonify({
        "message": f"{direction} vehicle density updated",
        "state": controller.get_state()
    })


# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":

    app.run(
        debug=True,
        host="127.0.0.1",
        port=5000
    )