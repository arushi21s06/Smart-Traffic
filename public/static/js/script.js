// ==========================================
// SMARTTRAFFIC - FOUR DIRECTION CONTROLLER
// ==========================================


// ==========================================
// API ENDPOINTS
// ==========================================

const API = {
    state: "/api/state",
    start: "/api/start",
    pause: "/api/pause",
    reset: "/api/reset",
    pedestrian: "/api/pedestrian",
    emergency: "/api/emergency",
    density: "/api/density"
};


// ==========================================
// DOM ELEMENTS
// ==========================================

const elements = {

    phase: document.getElementById("currentPhase"),
    countdown: document.getElementById("countdown"),
    totalCycles: document.getElementById("totalCycles"),
    totalEmergencies: document.getElementById("totalEmergencies"),

    signalStatus: document.getElementById("signalStatus"),
    runningStatus: document.getElementById("runningStatus"),
    controllerStatus: document.getElementById("controllerStatus"),

    totalPedestrians: document.getElementById("totalPedestrians"),
    emergencyCount: document.getElementById("emergencyCount"),

    requestMessage: document.getElementById("requestMessage"),

    startBtn: document.getElementById("startBtn"),
    pauseBtn: document.getElementById("pauseBtn"),
    resetBtn: document.getElementById("resetBtn"),

    pedestrianBtn: document.getElementById("pedestrianBtn"),
    pedestrianDirection: document.getElementById("pedestrianDirection"),

    emergencyBtn: document.getElementById("emergencyBtn"),
    emergencyDirection: document.getElementById("emergencyDirection"),

    nsVehicleCount: document.getElementById("nsVehicleCount"),
    ewVehicleCount: document.getElementById("ewVehicleCount"),

    updateNSDensity: document.getElementById("updateNSDensity"),
    updateEWDensity: document.getElementById("updateEWDensity"),

    nsDensity: document.getElementById("nsDensity"),
    ewDensity: document.getElementById("ewDensity"),

    nsGreenDuration: document.getElementById("nsGreenDuration"),
    ewGreenDuration: document.getElementById("ewGreenDuration"),

    densityMessage: document.getElementById("densityMessage"),

    intersection: document.getElementById("trafficIntersection"),

    northVehicles: document.getElementById("northVehicles"),
    southVehicles: document.getElementById("southVehicles"),
    eastVehicles: document.getElementById("eastVehicles"),
    westVehicles: document.getElementById("westVehicles"),

    northVehicleCount: document.getElementById("northVehicleCount"),
    southVehicleCount: document.getElementById("southVehicleCount"),
    eastVehicleCount: document.getElementById("eastVehicleCount"),
    westVehicleCount: document.getElementById("westVehicleCount"),

    ambulance: document.getElementById("ambulance"),

    pedestrianCrossing: document.getElementById("pedestrianCrossing"),
    pedestrianGroup: document.getElementById("pedestrianGroup"),

    fullscreenBtn: document.getElementById("fullscreenBtn"),
    simulationPage: document.querySelector(".simulation-page"),

    totalVehicles: document.getElementById("totalVehicles"),
    totalVehiclesServed: document.getElementById("totalVehiclesServed"),

    nsVehiclesServed: document.getElementById("nsVehiclesServed"),
    ewVehiclesServed: document.getElementById("ewVehiclesServed"),

    averageWaitingTime: document.getElementById("averageWaitingTime"),
    nsAverageWait: document.getElementById("nsAverageWait"),
    ewAverageWait: document.getElementById("ewAverageWait"),

    analyticsPedestrians: document.getElementById("analyticsPedestrians"),

    analyticsNSDensity: document.getElementById("analyticsNSDensity"),
    analyticsEWDensity: document.getElementById("analyticsEWDensity")
};


// ==========================================
// VARIABLES
// ==========================================

let commandInProgress = false;

let lastNorthCount = -1;
let lastSouthCount = -1;
let lastEastCount = -1;
let lastWestCount = -1;

let ambulanceAnimation = null;
let lastAmbulanceDirection = null;

