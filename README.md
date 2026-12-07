# ResolveDesk – Support Ticket Tracker

A full-stack web application designed to manage customer support tickets efficiently. Users can create and track tickets, administrators can assign tickets to agents, and agents can manage ticket statuses through a role-based dashboard.

## Live Demo

**Live Application:** https://resolvedessk.netlify.app/

**GitHub Repository:** https://github.com/sagargaikwad05/support-ticket-tracker

## Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Axios
- React Router

### Backend
- Python
- Django
- Django REST Framework
- JWT Authentication

### Database
- MySQL

### Deployment
- Frontend: Netlify
- Backend: Render
- Version Control: Git & GitHub

## Features

### Authentication
- User Registration
- User Login
- JWT-based Authentication
- Protected Routes
- Role-based Access Control

### User Features
- Create Support Tickets
- View Own Tickets
- Track Ticket Status
- View Dashboard Statistics

### Admin Features
- Admin Dashboard
- View All Tickets
- View Available Agents
- Assign Tickets to Agents
- Manage Ticket Status
- Filter Tickets by Status, Category and Priority

### Agent Features
- Agent Dashboard
- View Assigned Tickets
- Update Ticket Status
- Manage Assigned Support Requests

### Ticket Management
- Ticket Categories
- Priority Management
- Ticket Status Tracking
- Ticket Assignment
- Ticket Status History

## User Roles

| Role | Responsibilities |
|---|---|
| ADMIN | Manage tickets and assign agents |
| AGENT | Manage assigned tickets and update status |
| USER | Create and track support tickets |

## Ticket Statuses

- OPEN
- AWAITING_APPROVAL
- APPROVED
- IN_PROGRESS
- RESOLVED
- CLOSED
- REJECTED

## Project Structure

```text
support-ticket-tracker/
│
├── backend/
│   ├── accounts/
│   ├── config/
│   ├── dashboard/
│   ├── tickets/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/sagargaikwad05/support-ticket-tracker.git
```

```bash
cd support-ticket-tracker
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Database Configuration

1. Install and start MySQL.
2. Create a database for the project.
3. Configure database credentials in Django settings.
4. Keep database passwords and secret keys outside the public repository.

### 4. Run Database Migrations

```bash
python manage.py makemigrations
```

```bash
python manage.py migrate
```

### 5. Create Admin Account

```bash
python manage.py createsuperuser
```

### 6. Start Backend Server

```bash
python manage.py runserver
```

Backend runs at:

```text
http://127.0.0.1:8000/
```

### 7. Frontend Setup

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start React application:

```bash
npm start
```

Frontend runs at:

```text
http://localhost:3000/
```

## Environment Configuration

Configure the frontend API URL using the environment variable:

```env
REACT_APP_API_URL=http://127.0.0.1:8000/api
```

For production, configure the API URL to point to the deployed backend.

Do not commit passwords, API keys, database credentials, or Django secret keys.

## Application Screenshots

Add your actual application screenshots here before final submission.

Suggested screenshots:

1. Home Page
2. Registration Page
3. Login Page
4. Admin Dashboard
5. Create Ticket Page
6. Ticket Management Page
7. Agent Dashboard
8. User Dashboard

Example:

```markdown
![Home Page](screenshots/home.png)
![Admin Dashboard](screenshots/admin-dashboard.png)
![Ticket Management](screenshots/ticket-management.png)
```

## Key Learning Outcomes

- Building REST APIs using Django REST Framework.
- Implementing JWT authentication.
- Managing role-based permissions.
- Connecting React frontend with Django backend.
- Designing relational database models using MySQL.
- Implementing ticket assignment and status management.
- Deploying full-stack applications using Netlify and Render.
- Using Git and GitHub for version control.

## Author

**Sagar Raju Gaikwad**

GitHub: https://github.com/sagargaikwad05

LinkedIn: https://linkedin.com/in/sagargaikwad05/

Portfolio: https://sagargaikwad1.netlify.app/

---

**ResolveDesk – Making Support Ticket Management Simple and Efficient.**
