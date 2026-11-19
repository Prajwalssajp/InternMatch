# InternMatch AI – AI-Based Internship Recommendation and Allocation Engine

**5th-Semester Information Science and Engineering (ISE) Mini-Project**  
Developed by a team of four undergraduate engineering students.

---

## 1. Project Overview

**InternMatch AI** is a full-stack, enterprise-grade web application engineered to bridge the gap between engineering students seeking industrial internships and corporate recruiters hiring qualified talent. 

Unlike traditional static job boards, InternMatch AI incorporates:
- **PyMuPDF & NLP Resume Parsing**: Automated text and entity extraction from PDF resumes.
- **4-Factor Weighted AI Matching Engine**:
  $$\text{Compatibility Score} = (\text{Skill Score} \times 0.50) + (\text{Interest Score} \times 0.20) + (\text{Project Score} \times 0.20) + (\text{Eligibility Score} \times 0.10)$$
- **Mandatory Eligibility Hard Filtering**: Eliminates candidates failing minimum CGPA or branch requirements.
- **Skill Gap Analysis**: Compares candidate competencies against industry requirements and generates radar/bar readiness charts.
- **Curated 4-Week Personalized Learning Roadmaps**: Actionable weekly milestones with verified tutorial links.
- **Quota-Constrained Internship Allocation Engine**: Assigns candidate pools up to available seats ($N$) while respecting student preferences and preventing double-booking.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React, Recharts |
| **Backend API** | Node.js, Express.js, JWT Authentication, bcryptjs, Multer |
| **AI / NLP Microservice** | Python 3.13, Flask, PyMuPDF, Scikit-learn (TF-IDF, Cosine Similarity), NumPy |
| **Database** | MySQL (with pure `schema.sql`) + Sequelize ORM (with automatic SQLite fallback for zero-friction demo) |

---

## 3. Demonstration Credentials

For college demonstration and evaluation, 1-click login buttons are provided on the landing page and login screen. Alternatively, you can use these seeded credentials:

| Portal | Email | Password | Role Description |
|---|---|---|---|
| **Student Portal** | `prajwal.ise@rvce.edu.in` | `Password@123` | 5th-Sem ISE Student (CGPA: 8.85) |
| **Company Portal** | `recruiter@google.com` | `Password@123` | Google Cloud India (Recruiter) |
| **Admin Portal** | `admin@internmatch.ai` | `Admin@123` | System Administrator |

*Note: 9 additional student accounts (`ananya.ise@bmsce.ac.in`, `sneha.ise@pes.edu`, etc.) and 4 additional companies (`careers@infosys.com`, `campus@microsoft.com`, `talent@zerodha.com`, `hiring@razorpay.com`) are pre-seeded in the database.*

---

## 4. Project Structure

```
internmatch-ai/
|-- ai-service/                   # Python Flask AI / ML Microservice
|   |-- app.py                    # REST API endpoints (/health, /api/matching, /api/resume/parse)
|   |-- resume_parser.py          # PyMuPDF extraction & NLP skill detector
|   |-- matching_engine.py        # 4-factor formula + TF-IDF cosine similarity + hard filter
|   |-- gap_analyzer.py           # Skill gap comparison & curated learning roadmap
|   |-- allocation_engine.py      # Quota-constrained seat allocation optimizer
|   |-- skill_dictionary.py       # 150+ categorized skills, taxonomy & resources
|   |-- sample_resume.pdf         # Sample ISE student PDF resume for live testing
|   |-- requirements.txt
|-- backend/                      # Node.js & Express REST Backend
|   |-- src/
|   |   |-- server.js             # Server entry point (Port 5000)
|   |   |-- config/db.js          # Sequelize connection (MySQL with auto-fallback)
|   |   |-- models/index.js       # User, StudentProfile, CompanyProfile, Internship, etc.
|   |   |-- controllers/          # Business logic (Auth, Student, Company, Admin, Notifs)
|   |   |-- routes/               # Modular Express router endpoints
|   |   |-- middleware/           # JWT verification & Multer PDF upload handler
|   |   |-- seeds/seedData.js     # Seeds 10 students, 5 companies, 20 internships
|   |-- schema.sql                # Complete MySQL DDL schema
|   |-- package.json
|   |-- .env
|-- frontend/                     # React 18 + Tailwind CSS + Vite Frontend
|   |-- src/
|   |   |-- pages/
|   |   |   |-- LandingPage.jsx              # Hero, how-it-works, formula showcase
|   |   |   |-- RoleSelectionPage.jsx        # 3-portal switcher
|   |   |   |-- StudentRegisterPage.jsx      # Student onboarding with branch/CGPA
|   |   |   |-- CompanyRegisterPage.jsx      # Recruiter onboarding
|   |   |   |-- LoginPage.jsx                # Unified login with 1-click demo buttons
|   |   |   |-- student/                     # 8 Dedicated Student Views
|   |   |   |-- company/                     # 4 Dedicated Recruiter Views
|   |   |   |-- admin/                       # Admin Oversight & Moderation View
|   |   |-- components/                      # Navbar, Sidebar, CompatibilityGauge, etc.
|   |   |-- context/AuthContext.jsx          # Auth state & quick-role switcher
|   |   |-- services/api.js                  # Axios client with JWT interceptor
|   |-- package.json
|   |-- vite.config.js
|   |-- tailwind.config.js
|-- README.md
|-- .gitignore
```

---

## 5. Execution Instructions

### Prerequisites
- Node.js (v18+)
- Python (3.10+)
- MySQL (Optional: app automatically uses embedded SQLite if MySQL password is not configured)

### Step 1: Start the Python AI Microservice
```bash
cd ai-service
pip install -r requirements.txt
python app.py
```
*Runs on port 5001 (`http://localhost:5001`).*

### Step 2: Start the Node.js Backend API
```bash
cd backend
npm install
npm run seed     # (Initializes and seeds database)
npm start
```
*Runs on port 5000 (`http://localhost:5000`).*

### Step 3: Start the React Frontend Application
```bash
cd frontend
npm install
npm run dev
```
*Runs on port 3000 (`http://localhost:3000`).*

---

## 6. MySQL Database Setup (Optional Custom Configuration)

To connect directly to your local MySQL instance:
1. Open `backend/.env`
2. Update the credentials:
   ```env
   DB_DIALECT=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=internmatch_ai
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   ```
3. Run `npm run seed` in `backend/` to create all tables and sample data.

---

## 7. Key Evaluation Features for Project Demonstration

1. **PDF Resume Parser**: Go to *Student Portal -> Resume Analyzer* and upload `ai-service/sample_resume.pdf` (or click *Test with Sample ISE Student Resume*). Watch PyMuPDF extract name, college, CGPA, and technical skills live.
2. **AI Matching Calculation**: Go to *Student Portal -> AI Recommendations*. Notice the dynamic compatibility score calculated via the 4-factor formula for each company listing.
3. **Skill Gap Radar & Learning Roadmap**: Go to *Student Portal -> Skill Gap Analysis* and *Roadmap*. Review missing skills and interactive weekly progress checkmarks.
4. **Recruiter Candidate Ranking**: Log in as Company (`recruiter@google.com`), go to *Candidate Ranking*, and see students sorted by AI score. Update status to *Shortlisted*.
5. **Quota Allocation Engine**: Go to *Company Portal -> Allocation Engine*. Select a role (e.g. 2 available seats), run the allocation optimization, review proposed candidates vs waitlist, and click *Confirm Official Allocation*.
6. **Live Notifications**: Notice in-app bell notifications update when application status changes or when allocation is confirmed.