let pedestrianAnimation = null;
let lastPedestrianDirection = null;


// ==========================================
// VEHICLE ICONS
// ==========================================

const vehicleIcons = [
    "🚗",
    "🚙",
    "🚕",
    "🚘",
    "🚐",
    "🚗",
    "🚙"
];


// ==========================================
// API COMMAND HANDLER
// ==========================================

async function sendCommand(endpoint, payload = {}) {

    if (commandInProgress) {
        return null;
    }

    commandInProgress = true;

    try {

        const response = await fetch(endpoint, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(payload)

        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || result.message || "Command failed"
            );
        }

        await fetchState();

        return result;

    } catch (error) {

        console.error("Command error:", error);

        showMessage(
            elements.requestMessage,
            error.message || "Unable to process request.",
            "error"
        );

        return null;

    } finally {

        commandInProgress = false;

    }

}


// ==========================================
// MESSAGE DISPLAY
// ==========================================

function showMessage(element, message, type = "success") {

    if (!element) {
        return;
    }

    element.textContent = message;

    element.classList.remove(
        "success",
        "error",
        "warning"
    );

    element.classList.add(type);

}


// ==========================================
// VISUAL VEHICLE COUNT
// ==========================================

function getVisualVehicleCount(count) {

    count = Number(count) || 0;

    if (count <= 0) {
        return 0;
    }

    return Math.min(12, Math.ceil(count * 0.4));

}


// ==========================================
// CREATE VEHICLE
// ==========================================

function createVehicle(index, direction) {

    const vehicle = document.createElement("div");

    vehicle.className = `vehicle ${direction}-vehicle`;

    vehicle.textContent =
        vehicleIcons[index % vehicleIcons.length];

    vehicle.dataset.direction = direction;

    vehicle.style.animationDelay = `${index * 0.45}s`;

    vehicle.setAttribute(
        "aria-label",
        `${direction} direction vehicle`
    );

    return vehicle;

}


// ==========================================
// RENDER VEHICLE LANE
// ==========================================

function renderVehicleLane(container, count, direction) {

    if (!container) {
        return;
    }

    container.innerHTML = "";

    for (let i = 0; i < count; i++) {

        const vehicle = createVehicle(i, direction);

        container.appendChild(vehicle);

    }

}


// ==========================================
// UPDATE FOUR-DIRECTION COUNTS
// ==========================================

function updateDirectionCounts(nsCount, ewCount) {

    const northCount = Math.ceil(nsCount / 2);
    const southCount = Math.floor(nsCount / 2);

    const westCount = Math.ceil(ewCount / 2);
    const eastCount = Math.floor(ewCount / 2);

    if (elements.northVehicleCount) {
        elements.northVehicleCount.textContent = northCount;
    }

    if (elements.southVehicleCount) {
        elements.southVehicleCount.textContent = southCount;
    }

    if (elements.eastVehicleCount) {
        elements.eastVehicleCount.textContent = eastCount;
    }

    if (elements.westVehicleCount) {
        elements.westVehicleCount.textContent = westCount;
    }

}


// ==========================================
// UPDATE VEHICLE DENSITY DISPLAY
// ==========================================

function updateVehicleDensityDisplay(data) {

    const nsCount = Number(data.ns_vehicle_count) || 0;
    const ewCount = Number(data.ew_vehicle_count) || 0;

    const nsVisualCount = getVisualVehicleCount(nsCount);
    const ewVisualCount = getVisualVehicleCount(ewCount);

    const northCount = Math.ceil(nsVisualCount / 2);
    const southCount = Math.floor(nsVisualCount / 2);

    const westCount = Math.ceil(ewVisualCount / 2);
    const eastCount = Math.floor(ewVisualCount / 2);


    if (northCount !== lastNorthCount) {

        renderVehicleLane(
            elements.northVehicles,
            northCount,
            "north"
        );

        lastNorthCount = northCount;

    }


    if (southCount !== lastSouthCount) {

        renderVehicleLane(
            elements.southVehicles,
            southCount,
            "south"
        );

        lastSouthCount = southCount;

    }


    if (westCount !== lastWestCount) {

        renderVehicleLane(
            elements.westVehicles,
            westCount,
            "west"
        );

        lastWestCount = westCount;

    }


    if (eastCount !== lastEastCount) {

        renderVehicleLane(
            elements.eastVehicles,
            eastCount,
            "east"
        );

        lastEastCount = eastCount;

    }

}


