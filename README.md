
# Smart Hospital Queue Management System

A web-based hospital queue management system designed to simplify patient registration, token generation, queue monitoring, and staff operations.

## Live Demo

**Website:** https://smart-hospital-queue-management-system-1-lleu.onrender.com

**Customer Portal:**  
https://smart-hospital-queue-management-system-1-lleu.onrender.com/customer.html

**Staff Login:**  
https://smart-hospital-queue-management-system-1-lleu.onrender.com/staff-login.html

**Hospital Display:**  
https://smart-hospital-queue-management-system-1-lleu.onrender.com/display.html

## Project Overview

The Smart Hospital Queue Management System helps manage hospital patient queues digitally. Patients can register and generate tokens, view their token details, and track their queue status.

Staff can log in to manage patient queues, call the next patient, update patient status, and view completed patient history.

## Key Features

### Customer Module
- Patient registration
- Automatic token generation
- Patient token details
- Live queue tracking
- Estimated waiting time
- Queue status updates

### Staff and Admin Module
- Secure staff login
- Admin dashboard
- Patient queue management
- Call Next Patient
- Patient priority management
- Complete patient service
- Completed patient history

### Hospital Display Module
- Current serving token display
- Queue status monitoring

## Technologies Used

| Category | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js |
| Framework | Express.js |
| Database | MongoDB Atlas |
| Authentication | JWT |
| API | REST API |
| Deployment | Render |
| Version Control | Git and GitHub |

## System Architecture

Customer / Staff
       |
       v
Frontend (HTML, CSS, JavaScript)
       |
       v
Backend (Node.js + Express.js)
       |
       v
MongoDB Atlas Database

## Project Workflow

1. Patient enters personal and department details.
2. System generates a unique queue token.
3. Patient views token details.
4. Patient tracks queue status.
5. Staff logs in to the admin dashboard.
6. Staff calls the next eligible patient.
7. Patient status is updated.
8. Completed patient details are available in history.

## Installation and Setup

### Prerequisites
- Node.js
- MongoDB Atlas account
- Visual Studio Code

### Steps

1. Clone the repository:

   git clone https://github.com/Mohanapriya-1018/Smart-Hospital-Queue-Management-System.git

2. Open the project folder.

3. Install dependencies:

   npm install

4. Configure environment variables in Backend/.env:

   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   PORT=5000

5. Start the backend:

   node Backend/server.js

6. Open the frontend using VS Code Live Server.

## Future Enhancements

- QR-based patient tracking
- SMS notifications
- Advanced analytics dashboard
- Improved patient data security

## Project Status

Developed and deployed as an academic full-stack web application.

## Developer

**MohanaPriya R**

B.Tech – Information Technology

GitHub: https://github.com/Mohanapriya-1018

