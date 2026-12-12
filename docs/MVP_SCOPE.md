# MVP Scope and Specifications Document — Arreglao

**Program:** Capstone Project (Advanced Track) — RIWI

**Development Duration:** 3 Weeks

**Pilot Geographic Coverage:** Barranquilla, Soledad, and Puerto Colombia (Metropolitan Area)

**Pilot Categories:** Air Conditioning, Plumbing, and Electrical

## 1\. Value Proposition

**Arreglao** is a web platform that connects clients in the Barranquilla metropolitan area with verified home maintenance technicians, combating informality and price uncertainty through artificial intelligence, historical rate data, and a verified reputation system.

## 2\. Core Product Flow (End-to-End)

1. **Damage Description (Step 01 — AI + Data):** The client describes the issue, enters the service address, and attaches a photo. The system automatically classifies the category, infers the geographic zone, and suggests a fair price range based on local historical data.
2. **Quote Reception (Step 02):** Active technicians in that category and zone submit their price quotes and estimated completion times (maximum **5 quotes** per request).
3. **Comparison and Selection (Step 03):** The client compares the offers by evaluating the proposed price, verification level, rating, and an AI-generated review summary, then accepts the chosen quote.
4. **Service Execution (Step 04):** The job progresses through the statuses `ASSIGNED` → `IN\\\_PROGRESS` → `COMPLETED`. A direct **WhatsApp** contact button is enabled to coordinate logistical details.
5. **Verified Rating (Step 05):** Once the job is marked as `COMPLETED`, the client rates the technician (1 to 5 stars + comment), updating their public reputation and feeding the rate history database.

## 3\. Key Business Rules

* **Quote Expiration:** Every quote has an automatic validity of **48 hours** from submission; after this period, its status changes to `EXPIRED` and it can no longer be accepted.
* **Offer Limit:** Each service request allows a maximum of **5 active quotes**.
* **Freemium Model for Technicians:**

  * **Free Plan (`FREE`):** Allows submitting up to **3 quotes per month**.
  * **Pro Plan (`PRO`):** Unlimited quotes, priority listing, Pro badge, and access to a basic zone analytics dashboard.
* **Disciplinary System (`3 Strikes`):** Unjustified non-compliance or abandonment of a service adds a strike to the technician. Upon accumulating **3 strikes (`strikes\\\_count = 3`)**, the account is automatically suspended.
* **Strictly Verified Reviews:** The review form is only enabled when an associated job exists with the status `COMPLETED`.

## 4\. Scope Matrix (MoSCoW)

### Must Have (Essential for the MVP)

* **JWT-based** registration and login with differentiated roles (`CLIENT`, `TECHNICIAN`, `ADMIN`).
* Technician profile management including specialties, coverage zone, photo portfolio, and verification level.
* Service request creation with image upload to cloud storage (**AWS S3**).
* Complete quoting workflow (5-quote limit, 48-hour expiration, monthly limit enforcement for Free vs. Pro).
* Job status management (`ASSIGNED` → `IN\\\_PROGRESS` → `COMPLETED`), direct WhatsApp link, verified reviews, and 3-strike control.
* Clean Architecture (**Clean Architecture** in Backend), relational database normalized up to **3NF** (PostgreSQL on Supabase), and cloud deployment with a public URL.

### Should Have (AI and Data Differentiator)

* Automatic classification of category and geographic zone from text and photo via a multimodal API.
* Reference price range suggestion cross-referencing AI with historical data (`historical\\\_pricing`).
* Automatic AI-generated summary of reviews per technician.
* Basic rate and performance metrics dashboard for technicians on the `PRO` plan.

### Could Have (If time permits at the end of Sprint 2)

* Social authentication with **Google OAuth** (database schema and JWT prepared from Sprint 0).
* Email notifications for new quotes or job status updates.

### Won't Have (Out of MVP Scope — Future Roadmap)

* **Integrated payment gateways:** Service payment is arranged directly between client and technician; the Pro subscription will be simulated in the MVP.
* **In-platform real-time chat:** Practically resolved via direct redirection to WhatsApp.
* **Live GPS tracking and native mobile apps (iOS/Android):** The MVP is delivered as a responsive web application.
* **Direct academic certification of technicians:** Arreglao validates operational reputation; institutional partnerships (e.g., SENA) are part of future expansion.

## 5\. Architecture and Tech Stack

* **Repository:** Monorepo under GitFlow (`/database`, `/backend`, `/frontend`, `/ai`, `/docs`) with `main` and `develop` branches protected via Pull Requests.
* **Database:** PostgreSQL hosted on **Supabase** (normalized up to 3FN).
* **File Storage:** **Supabase Buckets** for damage photos and technician portfolios.
* **Backend:** Node.js / NestJS with TypeScript under **Clean Architecture** (`Domain`, `Application`, `Infrastructure`, `Interface`).
* **Frontend:** Responsive web application in TypeScript.
* **Artificial Intelligence:** Consumption of multimodal models via API with structured JSON outputs.

## 6\. Team and Responsibilities

* **Data Architect \& Scrum Master:** DB Design (3FN), seed data, rate analytics, Jira board management, and Git workflow control.
* **Backend (2 members):** REST API in NestJS under Clean Architecture, JWT authentication, business rules, and integration with S3, AI, and PostgreSQL.
* **Frontend (2 members):** UI/UX design (Figma) and responsive web interface implementation.
* **Artificial Intelligence (1 member):** Structured prompt design, multimodal validation, and JSON response contracts.