// ==========================================
// INDIVIDUAL TRAFFIC SIGNAL
// ==========================================

function setSignal(direction, state) {

    const red = document.getElementById(`${direction}Red`);
    const yellow = document.getElementById(`${direction}Yellow`);
    const green = document.getElementById(`${direction}Green`);

    if (!red || !yellow || !green) {
        return;
    }

    red.classList.remove("active");
    yellow.classList.remove("active");
    green.classList.remove("active");

    const signalState = String(state || "RED").toUpperCase();

    if (signalState === "RED") {
        red.classList.add("active");
    }

    else if (signalState === "YELLOW") {
        yellow.classList.add("active");
    }

    else if (signalState === "GREEN") {
        green.classList.add("active");
    }

}


// ==========================================
// UPDATE FOUR-DIRECTION SIGNALS
// ==========================================

function updateIntersection(data) {

    const north = data.north_signal || data.north_south || "RED";
    const south = data.south_signal || data.north_south || "RED";

    const east = data.east_signal || data.east_west || "RED";
    const west = data.west_signal || data.east_west || "RED";

    setSignal("north", north);
    setSignal("south", south);
    setSignal("east", east);
    setSignal("west", west);

}


// ==========================================
// UPDATE VEHICLE MOVEMENT
// ==========================================

function updateVehicleMovement(data) {

    if (!elements.intersection) {
        return;
    }

    const running = Boolean(data.running);

    const signals = {

        north: String(
            data.north_signal || data.north_south || "RED"
        ).toUpperCase(),

        south: String(
            data.south_signal || data.north_south || "RED"
        ).toUpperCase(),

        east: String(
            data.east_signal || data.east_west || "RED"
        ).toUpperCase(),

        west: String(
            data.west_signal || data.east_west || "RED"
        ).toUpperCase()

    };

    elements.intersection.classList.remove(
        "ns-moving",
        "ew-moving"
    );

    if (!running) {

        Object.values({
            north: elements.northVehicles,
            south: elements.southVehicles,
            east: elements.eastVehicles,
            west: elements.westVehicles
        }).forEach(container => {

            if (!container) {
                return;
            }

            container.querySelectorAll(".vehicle").forEach(vehicle => {
                vehicle.style.animationPlayState = "paused";
            });

        });

        return;

    }


    if (signals.north === "GREEN" || signals.south === "GREEN") {
        elements.intersection.classList.add("ns-moving");
    }

    if (signals.east === "GREEN" || signals.west === "GREEN") {
        elements.intersection.classList.add("ew-moving");
    }


    const lanes = [

        { container: elements.northVehicles, state: signals.north },
        { container: elements.southVehicles, state: signals.south },
        { container: elements.eastVehicles, state: signals.east },
        { container: elements.westVehicles, state: signals.west }

    ];

    lanes.forEach(lane => {

        if (!lane.container) {
            return;
        }

        const shouldMove = lane.state === "GREEN";

        lane.container.querySelectorAll(".vehicle").forEach(vehicle => {

            vehicle.style.animationPlayState =
                shouldMove ? "running" : "paused";

        });

    });

}


// ==========================================
// AMBULANCE INITIALIZATION
// ==========================================

function initializeAmbulance() {

    if (!elements.ambulance || !elements.intersection) {
        return;
    }

    elements.ambulance.style.position = "absolute";
    elements.ambulance.style.display = "none";

}


// ==========================================
// AMBULANCE MOVEMENT
// ==========================================

