# AERA_OS — The Operating System for Autonomous AI Workers

> **"Hire digital employees. No code. No workflows. Connect → Run."**

AERA is a revolutionary two-layer platform designed to transition AI from chat-based assistants to fully autonomous digital employees. It combines a consumer-facing **Marketplace** with a powerful **Execution Engine (OS)**.

![AERA Banner](https://via.placeholder.com/1200x600/000000/00FF94?text=AERA_OS+SYSTEM_ONLINE)

---

## 🏗 Architecture

AERA is built on a dual-layer architecture designed to abstract the complexity of AI orchestration.

### LAYER 1: The Marketplace (Distribution)
The world’s first app store for autonomous agents.
*   **Discover:** Browse verified agents by category (Sales, DevOps, Finance, HR).
*   **Install:** One-click deployment to your personal OS instance.
*   **No Code:** Zero configuration required.
*   **No API Keys:** Users do not need to manage OpenAI/Anthropic keys; the platform handles compute.

### LAYER 2: AERA OS (Execution)
The runtime environment where agents live and work.
*   **Control Center:** Monitor active workforce, system resources, and logs.
*   **Live Terminal:** Real-time visualization of agent thought processes and actions.
*   **Native Integrations:** Agents connect directly to tools (Slack, AWS, Stripe, HubSpot) via the OS kernel.
*   **Memory & Scheduling:** Persistent context and automated task cron jobs.

---

## 🤖 Available Agents (v1.0 Catalog)

The current system ships with the following pre-configured autonomous modules:

| Agent Name | Role | Category | Capabilities |
| :--- | :--- | :--- | :--- |
| **SalesForce Prime** | Lead Generation & CRM | `SALES` | Email Automation, Calendar Booking, CRM Sync |
| **DevOps Sentinel** | Infrastructure Guard | `DEV` | Server Monitoring, Auto-Scaling, Error Logging |
| **FinLedger** | Auto-Bookkeeping | `FINANCE` | Expense Tracking, Invoice Gen, Tax Prep |
| **RecruitAI** | Talent Scout | `HR` | Resume Parsing, Interview Scheduling |
| **ContentDynamo** | Social Media Manager | `CONTENT` | Copywriting, Image Gen, Cross-platform Scheduling |

---

## 🎨 Design System & Aesthetic

AERA utilizes a **Premium Industrial Cyberpunk** design language.

*   **Typography:**
    *   *Display:* `Chakra Petch` (Futuristic, square-ish sans)
    *   *Monospace:* `Space Mono` (Terminal/Code aesthetic)
*   **Color Palette:**
    *   `#00FF94` (AERA Green) - System Status / Success
    *   `#FF00FF` (AERA Pink) - Marketplace / Commerce
    *   `#FAFF00` (AERA Yellow) - OS / Processing
    *   `#00C2FF` (AERA Blue) - Developer / Data
    *   `#050505` (Void Black) - Backgrounds
*   **Visual Effects:**
    *   CRT Scanlines & Digital Noise overlays.
    *   Glassmorphism (`backdrop-blur`) with high-contrast neon borders.
    *   "Server Blade" UI layouts.

---

## 🛠 Technical Stack

*   **Frontend:** React 19
*   **Styling:** Tailwind CSS (Custom config for colors/fonts)
*   **Icons:** Lucide React
*   **Visualization:** Custom SVG Wireframes & Terminal Emulators
*   **Build Tool:** Vite / ESM

---

## 🚀 Getting Started

To initialize the local development environment:

```bash
# 1. Install dependencies
npm install

# 2. Boot the system
npm start
```

### File Structure

```
/
├── components/          # UI Components
│   ├── LandingPage.tsx  # Layer 1 & 2 Marketing View
│   ├── UserDashboard.tsx # The actual OS Interface
│   ├── LiveTerminal.tsx # Scrolling log component
│   └── ...
├── constants.ts         # Mock Data (Agents, Logs, Stats)
├── types.ts             # TypeScript Definitions
├── App.tsx              # Main Router/State Manager
└── index.html           # Entry point & Font/Style imports
```

---

## 🔐 Authentication Modes

The platform supports two distinct user flows:

1.  **User Mode:** For business owners looking to hire agents. Focus on the Marketplace and Control Center.
2.  **Developer Mode:** For engineers building agents. Focus on Analytics, Earnings, and the Creator Hub.

---

*System Status: ONLINE*
*Version: 2.4.0*
