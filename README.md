# TrekMate – Trek Booking and Management System

## 1. Project Overview

TrekMate is a web-based trekking management and booking application. It allows users to browse available treks, book trekking slots, and manage their bookings. It also provides separate dashboards for administrators and trekking staff.

The application uses Flask for the backend REST API and Vue.js for the frontend.

## 2. Technology Stack

**Backend**
- Python 3
- Flask
- Flask-RESTful
- Flask-SQLAlchemy
- Flask-Security-Too
- SQLite

**Frontend**
- HTML5
- CSS3
- JavaScript
- Vue.js 3
- Vue Router
- Bootstrap 5

## 3. Project Structure

```text
TrekMate-V2/
│
├── backend/
│   ├── app.py
│   ├── models.py
│   ├── seed.py
│   ├── trekmate.db
│   └── resources/
│       ├── auth.py
│       ├── treks.py
│       ├── bookings.py
│       ├── admin.py
│       └── staff.py
│
├── frontend/
│   ├── templates/
│   │   └── index.html
│   └── static/
│       ├── images/
│       └── js/
│           ├── app.js
│           ├── router.js
│           ├── api.js
│           └── components/
│               ├── Navbar.js
│               ├── Home.js
│               ├── Login.js
│               ├── Register.js
│               ├── AdminDashboard.js
│               ├── StaffDashboard.js
│               └── UserDashboard.js
│
├── requirements.txt
├── README.md
└── .gitignore
```

## 4. Installation and Setup

### Prerequisites

- Python 3
- pip
- Git

### Step 1: Clone the repository

```bash
git clone <repository-url>
cd TrekMate-V2
```

### Step 2: Create a virtual environment

```bash
python3 -m venv venv
```

Activate the environment:

**Mac/Linux**
```bash
source venv/bin/activate
```

**Windows**
```bash
venv\Scripts\activate
```

### Step 3: Install dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure environment variables

Create a `.env` file inside the `backend` directory.

Configure the required Flask secret key, password salt, and other application settings as required by `app.py`.

Do not commit secret keys or credentials to Git.

### Step 5: Run the application

```bash
cd backend
python app.py
```

Open the application in your browser:

http://127.0.0.1:5000

## 5. User Roles

TrekMate supports three user roles.

### Trekker (User)
- Register and log in.
- Browse approved treks.
- Filter treks by difficulty.
- View available trekking slots.
- Book trekking slots.
- View booking history.
- Cancel eligible bookings.

### Administrator
- View dashboard statistics.
- Create and manage trekking listings.
- Create trekking slots.
- Assign staff to trekking slots.
- Create staff accounts.
- View registered trekkers.
- Activate or blacklist users.
- View all bookings.

### Trekking Staff
- View assigned trekking slots.
- Update slot capacity and status.
- View participants registered for assigned slots.
- View participant contact and emergency contact information.
- Mark slots as completed.

## 6. Main Application Features

### Authentication and Authorization
- User registration and login.
- Token-based authentication.
- Role-based access control.
- Protected dashboards for administrators, staff, and trekkers.

### Trek Management
- Browse approved treks.
- View trek details, difficulty, duration, and itinerary.
- Display future trekking slots.
- Show slot availability.

### Booking Management
- Book available trekking slots.
- Validate participant numbers against available capacity.
- Prevent duplicate active bookings for the same slot.
- Cancel eligible bookings.
- Track booking status.

### Slot Management
- Create trekking slots for approved or pending treks.
- Assign staff to slots.
- Update slot capacity and status.
- Automatically display fully booked slots as closed.
- Display zero available places for closed slots.

### Staff Management
- Display only slots assigned to the logged-in staff member.
- Restrict staff updates to their assigned slots.
- Prevent capacity from being reduced below the number of booked participants.
- Update bookings to Completed when a slot is marked Completed.

## 7. API Endpoints

All API endpoints use the `/api` prefix.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/me` | Get logged-in user details |
| POST | `/api/register` | Register a user |
| GET | `/api/treks` | List approved treks |
| GET | `/api/treks/<id>` | Get trek details |
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings` | View personal bookings |
| POST | `/api/bookings/<id>/cancel` | Cancel a booking |
| GET | `/api/admin/summary` | Get dashboard statistics |
| GET/POST | `/api/admin/treks` | List or create treks |
| POST | `/api/admin/treks/<id>/slots` | Create a slot |
| PUT | `/api/admin/slots/<id>/staff` | Assign staff |
| GET/POST | `/api/admin/staff` | List or create staff |
| GET | `/api/admin/users` | List trekkers |
| POST | `/api/admin/users/<id>/toggle-active` | Toggle user activation |
| POST | `/api/admin/users/<id>/blacklist` | Blacklist a user |
| GET | `/api/admin/bookings` | View all bookings |
| GET | `/api/staff/slots` | View assigned slots |
| PUT | `/api/staff/slots/<id>` | Update an assigned slot |
| GET | `/api/staff/slots/<id>/participants` | View slot participants |

Protected endpoints require a valid authentication token in the `Authentication-Token` request header.

## 8. Database

The application uses SQLite with Flask-SQLAlchemy.

The database file is located at:

```text
backend/trekmate.db
```

The database contains models for:
- Users and roles
- Staff profiles and certifications
- Treks
- Trekking slots
- Bookings
- Reviews

The `seed.py` script is provided for database initialization and sample data. **Running it may recreate the database and erase existing data.** Use it only when a fresh database is intended.

## 9. Running the Application

From the project root:

```bash
cd backend
python app.py
```

Then navigate to:

http://127.0.0.1:5000

To stop the Flask development server, press `Ctrl + C` in the terminal.

## 10. Future Improvements

Potential improvements include:
- Online payment integration.
- Email notifications for bookings.
- User reviews and ratings.
- Advanced trek search and filtering.
- Improved reporting and analytics.
- Deployment to a production hosting environment.

---

**TrekMate – Trek Booking and Management System**