function updateAmbulance(data) {

    if (!elements.ambulance) {
        return;
    }

    const direction =
        data.active_emergency_direction ||
        data.emergency_request;

    if (!direction) {

        elements.ambulance.style.display = "none";

        if (ambulanceAnimation) {
            ambulanceAnimation.cancel();
            ambulanceAnimation = null;
        }

        lastAmbulanceDirection = null;

        return;

    }

    const normalizedDirection =
        String(direction).toUpperCase();

    if (normalizedDirection === lastAmbulanceDirection) {
        return;
    }

    lastAmbulanceDirection = normalizedDirection;

    if (ambulanceAnimation) {
        ambulanceAnimation.cancel();
    }

    elements.ambulance.style.display = "block";

    let keyframes = [];

    if (normalizedDirection === "NORTH") {

        keyframes = [
            { top: "-50px", left: "calc(50% - 18px)" },
            { top: "110%", left: "calc(50% - 18px)" }
        ];

    }

    else if (normalizedDirection === "SOUTH") {

        keyframes = [
            { top: "110%", left: "calc(50% - 18px)" },
            { top: "-50px", left: "calc(50% - 18px)" }
        ];

    }

    else if (normalizedDirection === "EAST") {

        keyframes = [
            { left: "110%", top: "calc(50% - 18px)" },
            { left: "-50px", top: "calc(50% - 18px)" }
        ];

    }

    else if (normalizedDirection === "WEST") {

        keyframes = [
            { left: "-50px", top: "calc(50% - 18px)" },
            { left: "110%", top: "calc(50% - 18px)" }
        ];

    }

    if (keyframes.length === 0) {
        return;
    }

    ambulanceAnimation = elements.ambulance.animate(
        keyframes,
        {
            duration: 4500,
            iterations: 1,
            easing: "linear",
            fill: "forwards"
        }
    );

}


// ==========================================
// PEDESTRIAN CROSSING POSITION
// ==========================================

function positionPedestrian(direction) {

    if (!elements.pedestrianCrossing) {
        return;
    }

    const crossing = elements.pedestrianCrossing;

    crossing.style.position = "absolute";
    crossing.style.display = "block";
    crossing.style.zIndex = "8";
    crossing.style.overflow = "visible";
    crossing.style.pointerEvents = "none";
    crossing.style.transform = "translate(-50%, -50%)";

    crossing.style.width = "110px";
    crossing.style.height = "30px";

    crossing.style.left = "";
    crossing.style.right = "";
    crossing.style.top = "";
    crossing.style.bottom = "";

    crossing.classList.remove(
        "pedestrian-north",
        "pedestrian-south",
        "pedestrian-east",
        "pedestrian-west"
    );

    crossing.classList.add(`pedestrian-${direction.toLowerCase()}`);

    if (direction === "NORTH") {

        crossing.style.left = "50%";
        crossing.style.top = "calc(50% - 95px)";

    }

    else if (direction === "SOUTH") {

        crossing.style.left = "50%";
        crossing.style.top = "calc(50% + 95px)";

    }

    else if (direction === "EAST") {

        crossing.style.width = "30px";
        crossing.style.height = "110px";

        crossing.style.left = "calc(50% + 95px)";
        crossing.style.top = "50%";

    }

    else if (direction === "WEST") {

        crossing.style.width = "30px";
        crossing.style.height = "110px";

        crossing.style.left = "calc(50% - 95px)";
        crossing.style.top = "50%";

    }

}


// ==========================================
// PEDESTRIAN WALK ANIMATION
// ==========================================

