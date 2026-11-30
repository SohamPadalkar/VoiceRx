# VoiceRx

### From spoken consultations to accessible digital prescriptions.

**Built for the Build for Bharat Hackathon**

VoiceRx is a voice-first prescription assistant designed for Indian healthcare. It transforms spoken medical instructions into structured, doctor-reviewed digital prescriptions and makes them accessible to patients through a personal dashboard, readable PDFs and multilingual audio instructions.

---

## The Problem

Healthcare communication does not end when a patient leaves the doctor's clinic.

- Handwritten prescriptions can be difficult to interpret.
- Patients may forget dosage instructions after consultations.
- Language and literacy barriers make medical instructions difficult to understand.
- Doctors in busy clinics have limited time for documentation.
- Paper prescriptions can be misplaced or damaged.

Digitizing prescriptions alone is not enough. Patients must also be able to understand them.

## Our Solution

VoiceRx connects doctors and patients through a voice-first healthcare workflow.

Doctors speak naturally in Hindi, Marathi or English. VoiceRx converts their spoken instructions into a structured prescription, which the doctor reviews, edits and confirms.

Patients receive the confirmed prescription in their personal account, where they can read instructions, download a PDF, listen to audio instructions and access their doctor's contact information.

## Key Features

### Doctor Workspace

- Real-time voice transcription
- Multilingual and code-mixed speech input
- AI-powered prescription extraction
- Structured medication information
- Prescription completeness validation
- Manual prescription editing
- Doctor confirmation before finalization
- QR-based patient identification
- Printable multilingual prescriptions

### Patient Workspace

- Persistent patient accounts
- Personal patient QR code
- Digital prescription history
- Audio medication instructions
- Written instructions
- Downloadable prescription PDFs
- Doctor and clinic contact information

### Security Foundation

- Role-based authentication
- Argon2 password hashing
- HTTP-only session cookies
- Prescription ownership checks
- Protected clinical APIs
- Authenticated speech streaming
- Separate demo and live databases

## How It Works

1. The patient creates a VoiceRx account and receives a personal QR code.
2. The doctor scans the QR code or enters the patient's unique ID.
3. With patient consent, the doctor records spoken medical instructions.
4. VoiceRx transcribes the speech and extracts structured prescription information.
5. The doctor reviews, edits and confirms the prescription.
6. A digital prescription becomes available in the patient's account.
7. The patient can read, listen to or download the prescription.

## 🚀 Try VoiceRx

