# AradhyaFlow – Puja Booking & Notification Management System

AradhyaFlow is a web-based puja booking and notification management application designed to simplify the process of booking pujas and tracking their progress.

The application provides a structured booking workflow, allowing users to track each stage of a puja, from booking confirmation to video availability.

## ✨ Features

- **Puja Booking:** Create and manage puja bookings.
- **Booking Workflow:** Track booking status through different stages.
- **Automated Notifications:** Generate notifications when booking statuses change.
- **Status Tracking:** Follow the puja journey from confirmation to completion.
- **Video Availability:** Notify users when the puja video becomes available.
- **Database Integration:** Store and manage booking information using Supabase.

## 🔄 Booking Workflow

The application follows this workflow:

1. Booking Confirmed
2. Puja Started
3. Puja Completed
4. Video Available

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js

**Database & Services**
- Supabase

## 📁 Project Structure

```text
AradhyaFlow/
│
├── client/          # React frontend
│
├── server/          # Express backend
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AradhyaFlow
```

### 2. Set up the frontend

```bash
cd client
npm install
npm run dev
```

### 3. Set up the backend

Open another terminal:

```bash
cd server
npm install
npm start
```

### 4. Environment Variables

Create `.env` files in the required frontend and backend directories.

Add the necessary Supabase credentials and configuration variables. Refer to your project's environment variable names and keep all secret keys private.

## 🚀 Future Improvements

- Responsive design for mobile and tablet devices.
- Improved user authentication and authorization.
- Enhanced booking management.
- Real-time notification updates.
- Public deployment and production improvements.

## 👩‍💻 Developed By

**Suranjana Paul**

Computer Science & Engineering Student

- LinkedIn: [Your LinkedIn Profile](https://www.linkedin.com/in/suranjana-paul-52969b288/)