function animatePedestrian(direction) {

    if (!elements.pedestrianGroup) {
        return;
    }

    const group = elements.pedestrianGroup;

    if (pedestrianAnimation) {
        pedestrianAnimation.cancel();
        pedestrianAnimation = null;
    }

    // Prevent the old CSS animation from interfering.
    group.style.animation = "none";
    group.style.position = "absolute";
    group.style.whiteSpace = "nowrap";

    if (direction === "NORTH" || direction === "SOUTH") {

        group.style.left = "50%";
        group.style.top = "50%";

        group.style.transform = "translate(-50%, -50%)";

        pedestrianAnimation = group.animate(
            [
                {
                    transform: "translate(-50%, -50%) translateX(-28px)"
                },
                {
                    transform: "translate(-50%, -50%) translateX(28px)"
                }
            ],
            {
                duration: 2500,
                iterations: Infinity,
                direction: "alternate",
                easing: "ease-in-out"
            }
        );

    }

    else {

        group.style.left = "50%";
        group.style.top = "50%";

        group.style.transform = "translate(-50%, -50%)";

        pedestrianAnimation = group.animate(
            [
                {
                    transform: "translate(-50%, -50%) translateY(-28px)"
                },
                {
                    transform: "translate(-50%, -50%) translateY(28px)"
                }
            ],
            {
                duration: 2500,
                iterations: Infinity,
                direction: "alternate",
                easing: "ease-in-out"
            }
        );

    }

}


// ==========================================
// UPDATE PEDESTRIAN CROSSING
// ==========================================

function updatePedestrianCrossing(data) {

    if (!elements.pedestrianCrossing) {
        return;
    }

    const active = Boolean(data.pedestrian_active);

    const direction = String(
        data.pedestrian_direction || ""
    ).toUpperCase();

    elements.pedestrianCrossing.classList.toggle(
        "pedestrian-active",
        active
    );

    elements.pedestrianCrossing.classList.toggle(
        "active",
        active
    );


    if (active && direction) {

        if (direction !== lastPedestrianDirection) {

            lastPedestrianDirection = direction;

            positionPedestrian(direction);

            animatePedestrian(direction);

        }

        return;

    }


    // Stop animation when pedestrian phase finishes.

    if (pedestrianAnimation) {

        pedestrianAnimation.cancel();
        pedestrianAnimation = null;

    }

    elements.pedestrianCrossing.style.display = "none";

    elements.pedestrianCrossing.classList.remove(
        "pedestrian-north",
        "pedestrian-south",
        "pedestrian-east",
        "pedestrian-west"
    );

    lastPedestrianDirection = null;

}


// ==========================================
// UPDATE DENSITY INFORMATION
// ==========================================

function updateDensityInformation(data) {

    if (elements.nsDensity && data.ns_density !== undefined) {
        elements.nsDensity.textContent =
            String(data.ns_density).toUpperCase();
    }

    if (elements.ewDensity && data.ew_density !== undefined) {
        elements.ewDensity.textContent =
            String(data.ew_density).toUpperCase();
    }

    if (
        elements.nsGreenDuration &&
        data.ns_green_duration !== undefined
    ) {
        elements.nsGreenDuration.textContent =
            `${data.ns_green_duration} seconds`;
    }

    if (
        elements.ewGreenDuration &&
        data.ew_green_duration !== undefined
    ) {
        elements.ewGreenDuration.textContent =
            `${data.ew_green_duration} seconds`;
    }

}


// ==========================================
// UPDATE ANALYTICS
// ==========================================

function updateAnalytics(data) {

    const setText = (element, value) => {

        if (element && value !== undefined && value !== null) {
            element.textContent = value;
        }

    };

    setText(
        elements.totalVehicles,
        (Number(data.ns_vehicle_count) || 0) +
        (Number(data.ew_vehicle_count) || 0)
    );

    setText(
        elements.totalVehiclesServed,
        data.total_vehicles_served
    );

    if (data.vehicles_served) {

        setText(
            elements.nsVehiclesServed,
            data.vehicles_served.NS
        );

        setText(
            elements.ewVehiclesServed,
            data.vehicles_served.EW
        );

    }

    setText(
        elements.averageWaitingTime,
        data.average_waiting_time
    );

    setText(
        elements.nsAverageWait,
        data.ns_average_wait
    );

    setText(
        elements.ewAverageWait,
        data.ew_average_wait
    );

    setText(
        elements.analyticsPedestrians,
        data.total_pedestrian_requests
    );

    setText(
        elements.analyticsNSDensity,
        data.ns_density
    );

    setText(
        elements.analyticsEWDensity,
        data.ew_density
    );

}


