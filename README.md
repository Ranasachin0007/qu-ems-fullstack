# QU Event Management System (QU-EMS)

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

A premium, state-of-the-art Event Management System designed for educational institutions. Featuring a futuristic **Cyberpunk UI**, role-based access control, and seamless real-time integration.

---

## 🌟 Features

- **🎭 Role-Based Access Control**: Tailored dashboards for Students, Volunteers, Teachers, and Admins.
- **📅 Event Lifecycle**: Seamless event creation, approval workflow, and registration.
- **🎫 Digital Ticketing**: QR-based attendance tracking (Volunteer module).
- **⚡ Real-time Updates**: Powered by Supabase for instantaneous data synchronization.
- **🎨 Cyberpunk Aesthetic**: High-performance UI with neon accents, glassmorphism, and fluid animations.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion.
- **Backend**: Python 3.10+, FastAPI, Pydantic v2.
- **Database & Auth**: Supabase (PostgreSQL).
- **Tooling**: Node.js, npm, Python venv.

---

## 🚀 Quick Start

### 📋 Prerequisites
- **Node.js** (v16+)
- **Python** (3.10+)
- **Supabase Account**

### 1️⃣ Database Setup

**For New Installations:**
1. Create a project at [Supabase](https://supabase.com/).
2. Navigate to **SQL Editor**.
3. Run the scripts from `backend/database/` in this order:
   - `schema.sql` (Tables & RLS Policies)
   - `seed_data.sql` (Optional sample data)

**For Existing Installations (Upgrading Schema):**
If you deployed a previous version of QU-EMS, you must add the new event fields to your database to prevent API errors. 
1. Navigate to the Supabase **SQL Editor**.
2. Run the `ALTER TABLE` command detailed in `backend/update_db.py` to add columns like `category`, `seats`, and `image` to the `events` table.

### 2️⃣ Backend Setup
Navigate to the `backend` directory:
```bash
cd backend
```

#### Windows (CMD/PowerShell)
```powershell
# Run the automated setup script
.\setup.bat

# OR manually:
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

#### Unix/macOS/Git Bash
```bash
python -m venv venv
source venv/bin/activate  # On Git Bash Windows: source venv/Scripts/activate
pip install -r requirements.txt
```

**Configure Environment:**
Create/Update `.env` in the `backend` folder:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key
```

**Run Server:**
```bash
uvicorn app.main:app --reload
```

### 3️⃣ Frontend Setup
Navigate to the `frontend` directory:
```bash
cd frontend
npm install
npm run dev
```

---

## 📁 Project Structure

```text
qu-ems/
├── frontend/           # React + Vite application
│   ├── src/            # Components, Pages, Hooks
│   └── public/         # Static assets
├── backend/            # FastAPI application
│   ├── app/            # API Routers and Logic
│   └── database/       # SQL Migration scripts
└── README.md           # You are here!
```

---

## ❓ Troubleshooting

**`uvicorn: command not found`**
> Ensure your virtual environment is activated (`venv\Scripts\activate` or `source venv/bin/activate`).

**`ModuleNotFoundError: No module named '...'`**
> Run `pip install -r requirements.txt` inside your activated virtual environment.

**`Supabase Connection Errors`**
> Check your `.env` file credentials and ensure Supabase project is active.

---

## 🗄️ Database SQL Queries

If you need to set up or update your database manually, run these queries in your Supabase SQL Editor.

<details>
<summary><strong>1. Full Schema Setup (For New Installations)</strong></summary>

```sql
-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    roll_number TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT CHECK (role IN ('STUDENT', 'TEACHER', 'VOLUNTEER', 'ADMIN')) DEFAULT 'STUDENT',
    course TEXT,
    status TEXT CHECK (status IN ('VERIFIED', 'PENDING', 'BANNED')) DEFAULT 'PENDING',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'VERIFIED', 'UNVERIFIED', 'COMPLETED')),
  organizer_id UUID REFERENCES public.profiles(id),
  category TEXT DEFAULT 'Event',
  accent TEXT DEFAULT 'cyan',
  type TEXT DEFAULT 'Free',
  seats INTEGER DEFAULT 100,
  speaker TEXT DEFAULT 'TBD',
  credits INTEGER DEFAULT 2,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. REGISTRATIONS TABLE
CREATE TABLE IF NOT EXISTS public.registrations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT CHECK (status IN ('REGISTERED', 'CANCELLED')) DEFAULT 'REGISTERED',
    registered_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

-- 4. ATTENDANCE TABLE
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    marked_by_id UUID REFERENCES public.profiles(id),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    status TEXT CHECK (status IN ('PRESENT', 'ABSENT')) DEFAULT 'PRESENT'
);

-- 5. ASSIGNMENTS TABLE
CREATE TABLE IF NOT EXISTS public.assignments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
    event_name TEXT NOT NULL,
    assignment_type TEXT CHECK (assignment_type IN ('VOLUNTEER_TASK', 'EVENT_HEAD')) DEFAULT 'VOLUNTEER_TASK',
    assignee_name TEXT NOT NULL,
    assignee_email TEXT,
    course TEXT,
    role TEXT,
    task TEXT,
    status TEXT CHECK (status IN ('ACTIVE', 'COMPLETED', 'REMOVED')) DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- Apply Policies (Open for development)
CREATE POLICY "Profiles viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Profiles insertable" ON public.profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Profiles updatable by self" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Events viewable by everyone" ON public.events FOR SELECT USING (true);
CREATE POLICY "Events managed by staff" ON public.events FOR ALL USING (true);

CREATE POLICY "Registrations viewable" ON public.registrations FOR SELECT USING (true);
CREATE POLICY "Registrations insertable" ON public.registrations FOR INSERT WITH CHECK (true);
CREATE POLICY "Registrations deletable" ON public.registrations FOR DELETE USING (true);

CREATE POLICY "Attendance viewable" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Attendance insertable" ON public.attendance FOR INSERT WITH CHECK (true);

CREATE POLICY "Assignments viewable" ON public.assignments FOR SELECT USING (true);
CREATE POLICY "Assignments manageable" ON public.assignments FOR ALL USING (true);

NOTIFY pgrst, 'reload schema';
```
</details>

<details>
<summary><strong>2. Upgrade Script (For Existing Databases)</strong></summary>

```sql
ALTER TABLE public.events
ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Event',
ADD COLUMN IF NOT EXISTS accent TEXT DEFAULT 'cyan',
ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'Free',
ADD COLUMN IF NOT EXISTS seats INTEGER DEFAULT 100,
ADD COLUMN IF NOT EXISTS speaker TEXT DEFAULT 'TBD',
ADD COLUMN IF NOT EXISTS credits INTEGER DEFAULT 2,
ADD COLUMN IF NOT EXISTS image TEXT;

NOTIFY pgrst, 'reload schema';
```
</details>

<details>
<summary><strong>3. Seed Data (Dummy Data)</strong></summary>

```sql
INSERT INTO public.events (title, description, date, location, status, category, accent, type, seats, speaker, credits)
VALUES 
('AI & Machine Learning Workshop', 'A deep dive into neural networks and future tech.', NOW() + INTERVAL '2 days', 'Tech Lab 1', 'VERIFIED', 'Workshop', 'cyan', 'Free', 50, 'Dr. Smith', 5),
('Annual Cultural Fest 2026', 'A night of music, dance, and cultural exchange.', NOW() + INTERVAL '5 days', 'Campus Grounds', 'VERIFIED', 'Festival', 'fuchsia', 'Paid', 500, 'Student Council', 10),
('Hackathon: Cyber Security', '24-hour intense coding challenge on network security.', NOW() + INTERVAL '10 days', 'IT Block - Room 402', 'PENDING', 'Competition', 'emerald', 'Free', 100, 'Tech Club', 15),
('Guest Lecture: Career in Fintech', 'Understanding the evolution of digital payments.', NOW() + INTERVAL '3 days', 'Main Auditorium', 'VERIFIED', 'Lecture', 'amber', 'Free', 200, 'Jane Doe', 2);
```
</details>

<details>
<summary><strong>4. Development RLS Fixes (Unblock API Errors)</strong></summary>

If you encounter `403 Forbidden` or `400 Bad Request` errors in your FastAPI backend logs (due to the backend using the anonymous key), run these queries to unblock all operations for local development:

```sql
-- Option A: Completely disable RLS for local development (Recommended)
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.events DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance DISABLE ROW LEVEL SECURITY;

-- Option B: Enable RLS but allow all operations for anonymous users
CREATE POLICY "Allow ALL for anonymous users on profiles" ON public.profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow ALL for anonymous users on events" ON public.events FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow ALL for anonymous users on registrations" ON public.registrations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow ALL for anonymous users on assignments" ON public.assignments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow ALL for anonymous users on attendance" ON public.attendance FOR ALL USING (true) WITH CHECK (true);
```
</details>

---

## 📜 License
Distributed under the MIT License. See `LICENSE` for more information.
#   q u - e m s - f u l l s t a c k  
 