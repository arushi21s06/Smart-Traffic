# 🚦 SmartTraffic – Smart Traffic Signal Control & Simulation System

An intelligent traffic signal management and simulation system built using **Python, Flask, HTML, CSS, and JavaScript**. SmartTraffic uses a Finite State Machine (FSM) approach to simulate traffic signal operations, manage vehicle movement, prioritize emergency vehicles, and handle pedestrian crossing requests.

The project demonstrates how computational logic and automation can improve traffic flow and road safety at a four-way intersection.

---
# LIVE DEMO🎥 : https://smart-traffic-cscd84suf-arushi21s06s-projects.vercel.app/

---
## 🌟 Project Overview

Traditional traffic signals generally operate using fixed timing cycles, regardless of actual traffic conditions.

**SmartTraffic** introduces a simulated intelligent traffic control system that manages signal transitions, responds to traffic density, handles pedestrian requests, and gives priority to emergency vehicles.

The system provides an interactive web-based dashboard where users can start, pause, and reset traffic simulations while monitoring signal states and traffic activity.

---

## ✨ Key Features

### 🚥 1. FSM-Based Traffic Signal Control
- Implements a Finite State Machine (FSM) to manage traffic signal operations.
- Uses six primary traffic signal states.
- Supports automatic state transitions based on timers.
- Ensures safe transitions between North-South and East-West traffic.

### 🚗 2. Traffic Simulation
- Simulates vehicle movement through a four-way intersection.
- Displays individual traffic signal states.
- Supports real-time simulation controls.
- Provides visual representation of traffic flow.

### 📊 3. Adaptive Traffic Density
- Supports traffic density adjustments.
- Simulates traffic management under different traffic conditions.
- Displays traffic statistics through the dashboard.

### 🚶 4. Pedestrian Crossing Management
- Allows pedestrians to request a crossing in four directions:
  - North
  - South
  - East
  - West
- Stops the corresponding vehicle traffic axis during pedestrian crossing.
- Allows traffic on the opposite axis to continue moving.

### 🚑 5. Emergency Vehicle Priority
- Provides priority to emergency vehicles.
- Overrides normal signal operation when an emergency request is received.
- Helps demonstrate emergency-aware traffic signal management.

### 🌗 6. Light and Dark Mode
- Supports light and dark themes.
- Saves the selected theme using browser local storage.
- Maintains the selected appearance across pages and refreshes.

### 📈 7. Analytics Dashboard
- Displays traffic-related statistics.
- Shows current signal phases and simulation status.
- Provides a visual overview of traffic activity.

---

## 🧠 Finite State Machine (FSM) Implementation

SmartTraffic uses a six-state traffic signal cycle.

| State | Signal Phase | Description |
|---|---|---|
| q0 | NS GREEN | North-South traffic moves |
| q1 | NS YELLOW | North-South traffic prepares to stop |
| q2 | ALL RED 1 | Safety transition |
| q3 | EW GREEN | East-West traffic moves |
| q4 | EW YELLOW | East-West traffic prepares to stop |
| q5 | ALL RED 2 | Safety transition |

### State Transition Sequence

```text
q0 → q1 → q2 → q3 → q4 → q5
↑                         |
└─────────────────────────┘
```

Each state represents a specific traffic signal condition. The controller manages transitions to maintain an organized traffic signal cycle.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Core application logic |
| Flask | Backend framework and API handling |
| HTML5 | Webpage structure |
| CSS3 | Styling, animations, and responsive design |
| JavaScript | Frontend interactions and simulation updates |
| Finite State Machine | Traffic signal control logic |

---

## 📂 Project Structure

```text
SmartTraffic/
│
├── app.py
├── requirements.txt
│
├── traffic/
│   ├── __init__.py
│   └── controller.py
│
├── templates/
│   ├── index.html
│   └── simulation.html
│
├── static/
│   ├── css/
│   │   ├── style.css
│   │   └── simulation.css
│   │
│   └── js/
│       ├── script.js
│       └── theme.js
│
└── README.md
```

---

## ⚙️ Installation and Setup

Follow these steps to run SmartTraffic locally.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Directory

```bash
cd SmartTraffic
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

### 4. Activate the Virtual Environment

**Windows:**

```bash
venv\Scripts\activate
```

**macOS/Linux:**

```bash
source venv/bin/activate
```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

### 6. Run the Application

```bash
python app.py
```

### 7. Open in Your Browser

```text
http://127.0.0.1:5000
```

---

## 🎮 How to Use

1. Launch the SmartTraffic application.
2. Open the traffic simulation dashboard.
3. Start the simulation to observe automatic signal transitions.
4. Adjust traffic density to simulate different traffic conditions.
5. Submit pedestrian crossing requests.
6. Trigger emergency vehicle priority to observe signal overrides.
7. Pause or reset the simulation whenever required.
8. Explore the analytics dashboard to monitor traffic activity.

---

## 🎯 Project Objectives

- Understand and implement Finite State Machine concepts in a real-world-inspired application.
- Demonstrate automated traffic signal management.
- Simulate pedestrian-friendly traffic control.
- Explore emergency vehicle prioritization.
- Understand how adaptive logic can support traffic management systems.
- Develop an interactive full-stack Python web application.

---

## 🚀 Future Enhancements

- Real-time vehicle detection using computer vision.
- Integration with CCTV camera feeds.
- AI-based traffic density prediction.
- Dynamic signal timing optimization.
- GPS-based emergency vehicle detection.
- Multi-intersection traffic coordination.
- Live traffic data integration.

---

## 🎓 Learning Outcomes

Through this project, I explored:

- Finite State Machine implementation.
- Python-based application development.
- Flask routing and API integration.
- Frontend and backend communication.
- JavaScript-based dynamic simulation.
- Traffic signal coordination and control logic.
- Responsive web interface development.

---

## 👩‍💻 Author

**Arushi Singh**

Engineering Student | Developer

- GitHub: [@arushi21s06](https://github.com/arushi21s06)
- LinkedIn: [Arushi Singh](https://www.linkedin.com/in/arushisingh21/)

---

## ⭐ Support

If you find this project interesting, consider giving the repository a ⭐ on GitHub!

**SmartTraffic – Making Traffic Management Smarter, Safer, and More Efficient.** 🚦
