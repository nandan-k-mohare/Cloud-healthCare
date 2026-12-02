# CareCloud - Cloud Computing in Healthcare (Mini Project Demo)

CareCloud is a self-contained, offline-first educational demo that illustrates how a healthcare application could use cloud-computing concepts to manage patient records, appointments, role-based access and synchronisation.

> **Important limitation:** This is a front-end simulation, not a real cloud healthcare system. The application uses the browser's `localStorage` as a small local stand-in for a cloud database. No data is uploaded to a server, no API is called and no cryptographic encryption is performed. Do not enter real patient or medical information. The “Stored on Cloud” and “Encrypted” labels are deliberately marked as simulated demo concepts.

## What is Cloud Computing in Healthcare?

Cloud computing makes configurable computing resources such as storage, servers, networks and applications available over a network when needed. In healthcare, cloud-based services can support electronic health records, appointment systems, medical reports, communication between authorised care teams, backup and recovery, and the scaling of services as demand changes.

A real healthcare deployment must also address identity and access management, consent, data minimisation, encryption, audit trails, availability, backup policies, applicable laws and provider responsibilities. This project demonstrates the workflow concepts only; it is not certified for clinical use or regulatory compliance.

## Features

1. **Login and role selection** - Sign in as Doctor, Patient or Admin using a display name. The demo does not use passwords. A Patient sees records and appointments associated with the entered name; staff roles can view the shared sample workspace. Doctors and Admins can add patient records; Admins can delete them.
2. **Role-aware dashboard** - Live patient and appointment counts, browser-storage estimate, sample doctor presence, weekly appointment chart and recent activity feed.
3. **Patient records** - Add, search, filter, view and (Admin only) delete sample records. An upload animation illustrates Local → Uploading → Cloud Saved when online.
4. **Appointment booking** - Book a consultation with a sample doctor, view the appointment list and cancel a scheduled booking.
5. **Cloud sync simulation** - Switch the simulated connection Offline/Online. Offline changes are stored locally and marked Sync Pending. Restore the connection or use the manual sync action to run the sync animation.
6. **Cloud benefits** - Explains anywhere access, data security, cost saving, backup and recovery, scalability, plus the IaaS/PaaS/SaaS service layers.
7. **Offline operation** - No external libraries, internet connection, API key, database installation, Python or Node.js is required.

## 60:30:10 Colour System

- **60% Dominant:** `#F8FAFC` - off-white/light grey background and content surfaces.
- **30% Secondary:** `#0E7490` - teal sidebar, navigation, headings and primary controls.
- **10% Accent:** `#F59E0B` - amber highlights, important values, active navigation and call-to-action details.

White and restrained neutral text/border shades are used for legibility. No external icon or font downloads are required.

## Folder Structure

The ZIP extracts directly to this flat folder:

```text
Cloud_Healthcare_Demo_Final/
├── index.html
├── style.css
├── script.js
├── README.md
├── run.bat
└── run.sh
```

## How to Run

### Option A: Double-click

- **Windows:** Double-click `run.bat`.
- **macOS:** Open Terminal in this folder and run `./run.sh` (or right-click `index.html` and open it in a browser).
- **Linux:** Run `./run.sh` from a terminal. If needed, first run `chmod +x run.sh`.

### Option B: VS Code + Live Server

1. Open VS Code.
2. Select **File → Open Folder** and choose `Cloud_Healthcare_Demo_Final`.
3. Open `index.html`, then choose **Open with Live Server** (if the Live Server extension is installed).

You can also open `index.html` directly in a modern browser. All file references are relative.

## Suggested Demo Walkthrough

1. Sign in as **Doctor** with the name `Dr. Priya Sharma`.
2. Open **Patient records**, add a sample patient, and watch Local → Uploading → Cloud Saved. Search for the new name and open View.
3. Open **Appointments**, book a consultation for today, and check the appointment list and dashboard count.
4. Open **Cloud sync centre**, switch Offline, add another patient or appointment, and observe Sync Pending. Switch Online and watch the sync animation finish.
5. Open **Cloud benefits** and explain how IaaS, PaaS and SaaS can support a healthcare application.

### Sample patient login

To demonstrate the patient portal, sign in with the **Patient** role and the name `Asha Rao`. The patient view is filtered to that sample patient's records and appointments. Use **Admin** to demonstrate record deletion.

## How to Explain in Viva (5 Points)

1. **Problem and purpose:** Healthcare teams need reliable access to patient information and appointment details. Cloud computing can provide network-accessible, scalable storage and application services.
2. **Architecture:** Explain the stack: IaaS provides virtual servers, storage and networking; PaaS provides the application runtime and development platform; SaaS provides the hospital or patient-facing application.
3. **Data flow:** A user signs in, creates a patient record or appointment, and the front-end saves it. In this demo, `localStorage` acts as a local stand-in for a cloud database.
4. **Offline and synchronisation:** When the cloud toggle is Offline, changes are tagged as pending. When it returns Online, the demo runs a sync animation and marks pending records as synced. In a production system this would require a real backend, conflict handling and secure network transport.
5. **Security and limitations:** Explain role-based screens and why healthcare systems need authentication, consent, least-privilege access, encryption, audit logging, backups and legal compliance. This prototype has no real authentication or encryption, so it must use fictitious data only.

## Data and Reset

Application records persist in this browser under the localStorage key `carecloud_healthcare_demo_v1`. To reset the demonstration to its original sample data, open browser developer tools → Application/Storage → Local Storage → the current page, remove that key, then refresh. Alternatively, clear this page's site data in browser settings. This action only resets this local demo.

## Research References

- NIST, **The NIST Definition of Cloud Computing (SP 800-145)**: https://csrc.nist.gov/pubs/sp/800/145/final
- National Health Authority / ABDM, **Health Information Provider and Health Information User Guidelines**. The guidelines describe patient consent for health-record access and consent revocation: https://abdm.gov.in/strapicms/uploads/HIP_HIU_Guidelines_f85df336ec.pdf
- WHO Regional Office for Europe, **Cybersecurity and privacy maturity assessment and strengthening for digital health information systems** (19 March 2025): https://www.who.int/europe/publications/i/item/WHO-EURO-2025-11827-51599-78854

This project is a classroom demonstration only. It is not a hospital information system, medical device, clinical decision-support tool, or production cloud deployment.
