# Overview

VainSmart is a full-stack web application built with React and Express, featuring Firebase authentication and a modern UI design system. The application provides a complete authentication flow with login, registration, and password reset functionality, leading to a dashboard interface. The project uses a monorepo structure with shared code between client and server, and uses Firebase/Firestore as the primary database.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Modern React application using functional components and hooks
- **Vite**: Fast build tool and development server with hot module replacement
- **Wouter**: Lightweight client-side routing library for navigation
- **shadcn/ui**: Comprehensive UI component library built on Radix UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **React Hook Form**: Form management with Zod validation schemas
- **TanStack Query**: Server state management and data fetching

## Backend Architecture
- **Express.js**: Node.js web framework handling API routes and middleware
- **TypeScript**: Type-safe server-side development
- **Modular Route System**: Organized route registration through dedicated modules
- **Memory Storage Interface**: Abstracted storage layer with in-memory implementation for development
- **Request Logging**: Custom middleware for API request/response logging

## Authentication System
- **Firebase Authentication**: Complete auth solution with email/password and Google OAuth
- **Protected Routes**: Client-side route protection based on authentication state
- **Auth Context**: React context providing authentication state throughout the application
- **Redirect Handling**: Automatic redirect management for OAuth flows

## Database Design
- **Firebase/Firestore**: NoSQL document database for scalable cloud storage
- **Schema Validation**: Type-safe data validation using Zod schemas
- **Real-time Updates**: Live data synchronization across clients
- **Security Rules**: Comprehensive Firestore security rules for data protection

## UI/UX Architecture
- **Design System**: Consistent component library with variant-based styling
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Theme System**: CSS custom properties for consistent color schemes
- **Accessibility**: ARIA-compliant components from Radix UI foundation

## Development Configuration
- **Monorepo Structure**: Shared types and schemas between client/server
- **Path Aliases**: Simplified imports using TypeScript path mapping
- **Development Tools**: Integrated error overlays and debugging capabilities
- **Build Pipeline**: Optimized production builds with code splitting

# External Dependencies

## Authentication Services
- **Firebase**: Authentication provider with email/password and Google OAuth support
- **Google OAuth**: Social login integration through Firebase Auth

## Database Services
- **Firebase/Firestore**: Google's NoSQL document database platform
- **Firebase Admin SDK**: Server-side database operations and authentication
- **Firestore Security Rules**: Client-side data access control

## UI Libraries
- **Radix UI**: Unstyled, accessible component primitives
- **Lucide React**: Icon library with consistent design
- **React Icons**: Additional icon sets including social media icons
- **Embla Carousel**: Lightweight carousel component

## Development Tools
- **Replit Integration**: Development environment optimizations and error handling
- **Vite Plugins**: Enhanced development experience with runtime error modals

## Styling Dependencies
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing with autoprefixer
- **Class Variance Authority**: Type-safe component variant management