# VainSmart Setup Instructions

## Prerequisites
- Node.js 18+ installed
- Firebase account with project set up

## Setup Steps

### 1. Extract and Install
```bash
# Extract the archive
tar -xzf vainsmart-backup.tar.gz

# Navigate to project
cd vainsmart-project

# Install dependencies
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory:
```
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id_here
```

### 3. Firebase Configuration
1. Go to Firebase Console
2. Create a new project (or use existing)
3. Enable Authentication with Email/Password and Google
4. Enable Firestore Database
5. Copy the config values to your `.env` file

### 4. Run the Application
```bash
# Start development server
npm run dev
```

## Project Structure
- `client/` - React frontend with Vite
- `server/` - Express.js backend
- `shared/` - Shared TypeScript schemas
- `components.json` - shadcn/ui configuration

## Features
- Complete authentication system (email/password + Google OAuth)
- User profiles with KYC functionality
- Merchant registration system
- Admin dashboard
- Worldwide address selection (195+ countries, 1000+ cities)
- Modern UI with Tailwind CSS and shadcn/ui

## Database
- Uses Firestore for user profiles and merchant data
- Drizzle ORM for type-safe database operations
- PostgreSQL support configured

## Tech Stack
- React 18 + TypeScript
- Express.js + TypeScript
- Firebase Authentication & Firestore
- Tailwind CSS + shadcn/ui
- Vite for build system
- Wouter for routing