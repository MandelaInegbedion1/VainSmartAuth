# Overview

VainSmart is a comprehensive marketplace platform built with React and Express, featuring complete e-commerce functionality including merchant registration, product management, customer shopping experience, order processing, payment integration, and administrative controls. The application provides role-based access for admins, merchants, and customers, with Firebase authentication and Firestore as the primary database. The platform includes guest-friendly cart/wishlist functionality, comprehensive checkout process with Paystack payment integration, order management system, and a fully functional Admin Panel.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes

**October 20, 2025**: Dynamic Category Sidebar with Expandable Subcategories
- **Schema Enhancement**: Added `subcategories` array and `icon` fields to category schema
- **Expandable Categories**: Implemented accordion-style sidebar where categories can expand to reveal subcategories
- **Subcategory Navigation**: Created dedicated `/subcategory/:name` route for browsing products by subcategory
- **SubcategoryProducts Page**: New page displaying filtered products with breadcrumb navigation
- **Real-time Updates**: Subcategories auto-load from Firestore and update live when admins modify categories
- **Mobile-Friendly**: Chevron indicators (right/down) show expansion state, with smooth animations
- **Seamless Integration**: Updated existing sidebar component to support subcategory navigation without breaking current functionality

**October 15, 2025**: Product Approval Workflow (Jumia-style Moderation)
- **Status System**: Implemented 5-state product lifecycle (pending_approval → published/rejected/suspended/draft)
- **Admin Review Panel**: Created dedicated "Pending Products" section in Admin Dashboard with:
  - Live count badge showing pending products requiring review
  - Approve/Reject/Suspend actions with reason tracking
  - Complete audit trail (approvedBy, approvedAt, rejectionReason, suspensionReason)
- **Merchant Visibility**: Updated merchant products page to show:
  - Color-coded status badges (yellow=pending, green=published, red=rejected, orange=suspended, gray=draft)
  - Rejection/suspension reason display for transparency
  - Stats breakdown by approval status
- **Security Enhancements**:
  - Admin-role validation on all approval mutations
  - Automatic cleanup of prior rejection/suspension metadata when re-approving
  - Real-time badge updates via callback mechanism
- **Storefront Protection**: Modified product queries to only show "published" products to customers

**October 15, 2025**: Category System Update
- **Category Replacement**: Updated from 10 old categories to 13 new marketplace-specific categories
- **Old Categories Removed**: Automotive, Beauty, Books, Electronics, Fashion, Food, Health, Home & Garden, Services, Sports
- **New Categories Added**: Publishing, Phones/Mobile services, Pets & Animal, Properties/Rent, Sports, Fashion/Clothing, General Services, Science & Technology, Food & Restaurants, Entertainment, Electronic products, Building/construction, Miscellaneous
- **Admin Tools**: Added "Replace All Countries" button in Admin Panel to execute global category migration
- **Sidebar Icons**: Updated category icons to match new category structure (Package icon for Miscellaneous)
- **Database Migration**: Created replaceAllCategories function for atomic category replacement across all countries

**September 20, 2025**: Complete marketplace implementation with all core features
- **Order Management**: Connected all order displays to real Firestore data
- **Merchant Features**: Added comprehensive merchant order management with status updates
- **Review System**: Implemented complete product review functionality for delivered orders
- **Admin Panel**: Enhanced with full order management and real data integration
- **Payment Processing**: Verified Paystack integration throughout the order flow
- **Role-based Access**: All admin, merchant, and customer functionalities fully operational

# Marketplace Features

## Core E-commerce Functionality
- **Product Catalog**: Browse products by category, search, and filtering
- **Shopping Cart**: Guest-friendly cart functionality with persistent storage
- **Wishlist**: Save favorite products for later purchase
- **Checkout Process**: Complete order flow with Paystack payment integration
- **Order Tracking**: Real-time order status updates (processing → shipped → delivered)

## Role-based Access Control
- **Customer**: Browse, purchase, track orders, and review products
- **Merchant**: Manage products, view orders, update order status, track sales
- **Admin**: Full platform management, user oversight, order management, analytics

## Payment & Order System
- **Paystack Integration**: Secure payment processing with webhook support
- **Order Management**: Complete order lifecycle from placement to delivery
- **Commission System**: Automated merchant payouts with configurable commission rates
- **Real-time Updates**: Live order status synchronization across all users

## Product Review System
- **Customer Reviews**: Rate and review delivered products (1-5 stars)
- **Review Management**: Full CRUD operations for customer reviews
- **Rating Aggregation**: Automatic calculation of product ratings and review counts
- **Review Display**: Integrated review sections on product pages and order history

## Product Approval Workflow
- **Moderation System**: Jumia-style product approval workflow before publication
- **Status Lifecycle**: 5-state system (pending_approval → published/rejected/suspended/draft)
- **Admin Review Panel**: Dedicated interface for product approval with approve/reject/suspend actions
- **Merchant Transparency**: Real-time status updates with rejection/suspension reasons
- **Storefront Protection**: Only approved (published) products visible to customers
- **Audit Trail**: Complete tracking of approval history and admin actions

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