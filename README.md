# React Items Management Frontend

This is a React-based frontend application built with Vite, designed to interact with a Django REST Framework backend for item management and JWT authentication.

## Tech Stack
- **Framework**: React 19+
- **Build Tool**: Vite
- **Styling**: CSS (Vanilla)
- **HTTP Client**: Fetch API

## Project Structure
```text
frontend/
├── src/
│   ├── App.jsx          # Main component with authentication and CRUD logic
│   ├── main.jsx         # Application entry point
│   ├── App.css          # Styles for the UI
│   └── index.css        # Global styles
├── index.html           # HTML template
├── package.json         # Dependencies and scripts
└── vite.config.js       # Vite configuration
```

## Setup and Installation

**Prerequisites**
- Node.js 18+
- NPM

**Step 1 — Clone the repository**
```powershell
git clone https://github.com/bruisedSoup/drf-react-auth.git
cd drf-react-auth
```

**Step 2 — Install dependencies**
```powershell
npm install
```

**Step 3 — Run the development server**
```powershell
npm run dev
```

The application will be available at: `http://localhost:5173`

## Backend Requirement
This frontend requires a running instance of the **Django Items API**.
Ensure the backend is running at `http://127.0.0.1:8000`.

Backend Repository: [drf-items-api](https://github.com/bruisedSoup/drf-jwt-crud-api)