- **Live Demo:** [Launch VoiceRx](https://voicerx-4qdt.onrender.com/)
- **Product Demo:** [Watch on YouTube](https://youtu.be/v4qDcgHEbVQ)

### Demo Access

The hosted application runs in demo mode.
No API keys or local installation required.

| Role | Email | Password |
|------|-------|----------|
| Doctor | doctor@voicerx.demo | VoiceRxDemo123 |
| Patient | patient@voicerx.demo | VoiceRxDemo123 |

> The live demo uses fictional consultations and simulated AI
> extraction. Watch the product demonstration video to see
> real-time microphone recording and live AI capabilities.

> The hosted service may take a minute to wake up after
> inactivity. Please do not enter real patient information.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Backend | Python, FastAPI |
| Speech Recognition | Sarvam AI — Saaras |
| Prescription Extraction | Google Gemini |
| Text-to-Speech | Sarvam AI — Bulbul |
| Real-time Communication | WebSockets |
| Database | SQLite |
| Data Validation | Pydantic |
| PDF Generation | ReportLab |
| Authentication | Argon2, Session Cookies |
| QR Generation | qrcode.react |
| QR Scanning | html5-qrcode |
| Containerization | Docker Compose |

## System Architecture

```mermaid
flowchart TD
    A[Doctor Workspace] --> B[Patient Identification]
    B --> C[Voice Recording]
    C --> D[Sarvam Speech Recognition]
    D --> E[Gemini Prescription Extraction]
    E --> F[Structured Validation]
    F --> G[Doctor Review and Confirmation]
    G --> H[(SQLite Database)]
    G --> I[PDF Generation]
    H --> J[Patient Dashboard]
    J --> K[Prescription History]
    J --> L[Audio Instructions]
    J --> M[Doctor Contact]
    L --> N[Sarvam Text-to-Speech]
    I --> J
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop or Docker Engine with Docker Compose

### Run VoiceRx

Clone this repository and navigate to its root directory.

Run:

```bash
docker compose up --build
```

Open the application:

http://localhost:5173

Backend API documentation:

http://localhost:8000/docs

No API keys or environment configuration are required to explore demo mode.

## Interactive Demo

VoiceRx includes a keyless demonstration environment with fictional consultations.

Select **Try as a doctor** or **Try as a patient** on the login screen.

Alternatively, use the following demo credentials:

| Role | Email | Password |
|---|---|---|
| Doctor | doctor@voicerx.demo | VoiceRxDemo123 |
| Patient | patient@voicerx.demo | VoiceRxDemo123 |

Available sample consultations:

- Fever consultation — English
- Diabetes follow-up — Hindi
- Cough and cold consultation — Marathi

### Demo Walkthrough

1. Sign in as the demo patient and copy the patient ID.
2. Sign in as the demo doctor using a separate browser profile.
3. Identify the patient using the patient ID.
4. Start a consultation and select a sample scenario.
5. Generate, review and confirm the prescription.
6. Download the prescription PDF.
7. Return to the patient dashboard and refresh prescription history.
8. Explore the prescription, written instructions and audio playback.

### Demo Mode vs Live Mode

| Feature | Demo Mode | Live Mode |
|---|---|---|
| Speech recognition | Fictional sample transcripts | Sarvam AI |
| Prescription extraction | Deterministic sample data | Gemini |
| Patient audio | Local browser speech voices | Sarvam AI |
| PDF generation | Available | Available |
| Patient accounts | Available | Available |
| Prescription history | Available | Available |
| API keys | Not required | Required |

Browser-based demo audio depends on installed device voices. Written instructions remain available when a compatible voice is unavailable.

## Live AI Configuration

To enable live AI capabilities, copy `.env.example` to `.env` and configure your API credentials.

```dotenv
DEMO_MODE=false

SARVAM_API_KEY=your_sarvam_api_key
GEMINI_API_KEY=your_gemini_api_key
```

Restart the application:

```bash
docker compose up --build
```

Live-mode doctor accounts must be provisioned separately. Public demo credentials are intended exclusively for the demonstration environment.

Never commit API keys or patient databases to version control.

## Project Structure

```text
VoiceRx/
├── backend/
│   ├── app/
│   │   ├── dependencies/
│   │   ├── providers/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── scripts/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── types/
│   │   └── App.tsx
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Design Principles

**Voice-first, not voice-only.** Doctors can speak naturally while retaining visual control over medical information.

**Human-in-the-loop.** AI assists with documentation. The doctor remains responsible for reviewing and confirming prescriptions.

**Accessibility by design.** Patients receive information through multiple formats, including text, audio and printable documents.

**Built for Bharat.** The application focuses on multilingual communication and practical workflows in Indian clinics.

## Future Roadmap

- Additional Indian languages
- Patient teach-back and comprehension checks
- Medication reminders
- Verified doctor onboarding
- Clinical system integrations
- Offline-first capabilities
- Production-grade security and privacy infrastructure

## Medical and Privacy Disclaimer

VoiceRx is a hackathon prototype, not a certified medical device or an autonomous prescribing system.

It does not diagnose patients or recommend treatments independently. AI-generated information requires review by a qualified medical professional.

Prescription validation currently checks information completeness rather than clinical correctness. Audio narration may contain mixed-language medical terminology.

The current implementation is intended for demonstration using fictional data. Production use requires further clinical validation, privacy safeguards, security testing and regulatory assessment.

---

**VoiceRx — Because a prescription should be understood, not just written.**