// ==========================================
// UPDATE REQUEST STATUS
// ==========================================

function updateRequestStatus(data) {

    if (!elements.requestMessage) {
        return;
    }

    if (data.active_emergency_direction) {

        showMessage(
            elements.requestMessage,
            `Emergency vehicle priority active: ${data.active_emergency_direction}`,
            "warning"
        );

        return;

    }

    if (data.emergency_request) {

        showMessage(
            elements.requestMessage,
            `Emergency request: ${data.emergency_request}`,
            "warning"
        );

        return;

    }

    if (data.pedestrian_active) {

        showMessage(
            elements.requestMessage,
            `Pedestrian crossing active at the ${data.pedestrian_direction} zebra crossing. ${data.pedestrian_blocked_axis || ""} traffic is stopped.`,
            "warning"
        );

        return;

    }

    if (data.pedestrian_request) {

        showMessage(
            elements.requestMessage,
            `Pedestrian request queued for ${data.pedestrian_direction}.`,
            "warning"
        );

        return;

    }

    showMessage(
        elements.requestMessage,
        "No special requests currently active.",
        "success"
    );

}


// ==========================================
// UPDATE MAIN DASHBOARD
// ==========================================

function updateDashboard(data) {

    if (!data) {
        return;
    }

    if (elements.phase) {
        elements.phase.textContent = data.phase || "STOPPED";
    }

    if (elements.countdown) {
        elements.countdown.textContent = data.remaining ?? 0;
    }

    if (elements.totalCycles) {
        elements.totalCycles.textContent = data.total_cycles ?? 0;
    }

    if (elements.totalEmergencies) {
        elements.totalEmergencies.textContent =
            data.total_emergencies ?? 0;
    }

    if (elements.totalPedestrians) {
        elements.totalPedestrians.textContent =
            data.total_pedestrian_requests ?? 0;
    }

    if (elements.emergencyCount) {
        elements.emergencyCount.textContent =
            data.total_emergencies ?? 0;
    }

    if (elements.controllerStatus) {
        elements.controllerStatus.textContent =
            data.running ? "RUNNING" : "STOPPED";
    }

    if (elements.signalStatus) {
        elements.signalStatus.textContent = data.phase || "System stopped";
    }

    if (elements.runningStatus) {

        elements.runningStatus.textContent = data.running
            ? "Traffic controller is running."
            : "Traffic simulation is currently stopped.";

    }

    const nsCount = Number(data.ns_vehicle_count) || 0;
    const ewCount = Number(data.ew_vehicle_count) || 0;

    updateDirectionCounts(nsCount, ewCount);

    updateIntersection(data);

    updateVehicleDensityDisplay(data);

    updateVehicleMovement(data);

    updateAmbulance(data);

    updatePedestrianCrossing(data);

    updateDensityInformation(data);

    updateAnalytics(data);

    updateRequestStatus(data);

}


// ==========================================
// FETCH LIVE STATE
// ==========================================

async function fetchState() {

    try {

        const response = await fetch(API.state, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Unable to fetch traffic state");
        }

        const data = await response.json();

        updateDashboard(data);

    } catch (error) {

        console.error("State fetch error:", error);

    }

}


// ==========================================
// START SIMULATION
// ==========================================

if (elements.startBtn) {

    elements.startBtn.addEventListener("click", () => {
        sendCommand(API.start);
    });

}


// ==========================================
// PAUSE SIMULATION
// ==========================================

if (elements.pauseBtn) {

    elements.pauseBtn.addEventListener("click", () => {
        sendCommand(API.pause);
    });

}


// ==========================================
// RESET SIMULATION
// ==========================================

