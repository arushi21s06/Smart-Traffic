import time


class TrafficController:

    DIRECTIONS = ["NORTH", "SOUTH", "EAST", "WEST"]

    def __init__(self):

        self.phases = [
            {"name": "NS_GREEN", "duration": 8},
            {"name": "NS_YELLOW", "duration": 3},
            {"name": "ALL_RED_1", "duration": 1},
            {"name": "EW_GREEN", "duration": 8},
            {"name": "EW_YELLOW", "duration": 3},
            {"name": "ALL_RED_2", "duration": 1}
        ]

        self.current_index = 0
        self.phase_started_at = time.monotonic()

        self.running = True

        # Vehicle density
        self.vehicle_counts = {
            "NS": 5,
            "EW": 5
        }

        self.phase_duration = self.get_phase_duration(0)
        self.paused_remaining = self.phase_duration

        # Pedestrian system
        self.pedestrian_request = False
        self.pedestrian_active = False
        self.pedestrian_direction = None
        self.pedestrian_duration = 5
        self.pedestrian_resume_index = None

        # Emergency system
        self.emergency_request = None
        self.active_emergency_direction = None

        # General statistics
        self.total_cycles = 0
        self.total_pedestrian_requests = 0
        self.total_emergencies = 0

        # Vehicle analytics
        self.total_vehicles_served = 0

        self.vehicles_served = {
            "NS": 0,
            "EW": 0
        }

    # ==========================================
    # VEHICLE DENSITY
    # ==========================================

    def get_density_level(self, count):

        if count <= 5:
            return "LOW"

        elif count <= 15:
            return "MEDIUM"

        return "HIGH"

    def get_green_duration(self, direction):

        count = self.vehicle_counts[direction]

        if count <= 5:
            return 5

        elif count <= 15:
            return 8

        return 12

    def get_phase_duration(self, index):

        phase_name = self.phases[index]["name"]

        if phase_name == "NS_GREEN":
            return self.get_green_duration("NS")

        elif phase_name == "EW_GREEN":
            return self.get_green_duration("EW")

        return self.phases[index]["duration"]

    def set_vehicle_density(self, direction, count):

        direction = direction.upper()

        if direction not in ["NS", "EW"]:
            raise ValueError("Invalid traffic direction")

        count = int(count)

        if count < 0 or count > 30:
            raise ValueError(
                "Vehicle count must be between 0 and 30"
            )

        self.vehicle_counts[direction] = count

    # ==========================================
    # TRAFFIC ANALYTICS
    # ==========================================

    def get_estimated_waiting_times(self):

        ns_green = self.get_green_duration("NS")
        ew_green = self.get_green_duration("EW")

        ns_red_time = ew_green + 5
        ew_red_time = ns_green + 5

        ns_wait = ns_red_time / 2
        ew_wait = ew_red_time / 2

        ns_count = self.vehicle_counts["NS"]
        ew_count = self.vehicle_counts["EW"]

        total_vehicles = ns_count + ew_count

        if total_vehicles > 0:

            average_wait = (
                (ns_wait * ns_count) +
                (ew_wait * ew_count)
            ) / total_vehicles

        else:

            average_wait = (ns_wait + ew_wait) / 2

        return {
            "ns_average_wait": round(ns_wait, 2),
            "ew_average_wait": round(ew_wait, 2),
            "average_waiting_time": round(average_wait, 2)
        }

    def get_traffic_statistics(self):

        waiting_times = self.get_estimated_waiting_times()

        total_vehicles = (
            self.vehicle_counts["NS"] +
            self.vehicle_counts["EW"]
        )

        return {

            "total_vehicles": total_vehicles,

            "total_vehicles_served":
                self.total_vehicles_served,

            "ns_vehicles_served":
                self.vehicles_served["NS"],

            "ew_vehicles_served":
                self.vehicles_served["EW"],

            "vehicles_served": {
                "NS": self.vehicles_served["NS"],
                "EW": self.vehicles_served["EW"]
            },

            "ns_density": self.get_density_level(
                self.vehicle_counts["NS"]
            ),

            "ew_density": self.get_density_level(
                self.vehicle_counts["EW"]
            ),

            "ns_vehicle_count": self.vehicle_counts["NS"],
            "ew_vehicle_count": self.vehicle_counts["EW"],

            **waiting_times,

            "total_cycles": self.total_cycles,

            "total_pedestrian_requests":
                self.total_pedestrian_requests,

            "total_emergencies":
                self.total_emergencies
        }

    # ==========================================
    # CURRENT PHASE
    # ==========================================

    def current_phase(self):

        if self.pedestrian_active:

            return {
                "name": "PED_WALK",
                "duration": self.pedestrian_duration
            }

        phase = self.phases[self.current_index].copy()

        phase["duration"] = self.phase_duration

        return phase

    # ==========================================
    # TRAFFIC SIGNAL CONTROLLER
    # ==========================================

    def tick(self):

        if not self.running:
            return

        now = time.monotonic()
        elapsed = now - self.phase_started_at

        while elapsed >= self.current_phase()["duration"]:

            elapsed -= self.current_phase()["duration"]

            current_phase_name = self.current_phase()["name"]

            # Finish pedestrian crossing
            if current_phase_name == "PED_WALK":

                self.pedestrian_active = False
                self.pedestrian_direction = None

                self.current_index = self.pedestrian_resume_index
                self.pedestrian_resume_index = None

                self.phase_duration = self.get_phase_duration(
                    self.current_index
                )

                continue

            # Record vehicles served
            if current_phase_name == "NS_GREEN":

                served = self.vehicle_counts["NS"]

                self.vehicles_served["NS"] += served
                self.total_vehicles_served += served

                self.active_emergency_direction = None

            elif current_phase_name == "EW_GREEN":

                served = self.vehicle_counts["EW"]

                self.vehicles_served["EW"] += served
                self.total_vehicles_served += served

                self.active_emergency_direction = None

            # Safety clearance
            if current_phase_name in ["ALL_RED_1", "ALL_RED_2"]:

                # Emergency has the highest priority
                if self.emergency_request:

                    direction = self.emergency_request

                    if direction in ["NORTH", "SOUTH"]:
                        self.current_index = 0
                    else:
                        self.current_index = 3

                    self.active_emergency_direction = direction

                    self.emergency_request = None

                # Pedestrian priority
                elif self.pedestrian_request:

                    self.pedestrian_active = True
                    self.pedestrian_request = False

                    # Save the next normal traffic phase
                    self.pedestrian_resume_index = (
                        (self.current_index + 1) % len(self.phases)
                    )

                    self.phase_duration = self.pedestrian_duration

                    continue

                # Normal traffic
                else:

                    self.current_index = (
                        (self.current_index + 1) % len(self.phases)
                    )

            else:

                self.current_index = (
                    (self.current_index + 1) % len(self.phases)
                )

            self.phase_duration = self.get_phase_duration(
                self.current_index
            )

            if self.current_index == 0:
                self.total_cycles += 1

        self.phase_started_at = now - elapsed

    # ==========================================
    # GET SIMULATION STATE
    # ==========================================

    def get_state(self):

        self.tick()

        phase = self.current_phase()

        if self.running:

            elapsed = time.monotonic() - self.phase_started_at

            remaining = max(
                0,
                int(phase["duration"] - elapsed + 0.99)
            )

        else:

            remaining = max(
                0,
                int(self.paused_remaining + 0.99)
            )

        # All signals start RED
        signals = {
            "NORTH": "RED",
            "SOUTH": "RED",
            "EAST": "RED",
            "WEST": "RED"
        }

        # ======================================
        # NORMAL TRAFFIC
        # ======================================

        if phase["name"] == "NS_GREEN":

            signals["NORTH"] = "GREEN"
            signals["SOUTH"] = "GREEN"

        elif phase["name"] == "NS_YELLOW":

            signals["NORTH"] = "YELLOW"
            signals["SOUTH"] = "YELLOW"

        elif phase["name"] == "EW_GREEN":

            signals["EAST"] = "GREEN"
            signals["WEST"] = "GREEN"

        elif phase["name"] == "EW_YELLOW":

            signals["EAST"] = "YELLOW"
            signals["WEST"] = "YELLOW"

        # ======================================
        # PEDESTRIAN PRIORITY
        # ======================================

        if phase["name"] == "PED_WALK":

            # All signals RED first
            signals = {
                "NORTH": "RED",
                "SOUTH": "RED",
                "EAST": "RED",
                "WEST": "RED"
            }

            # NORTH/SOUTH crossing:
            # Stop NS traffic; allow EW traffic
            if self.pedestrian_direction in ["NORTH", "SOUTH"]:

                signals["EAST"] = "GREEN"
                signals["WEST"] = "GREEN"

            # EAST/WEST crossing:
            # Stop EW traffic; allow NS traffic
            elif self.pedestrian_direction in ["EAST", "WEST"]:

                signals["NORTH"] = "GREEN"
                signals["SOUTH"] = "GREEN"

        # ======================================
        # EMERGENCY PRIORITY
        # ======================================

        # Emergency overrides normal and pedestrian signals
        if self.active_emergency_direction:

            signals = {
                "NORTH": "RED",
                "SOUTH": "RED",
                "EAST": "RED",
                "WEST": "RED"
            }

            signals[self.active_emergency_direction] = "GREEN"

        # ======================================
        # AXIS COMPATIBILITY
        # ======================================

        north_south = (
            "GREEN" if
            signals["NORTH"] == "GREEN" or
            signals["SOUTH"] == "GREEN"
            else "YELLOW" if
            signals["NORTH"] == "YELLOW" or
            signals["SOUTH"] == "YELLOW"
            else "RED"
        )

        east_west = (
            "GREEN" if
            signals["EAST"] == "GREEN" or
            signals["WEST"] == "GREEN"
            else "YELLOW" if
            signals["EAST"] == "YELLOW" or
            signals["WEST"] == "YELLOW"
            else "RED"
        )

        statistics = self.get_traffic_statistics()

        return {

            "phase": phase["name"],

            "north_south": north_south,
            "east_west": east_west,

            # Individual signals
            "north_signal": signals["NORTH"],
            "south_signal": signals["SOUTH"],
            "east_signal": signals["EAST"],
            "west_signal": signals["WEST"],

            "remaining": remaining,
            "running": self.running,

            "ns_vehicle_count": self.vehicle_counts["NS"],
            "ew_vehicle_count": self.vehicle_counts["EW"],

            "ns_density": self.get_density_level(
                self.vehicle_counts["NS"]
            ),

            "ew_density": self.get_density_level(
                self.vehicle_counts["EW"]
            ),

            "ns_green_duration": self.get_green_duration("NS"),
            "ew_green_duration": self.get_green_duration("EW"),

            # Pedestrian system
            "pedestrian_request": self.pedestrian_request,
            "pedestrian_active": self.pedestrian_active,
            "pedestrian_direction": self.pedestrian_direction,

            # Identifies the road that must remain stopped
            "pedestrian_blocked_axis": (
                "NS" if self.pedestrian_direction in ["NORTH", "SOUTH"]
                else "EW" if self.pedestrian_direction in ["EAST", "WEST"]
                else None
            ),

            # Emergency system
            "emergency_request": self.emergency_request,

            "active_emergency_direction":
                self.active_emergency_direction,

            # General statistics
            "total_cycles": self.total_cycles,

            "total_pedestrian_requests":
                self.total_pedestrian_requests,

            "total_emergencies": self.total_emergencies,

            **statistics
        }

    # ==========================================
    # START SIMULATION
    # ==========================================

    def start(self):

        if self.running:
            return

        self.phase_started_at = (
            time.monotonic() -
            (self.phase_duration - self.paused_remaining)
        )

        self.running = True

    # ==========================================
    # PAUSE SIMULATION
    # ==========================================

    def pause(self):

        if not self.running:
            return

        self.tick()

        elapsed = time.monotonic() - self.phase_started_at

        self.paused_remaining = max(
            0,
            self.current_phase()["duration"] - elapsed
        )

        self.running = False

    # ==========================================
    # RESET SIMULATION
    # ==========================================

    def reset(self):

        self.current_index = 0

        self.phase_started_at = time.monotonic()

        self.running = True

        self.phase_duration = self.get_phase_duration(0)

        self.paused_remaining = self.phase_duration

        self.pedestrian_request = False
        self.pedestrian_active = False
        self.pedestrian_direction = None
        self.pedestrian_resume_index = None

        self.emergency_request = None
        self.active_emergency_direction = None

        self.total_cycles = 0
        self.total_pedestrian_requests = 0
        self.total_emergencies = 0

        self.total_vehicles_served = 0

        self.vehicles_served = {
            "NS": 0,
            "EW": 0
        }

    # ==========================================
    # PEDESTRIAN DIRECTION REQUEST
    # ==========================================

    def request_pedestrian(self, direction):

        if not isinstance(direction, str):
            raise ValueError("Select a pedestrian direction")

        direction = direction.upper()

        if direction not in self.DIRECTIONS:
            raise ValueError("Invalid pedestrian direction")

        if (
            not self.pedestrian_request
            and not self.pedestrian_active
        ):

            self.pedestrian_request = True
            self.pedestrian_direction = direction

            self.total_pedestrian_requests += 1

    # ==========================================
    # EMERGENCY PRIORITY REQUEST
    # ==========================================

    def request_emergency(self, direction):

        if not isinstance(direction, str):
            raise ValueError("Select an emergency direction")

        direction = direction.upper()

        if direction not in self.DIRECTIONS:
            raise ValueError("Invalid emergency direction")

        self.emergency_request = direction

        self.total_emergencies += 1