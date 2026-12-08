# 🏥 ShasthoPulse | স্বাস্থ্য পালস (MediCare Hub)

A modern, bilingual (**Bangla & English**), full-stack healthcare & hospital management platform designed for hospitals, diagnostic centers, healthcare providers, and patients. Built with **React 18**, **Tailwind CSS**, **Vite 6**, **PHP REST API**, **MySQL**, **Node.js Mailer**, and **EmailJS**.

> 📘 **বাংলা বিস্তারিত ডকুমেন্টেশন:** প্রজেক্টের সম্পূর্ণ বাংলা গাইড দেখতে [ShasthoPulse_Project_Documentation_Bangla.pdf](./ShasthoPulse_Project_Documentation_Bangla.pdf) ওপেন করুন।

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
- **Automated Sequential Test Numbering**: Dedicated test IDs partitioned by investigation category (e.g., `#112266`, `#112267`), ensuring every paid test from the same invoice appears individually in the Lab queue.
- **Recent vs Older Archive**: Keeps the active queue focused on recent patient tests (`Recent`) while organizing older pending requests in `Older Archive` and completed reports in `Verified Reports Archive`.
- **Specimen Life-Cycle Tracking**: Stage tracking for biological samples (Blood, Urine, Serum, Swab) through Pending, Confirmed, and Completed states.
- **Official Pathology Report Generator**: Dynamic parameter templates (CBC, HbA1c, Serum Creatinine, etc.) with A4-formatted print-ready reports.

### 3. 💳 Accounts Counter & POS Billing (`AID`)
- **Auto-Load Latest Prescription**: Instantly loads consultation fees and prescribed diagnostic tests from the patient's latest prescription.
- **Recent vs Archive Ledger**: Clean split between recent invoices and full historical ledger archive with instant search.
- **Smart Discounting & Receipts**: Percentage discount chips, cash/mobile banking methods, print-ready invoices, and instant synchronization with the Lab work queue.

### 4. 👨‍⚕️ Specialist Doctor Portal (`DID`)
- **Strict Doctor Privacy**: Doctors only view appointments and queues assigned to their own ID/profile.
- **Digital E-Prescription Pad & Recent/Archive**: Prescribe medications, dosage, and diagnostic tests, with issued prescriptions sorted latest-first into `Recent` and `Archive` views.

### 5. 💊 Online Pharmacy & Medicine Delivery
- **Curated Medicine Catalog**: Prescription medications, OTC drugs, wellness items, and personal care essentials.
- **Cart & Order Checkout**: Complete ordering flow with receiver, total amount (including delivery), and payment summary.

### 6. 🩺 Interactive Health Tools, Symptom AI & Secured Report Tracker
- **AI-Guided Symptom Checker & Calculators**: Symptom evaluation with department recommendations plus BMI/health calculators.
- **Authenticated Quick Report Tracker**: Strictly gated to logged-in users; patients can only search, view, and print reports matching their own `patient_id`.

### 7. 🛡️ Hospital Admin Control Center (`ADMIN`)
- **Sticky Sidebar & Bilingual UI**: Organized into *Clinical & Operations* and *Staff & Finance* with full Bangla/English switching.
- **Universal Hospital Search**: Search across Patients, Doctors, Lab Staff, Accounts Staff, Appointments, Prescriptions, Invoices, and Lab Reports from a single search bar.
- **Staff & Patient Onboarding**: Create Doctor, Lab, Accounts, and Patient accounts with **Unique Email** enforcement, EmailJS welcome notifications, optional photo upload/URL, and automatic Male/Female avatars.
- **Clickable Finance Metrics**: Interactive revenue and voucher cards linking directly to detailed billing ledgers.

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

## 🔑 Access Credentials & Login Rules

The system enforces strict tab separation between **Patient Login** and **Other Login (Staff & Admin)**, auto-uppercases User IDs, disables browser autofill, and enforces **Unique Email** + **OTP Password Reset**:

| Role / Portal | Example ID | Default Password | Login Tab |
|---|---|---|---|
| **Patient Portal** | `P01`, `P02`, `P01+` | `1234` | Patient Login |
| **Doctor Portal** | `D101+` | `1234` | Other Login (Staff & Admin) |
| **Pathology Lab** | `L101+` | `1234` | Other Login (Staff & Admin) |
| **Accounts / Billing** | `A101+` | `1234` | Other Login (Staff & Admin) |
| **Hospital Administrator** | `ADMIN` | `admin123` | Other Login (Staff & Admin) |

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
