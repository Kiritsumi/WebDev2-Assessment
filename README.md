# Yoga Studio Booking System

# Link to Live Version(hosted on Render)
https://webdev2-assessment.onrender.com

## Overview
This application is a web-based booking system for a yoga studio.  
Users can browse courses and sessions, while organisers can manage courses, sessions, bookings, and users.

---

## How to Run the Site

1. Install dependencies:
    npm install

2. Seed the database
    npm run seed

3. Start the server
    node index

4. Open in browser
    http://localhost:3000



---

## Test Accounts

- **Organiser:** admin@yoga.local > admin123
- **Student:** fiona@student.local > password123

---

## Features Implemented

### Public Users
- View homepage with upcoming courses
- Browse all courses
- View course details and sessions
- Redirected to login when attempting to book

### Registered Users
- Login and logout
- Book full courses
- Book individual sessions
- View booking confirmation

### Organiser Features
- Access organiser dashboard
- Create and delete courses
- Add, edit, and delete sessions
- View participant lists for sessions
- Manage users:
  - Promote users to organiser
  - Delete users

---

## Validation and Business Rules
- Prevent booking when a session is full
- Prevent deleting sessions with bookings
- Prevent deleting users with bookings
- Prevent deleting courses with booked sessions
- Role-based access control for organiser features

---

## Technologies Used
- Node.js
- Express.js
- Mustache (server-side rendering)
- Jest (testing)

---

## Summary
The prototype has been extended into a fully functional system with authentication, booking logic, organiser tools, and validation to ensure correct and secure operation.