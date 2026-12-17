# DayNest

## About the Project

DayNest is a full-stack task management and daily planning web application designed to help users organize their daily activities and manage their tasks efficiently. Users can create and manage their tasks, organize daily plans, and maintain their personal profiles. The application features a clean.

## Features

- User Registration and Login
- JWT-based Authentication
- Create and Manage Tasks
- Organize Daily Plans
- User Profile Management
- Dark Mode
- Responsive User Interface

## Technologies Used

**Frontend:**

- React.js
- Vite
- JavaScript
- CSS

**Backend:**

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT Authentication

## Project Structure

```
DayNest/
├── backend/
│   ├── controllers/
│   │   ├── planController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── planModel.js
│   │   ├── taskModel.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── planRoutes.js
│   │   └── taskRoutes.js
│   └── server.js
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   ├── profile.jsx
        │   ├── Auth.css
        │   └── profile.css
        └── api.js
```