if (elements.resetBtn) {

    elements.resetBtn.addEventListener("click", async () => {

        const confirmed = confirm(
            "Are you sure you want to reset the traffic simulation?"
        );

        if (!confirmed) {
            return;
        }

        const result = await sendCommand(API.reset);

        if (!result) {
            return;
        }

        renderVehicleLane(elements.northVehicles, 0, "north");
        renderVehicleLane(elements.southVehicles, 0, "south");
        renderVehicleLane(elements.eastVehicles, 0, "east");
        renderVehicleLane(elements.westVehicles, 0, "west");

        lastNorthCount = -1;
        lastSouthCount = -1;
        lastEastCount = -1;
        lastWestCount = -1;

    });

}


// ==========================================
// PEDESTRIAN DIRECTION REQUEST
// ==========================================

if (elements.pedestrianBtn) {

    elements.pedestrianBtn.addEventListener("click", async () => {

        const direction = elements.pedestrianDirection?.value;

        if (!direction) {

            showMessage(
                elements.requestMessage,
                "Please select a pedestrian crossing direction.",
                "error"
            );

            return;

        }

        const result = await sendCommand(
            API.pedestrian,
            {
                direction: direction
            }
        );

        if (result) {

            showMessage(
                elements.requestMessage,
                `Pedestrian request received for the ${direction} zebra crossing. Waiting for a safe signal transition.`,
                "success"
            );

        }

    });

}


// ==========================================
// EMERGENCY DIRECTION REQUEST
// ==========================================

if (elements.emergencyBtn) {

    elements.emergencyBtn.addEventListener("click", async () => {

        const direction = elements.emergencyDirection?.value;

        if (!direction) {

            showMessage(
                elements.requestMessage,
                "Please select an emergency direction.",
                "error"
            );

            return;

        }

        await sendCommand(
            API.emergency,
            {
                direction: direction
            }
        );

    });

}


// ==========================================
// UPDATE NORTH-SOUTH DENSITY
// ==========================================

if (elements.updateNSDensity) {

    elements.updateNSDensity.addEventListener("click", async () => {

        const count = Number(elements.nsVehicleCount.value);

        if (
            !Number.isInteger(count) ||
            count < 0 ||
            count > 30
        ) {

            showMessage(
                elements.densityMessage,
                "Enter a vehicle count between 0 and 30.",
                "error"
            );

            return;

        }

        const result = await sendCommand(
            API.density,
            {
                direction: "NS",
                count: count
            }
        );

        if (result) {

            showMessage(
                elements.densityMessage,
                "North-South traffic density updated successfully.",
                "success"
            );

        }

    });

}


// ==========================================
// UPDATE EAST-WEST DENSITY
// ==========================================

if (elements.updateEWDensity) {

    elements.updateEWDensity.addEventListener("click", async () => {

        const count = Number(elements.ewVehicleCount.value);

        if (
            !Number.isInteger(count) ||
            count < 0 ||
            count > 30
        ) {

            showMessage(
                elements.densityMessage,
                "Enter a vehicle count between 0 and 30.",
                "error"
            );

            return;

        }

        const result = await sendCommand(
            API.density,
            {
                direction: "EW",
                count: count
            }
        );

        if (result) {

            showMessage(
                elements.densityMessage,
                "East-West traffic density updated successfully.",
                "success"
            );

        }

    });

}


// ==========================================
// FULLSCREEN MODE
// ==========================================

if (elements.fullscreenBtn && elements.simulationPage) {

    elements.fullscreenBtn.addEventListener("click", async () => {

        try {

            if (!document.fullscreenElement) {
                await elements.simulationPage.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }

        } catch (error) {

            console.error("Fullscreen error:", error);

        }

    });


    document.addEventListener("fullscreenchange", () => {

        const isFullscreen =
            document.fullscreenElement === elements.simulationPage;

        elements.fullscreenBtn.textContent = isFullscreen
            ? "✕ Exit Fullscreen"
            : "⛶ Fullscreen";

    });

}


// ==========================================
// INITIALIZE SIMULATION
// ==========================================

function initializeSimulation() {

    initializeAmbulance();

    fetchState();

    setInterval(fetchState, 500);

}


// ==========================================
// START APPLICATION
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    initializeSimulation
);