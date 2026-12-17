# MVP Scope & Product Boundaries — Arreglao

## 1. Product Vision & Pilot Scope
**Arreglao** is a web marketplace connecting homeowners in the metropolitan area of **Barranquilla, Soledad, and Puerto Colombia** with verified home-repair professionals. The platform addresses market informality by combining **AI + historical data** to suggest fair reference price ranges and enforcing a **verified post-service reputation system**.

* **Geographic Pilot Coverage:** Barranquilla (Norte - Centro Histórico, Riomar / Alto Prado, Suroriente / Suroccidente), Soledad (Soledad Metropolitana), and Puerto Colombia (Corredor Universitario / Pradomar).
* **Service Categories (3 Core Verticals):**
  1. **HVAC / Air Conditioning** (*Aire Acondicionado*) — Maintenance, gas recharge, and mini-split installation.
  2. **Plumbing** (*Plomería*) — Leaks, piping, faucets, and drain clearing.
  3. **Electricity** (*Electricidad*) — Short circuits, wiring, breakers, and lighting.

---

## 2. Core End-to-End User Flow (MVP)
The Minimum Viable Product covers a single, complete end-to-end operational lifecycle:

1. **Step 01 — Smart Request Creation:** A `CLIENT` publishes a repair request by selecting their service zone (`zone_id`), entering a text description, service address, and uploading a damage photo to **Supabase Storage** (`service-requests` bucket). The AI module classifies the service category and suggests a fair reference price range in COP based on historical pricing data.
2. **Step 02 — Professional Quoting:** Verified `PROFESSIONAL` users can view all open service requests across the pilot area, prioritizing those matching their preferred locality (`zone_id`) and service category to submit quotes (price, estimated hours, and notes).
3. **Step 03 — Quote Comparison & Acceptance:** The `CLIENT` compares incoming quotes (verification badge, rating, AI review summary, and price) and accepts one winning offer.
4. **Step 04 — Direct Contact & Job Execution:** Accepting a quote transitions the job lifecycle (`ASSIGNED` → `IN_PROGRESS` → `COMPLETED`) and unlocks a direct **WhatsApp** contact button (`wa.me`) between both parties.
5. **Step 05 — Verified Reputation:** Once a job reaches `COMPLETED`, the `CLIENT` submits a verified 1–5 star review, which feeds the `PROFESSIONAL`'s public reputation and AI-generated review summary.

---

## 3. Mandatory Business Rules
To ensure platform quality and prevent abuse, the backend enforces the following non-negotiable domain rules:

* **Role-Based Access Control:** Three distinct roles (`CLIENT`, `PROFESSIONAL`, `ADMIN`) managed via **custom JWT authentication stored in an HttpOnly cookie with CSRF protection** (independent from Supabase Auth).
* **Quote Cap per Request:** Maximum of **5 active quotes** per service request; a `PROFESSIONAL` can submit at most one quote per request.
* **48-Hour Quote Expiration:** Every submitted quote automatically expires **48 hours** after creation (`EXPIRED`) if not accepted by the client.
* **Subscription Tiers (Freemium Model):**
  * **FREE Plan ($0/month):** Basic profile, verification badge eligibility, and a strict limit of **3 submitted quotes per calendar month**.
  * **PRO Plan ($39,900 COP/month):** Unlimited quotes, priority listing, PRO badge, and historical pricing/demand analytics.
* **3-Strike Disciplinary System:** Unjustified cancellations or severe misconduct add a strike (`strikes_count`). Reaching **3 strikes** automatically suspends (`is_suspended = true`) the `PROFESSIONAL` account.
* **Verified Reviews Only:** Reviews can only be submitted once per completed job (`jobs.status = 'COMPLETED'`), preventing fake ratings.

---

## 4. MoSCoW Prioritization Matrix

| Priority | Feature / Module | Included in MVP? |
| :--- | :--- | :---: |
| **Must Have** | Custom JWT registration & login (`HttpOnly` cookies + CSRF protection) for `CLIENT`, `PROFESSIONAL`, and `ADMIN` | Yes |
| **Must Have** | `PROFESSIONAL` profile setup (preferred locality/zone, specialties, verification level, portfolio in **Supabase Storage**) | Yes |
| **Must Have** | Service request creation (client zone selection + AI damage classification + historical price range estimation) | Yes |
| **Must Have** | Quoting engine enforcing max 5 quotes/request, 48h expiration, and 3 quotes/month limit on `FREE` plan | Yes |
| **Must Have** | Quote acceptance, job state machine (`ASSIGNED` → `IN_PROGRESS` → `COMPLETED`), and WhatsApp redirect | Yes |
| **Must Have** | Verified post-completion reviews (1–5 stars) and 3-strike account suspension logic | Yes |
| **Should Have** | AI-generated summary of `PROFESSIONAL` reviews (pros, cons, red flags) | Yes |
| **Should Have** | Basic `ADMIN` panel for `PROFESSIONAL` verification approval and strike management | Yes |
| **Could Have** | `PRO` tier market rate analytics dashboard for professionals | Stretch |
| **Won't Have** | Integrated payment gateways (PSE/Wompi/Stripe) or automated subscription billing | No (Roadmap) |
| **Won't Have** | Built-in real-time chat (handled externally via WhatsApp deep links) | No (Roadmap) |
| **Won't Have** | Real-time GPS technician tracking or native iOS/Android mobile apps | No (Roadmap) |
| **Won't Have** | Academic/SENA certification issuance (platform validates identity and track record, not diplomas) | No (Roadmap) |

---

## 5. Technical Architecture & Constraints
* **Monorepo Structure:** Modular separation across `/frontend`, `/backend`, `/ai`, `/database`, and `/docs`.
* **Backend:** Node.js + NestJS (TypeScript) structured under **Clean Architecture** (*Domain, Application, Infrastructure, Interface*).
* **Database & Media Storage:** Relational PostgreSQL database normalized to **3NF** (12 tables) hosted on **Supabase**, using **Supabase Storage** buckets (`service-requests` and `technician-portfolios`) for media assets.
* **Authentication:** Custom JWT authentication issued by the NestJS backend, stored in `HttpOnly` cookies with CSRF protection (Supabase Auth is not used).
* **AI Service:** Structured JSON contracts (`damage_classification`, `price_estimate`, `review_summary`) with strict schema validation and safe fallback handling.
