# 🏥 MediCare Hub - Smart Hospital & Healthcare Management System

A modern, full-stack, enterprise-grade healthcare management platform designed for hospitals, diagnostic centers, healthcare providers, and patients. Built with **React 18**, **Tailwind CSS**, **PHP REST API**, and **MySQL**.

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-blue?logo=github)](https://github.com/akramulhasanemon/medicare-hub)
[![React](https://img.shields.io/badge/React-18.x-cyan?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-6.x-purple?logo=vite)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.x-teal?logo=tailwindcss)](https://tailwindcss.com/)
[![PHP](https://img.shields.io/badge/PHP-8.x-indigo?logo=php)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-8.x-orange?logo=mysql)](https://www.mysql.com/)

---

## 🌟 Key Modules & Specialized Portals

### 1. 👥 Patient Portal (`PID`)
- **Appointment Vault**: Real-time tracking and scheduling for doctor consultations across all clinical departments.
- **Diagnostic Lab Test Records**: Automated sequential test tracking (e.g., `LAB-112233`), sample collection status, and instant viewing/printing of verified pathology reports.
- **Strict Privacy & Isolation**: Medical history, vitals, and prescriptions are strictly bound to verified Patient IDs (`PID`) or verified phone numbers.
- **Digital Health Vitals & Telemetry**: Dynamic live ECG telemetry simulation and comprehensive vitals tracking (Blood Pressure, SpO2, Heart Rate, Blood Sugar, Temperature).

### 2. 🧪 Pathology & Diagnostic Lab Portal (`LID` / `TID`)
- **Automated Sequential Test Numbering**: Dedicated test IDs partitioned by investigation category (e.g., CBC: 112233, Creatinine: 112234).
- **Specimen Life-Cycle Tracking**: Stage tracking for biological samples (Blood, Urine, Serum, Swab) through Collected, Processing, and Completed states.
- **Comprehensive Diagnostic Catalog**: Standardized hospital investigation battery (29+ clinical tests including CBC with ESR, Serum Creatinine, Lipid Profile, LFT, Dengue NS1, HbA1c, etc.).
- **Official Pathology Report Generator**: Complete A4-formatted reports with normal reference ranges, critical indicator flags, and pathologist electronic verification.

### 3. 💳 Accounts Counter & POS Billing (`AID`)
- **Universal Multi-Entity Search**: Instant lookup across all hospital identifiers:
  - `PID` : Patient Profile & Unpaid Tests
  - `DID` : Doctor Consultation Dues
  - `TID` : Test / Token Invoice
  - `AID` : Cashier Staff ID
- **Smart Discounting**: Pre-configured percentage chips (0%, 5%, 10%, 15%, 20%, 25%, 50%) with dynamic tax and deduction calculation.
- **Official Hospital Money Receipts**: Print-ready invoices featuring barcodes, cashier stamps, and official "PAID" seals.
- **Automated Lab Dispatch**: Billing confirmation instantly synchronizes invoices with the Pathology Lab work queue.

### 4. 👨‍⚕️ Specialist Doctor Portal (`DID`)
- **Consultation Schedule Management**: View upcoming appointments, patient queues, and clinical histories.
- **Digital Prescription Pad**: Prescribe medications, dosage, diagnostic tests, and dietary advice.
- **Chamber Slip & Clinical Notes**: Quick chamber slips with follow-up instructions and diagnosis details.

### 5. 💊 Online Pharmacy & Medicine Delivery
- **Curated Medicine Catalog**: Prescription medications, OTC drugs, wellness items, and personal care essentials.
- **Cart & Order Checkout**: Simple ordering flow with prescription upload options and doorstep delivery tracking.

### 6. 🩺 Interactive Health Tools & Symptom Checker
- **AI-Guided Symptom Checker**: Interactive questionnaire evaluating symptoms and recommending the right hospital department.
- **Clinical Calculators**: Body Mass Index (BMI), Daily Caloric Requirements (BMR/TDEE), and Daily Water Intake trackers.

### 7. 🛡️ Hospital Admin Control Center
- **Executive Analytics Dashboard**: Real-time overview of revenue, daily appointments, pending lab orders, and department utilization.
- **Staff & Doctor Directory**: Manage credentials, schedules, and active duty status for physicians, lab technicians, and cashiers.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend UI** | React 18, Vite 6, Tailwind CSS 3, Lucide React Icons |
| **Styling & Print** | Custom CSS variables, responsive mobile-first grid, A4 `@media print` stylesheets |
| **Backend API** | PHP 8 RESTful JSON API with PDO prepared statements & CORS headers |
| **Database** | MySQL (Relational schema with foreign keys and index constraints) |
| **State & Resilience** | React Context (`AuthContext`, `DataContext`) with LocalStorage fallback for seamless offline operation |

---

## 📁 Project Structure

```text
medicare-hub/
├── frontend/                     # React 18 SPA (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/           # Navbar, Footer, Hero, Services, DoctorCard, AppointmentModal,
│   │   │                         # EmergencyModal, QuickReportTrackerModal, FloatingQuickActionDial,
│   │   │                         # ProfileSettingsView
│   │   ├── pages/                # Home, Doctors, Pharmacy, LabTests, SymptomChecker,
│   │   │                         # HealthTools, Login, Register, UserDashboard,
│   │   │                         # AdminDashboard, DoctorPortal, LabPortal, AccountsPortal
│   │   ├── context/              # AuthContext (roles & session), DataContext (central hospital state)
│   │   ├── data/                 # mockData.js (seed investigations, initial doctors, test catalog)
│   │   ├── App.jsx               # ErrorBoundary, global layout, modal orchestration & routing
│   │   ├── main.jsx              # React DOM mounting
│   │   └── index.css             # Theme typography, medical animations & print styling
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                      # PHP REST API
│   ├── config/database.php       # MySQL PDO connection & error handling
│   ├── api/                      # REST endpoints (auth, doctors, appointments, admin stats, etc.)
│   │   ├── login.php
│   │   ├── register.php
│   │   ├── doctors.php
│   │   ├── appointments.php
│   │   ├── update_appointment.php
│   │   ├── update_profile.php
│   │   ├── send_sms.php
│   │   └── admin_stats.php
│   └── database/schema.sql       # Relational schema and initial seed data
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18.x or later)
- **npm** or **yarn**
- **PHP** (v8.0+ optional for backend API)
- **MySQL / Apache** (e.g. XAMPP, optional for database persistence)

---

### Frontend Setup

1. Open your terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Launch the development server:
   ```bash
   npm run dev
   ```

4. Open your browser at:
   ```text
   http://localhost:3000   (or http://localhost:3001 if port 3000 is occupied)
   ```

> **Note**: The frontend comes pre-configured with client-side state fallbacks (`DataContext`), allowing full testing of booking, accounts billing, and lab reporting even without an active PHP/MySQL server.

---

### Backend & Database Setup (Optional)

1. **Deploy PHP API**:
   - Copy or symlink the project folder into your web server root (e.g., `C:\xampp\htdocs\medicare-hub`).
   
2. **Setup Database**:
   - Start Apache and MySQL in XAMPP.
   - Open **phpMyAdmin** (`http://localhost/phpmyadmin`).
   - Create a database named `medicare_db`.
   - Import `backend/database/schema.sql`.

3. **Verify Database Configuration**:
   - Check `backend/config/database.php` and verify your MySQL host, username, and password credentials:
     ```php
     $host = "localhost";
     $db_name = "medicare_db";
     $username = "root";
     $password = "";
     ```

---

## 🔑 Demo Access Credentials

The system provides pre-configured role-based credentials for testing all modules:

| Role / Portal | ID / Access Code | Password / Access Key | Description |
|---|---|---|---|
| **Patient Portal** | `P01` or `P05` | Direct Login / Phone | Personal health records, lab reports, and appointment history |
| **Doctor Portal** | `D101` / `D102` | Registered Password | Consultation dashboard, queue management, and digital prescriptions |
| **Pathology Lab** | `L101` | Registered Password | Sample accessioning, specimen status, and pathology reporting |
| **Accounts / Billing** | `A101` | Registered Password | Multi-ID search, billing counter POS, discount engine, and receipts |
| **Hospital Administrator** | `admin@medicare.com` | `admin123` | System oversight, financial metrics, doctor and staff roster |

---

## 📡 REST API Reference

| Endpoint | Method | Description |
|---|---|---|
| `/backend/api/login.php` | `POST` | Authenticate user credentials and return user role token |
| `/backend/api/register.php` | `POST` | Register a new patient account with auto-generated `PID` |
| `/backend/api/doctors.php` | `GET` | Retrieve active doctors filtered by department |
| `/backend/api/appointments.php` | `GET` / `POST` | List appointments or schedule a new consultation |
| `/backend/api/update_appointment.php` | `POST` | Update appointment status (Confirmed, Completed, Cancelled) |
| `/backend/api/update_profile.php` | `POST` | Update patient profile details and emergency contact data |
| `/backend/api/admin_stats.php` | `GET` | Fetch overall metrics (revenue, patients, doctor count) |

---

## 🔒 Security & Data Integrity
- Prepared SQL statements (`PDO`) across all endpoints to prevent SQL injection.
- Role-based route guard and access segregation across Patient, Doctor, Lab, Accounts, and Admin views.
- Strict input sanitization and standard CORS response headers on all API routes.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

Developed with ❤️ for modern healthcare management.
