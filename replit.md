# Zypix - Photography on Demand

## Overview

Zypix is a comprehensive full-stack photography marketplace that connects customers with professional photographers for on-demand services. The platform features segregated customer and photographer accounts with role-based dashboards, real-time location tracking using free map APIs, comprehensive booking management, payment processing, and supports 20+ photography service types. The application provides a modern glassmorphism design with neural network-inspired aesthetics and a complete English language interface.

## User Preferences

- Preferred communication style: Simple, everyday language
- Interface language: English (specifically converted from Hindi as requested)
- Free map API integration: Using Leaflet with OpenStreetMap
- Segregated account types: Customer and photographer dashboards

## System Architecture

The application follows a comprehensive monorepo structure with full-stack TypeScript implementation:

- **Frontend**: React with Vite, TypeScript, and Tailwind CSS
- **Backend**: Express.js with TypeScript and comprehensive API endpoints
- **Database**: PostgreSQL with Drizzle ORM (10+ interconnected tables)
- **Authentication**: JWT-based with bcrypt password hashing
- **Map Integration**: Leaflet 1.9.4 with react-leaflet 4.2.1 for location services
- **Payment Processing**: Stripe integration for secure transactions
- **UI Components**: Radix UI with shadcn/ui styling system
- **State Management**: TanStack Query for server state management

### Directory Structure

```
├── client/                    # Frontend React application
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   │   ├── auth/        # Authentication components
│   │   │   ├── map/         # Map integration components
│   │   │   └── ui/          # shadcn/ui components
│   │   ├── hooks/           # Custom React hooks (auth, etc.)
│   │   ├── lib/             # Utilities and configurations
│   │   └── pages/           # Route-based page components
├── server/                   # Backend Express API
│   ├── db.ts               # Database connection setup
│   ├── routes.ts           # Comprehensive API endpoints
│   ├── storage.ts          # Database operations layer
│   └── index.ts            # Server entry point
├── shared/                  # Shared types and schemas
│   └── schema.ts           # Drizzle database schema
└── attached_assets/         # Project documentation
```

## Key Components

### Frontend Architecture

- **Framework**: React 18 with TypeScript and comprehensive error handling
- **Routing**: Wouter with protected routes and role-based access control
- **Authentication**: Complete auth system with login/register forms
- **Dashboards**: 
  - Customer Dashboard: Booking management, favorites, notifications
  - Photographer Dashboard: Booking requests, portfolio, reviews, earnings
- **Map Integration**: Real-time location tracking with photographer discovery
- **Styling**: Tailwind CSS with custom Zypix theme and glassmorphism effects
- **Forms**: React Hook Form with Zod validation for all user inputs

### Backend Architecture

- **Authentication**: JWT tokens with bcrypt password hashing
- **API Endpoints**: 25+ comprehensive endpoints covering:
  - User authentication and profile management
  - Booking lifecycle management (create, accept, track, complete)
  - Photographer search and discovery
  - Portfolio and review management
  - Real-time notifications and messaging
  - Payment processing integration
  - Location-based services
- **Database Layer**: Type-safe operations using Drizzle ORM
- **Security**: Request validation, authentication middleware, error handling

### Database Schema (10+ Tables)

**Core Entities:**
- **users**: Base user authentication and profile data
- **customerProfiles**: Customer-specific information and preferences
- **photographerProfiles**: Photographer business details and settings
- **bookings**: Comprehensive booking management with status tracking
- **reviews**: Rating and review system with automated photographer scoring
- **notifications**: Real-time notification system
- **messages**: In-app messaging between customers and photographers
- **portfolioItems**: Photographer portfolio management
- **favorites**: Customer favorite photographer tracking
- **availability**: Photographer schedule and availability management

**Advanced Features:**
- Location-based search with latitude/longitude indexing
- JSONB columns for flexible data storage (preferences, pricing, etc.)
- Automated rating calculations and reputation management
- Comprehensive audit trails and timestamps

## Authentication & Authorization

### User Roles
- **Customer**: Book photography services, manage favorites, view bookings
- **Photographer**: Accept bookings, manage portfolio, track earnings
- **Role-based Routing**: Automatic dashboard assignment based on user role

### Security Features
- JWT token-based authentication with 7-day expiration
- Bcrypt password hashing with salt rounds
- Protected API endpoints with middleware authentication
- Frontend route protection and role-based access control

## Map Integration & Location Services

### Free Map API Implementation
- **Leaflet 1.9.4**: Open-source mapping library
- **OpenStreetMap**: Free map tiles (no API key required)
- **react-leaflet 4.2.1**: React integration compatible with React 18
- **Features**:
  - Real-time user location detection
  - Photographer location markers with custom icons
  - Interactive popups with photographer information
  - Location-based search and filtering
  - Mobile-responsive map controls

## Photography Services (20+ Types)

### Service Categories
- **Instant Photography**: Emergency shoots, last-minute events
- **Personal Events**: Weddings, engagements, family portraits, celebrations
- **Business Photography**: Corporate events, product photography, headshots
- **Specialized Services**: Fashion, street photography, architectural, food photography

## Payment Integration

### Stripe Integration
- Secure payment processing with Stripe API
- Support for one-time payments and subscription billing
- Automated payment capture on booking completion
- Refund and dispute management capabilities

## Data Flow & User Experience

### Customer Journey
1. **Discovery**: Browse photographers via map or search
2. **Booking**: Select service type, schedule, and requirements
3. **Matching**: System notifies available photographers
4. **Communication**: Real-time messaging with selected photographer
5. **Service Delivery**: Track booking progress and completion
6. **Review**: Rate and review photographer performance

### Photographer Journey
1. **Profile Setup**: Create comprehensive business profile and portfolio
2. **Availability Management**: Set schedule and service offerings
3. **Booking Requests**: Receive and respond to customer requests
4. **Service Delivery**: Manage active bookings and client communication
5. **Portfolio Growth**: Add completed work and track reviews
6. **Business Analytics**: Monitor earnings and performance metrics

## Recent Changes (Latest Update - December 2024)

### Comprehensive Business Logic Implementation ✅
- **Matching Algorithm**: Intelligent photographer matching with geospatial queries, skill matching, reputation scoring, and acceptance rate calculation
- **Payment Escrow System**: Stripe-based payment pre-authorization, commission calculation (20% base, 15% for Pro subscribers), and automated payouts
- **Media Management**: Secure photo upload/delivery workflows with proof galleries (7-day expiry), final deliverables, and download token generation
- **Surge Pricing**: Dynamic pricing based on demand/supply ratio, peak hours, weekends, and holidays (up to 2x multiplier)
- **Business Models**: Commission-based monetization, Pro subscriptions with reduced fees, featured profiles, and surge pricing

### Database Enhancements ✅
- Added 5 new tables: `payouts`, `mediaItems`, `bookingRequests`, `downloadTokens` 
- Enhanced booking schema with `serviceType`, `scheduledDate`, payment tracking fields
- Added `stripeCustomerId` to users, subscription fields to photographer profiles
- Implemented comprehensive payment status tracking and refund management

### Core Business Logic Modules ✅
- `server/matching.ts`: Photographer discovery and intelligent matching
- `server/payment.ts`: Payment processing, commission calculation, and payout management  
- `server/media.ts`: Photo upload, gallery management, and secure delivery
- `server/auth.ts`: JWT authentication with role-based access control

### Storage Layer Enhancements ✅
- Added 20+ new methods supporting business logic operations
- Implemented geospatial queries for location-based search
- Added comprehensive statistics and analytics methods
- Enhanced with booking request management and media operations

### Complete API Implementation ✅ (January 2025)
- **Authentication & User Management**: Register, login, profile management
- **Photographer Operations**: Profile updates, online status, availability management, statistics
- **Booking Management**: Create, update, accept, status tracking, broadcast to photographers
- **Payment Processing**: Payment intent creation, capture, refunds, earnings tracking
- **Media Operations**: Photo upload, gallery access, portfolio management, download links
- **Matching & Discovery**: Find photographers, advanced search, surge pricing calculation
- **Communication**: In-app messaging, real-time notifications
- **Analytics**: Platform statistics, customer analytics, photographer performance metrics
- **Subscription Management**: Pro subscription creation and status checking
- **Administrative**: Media cleanup, payout management, booking request handling

### Current Status
The Zypix platform now implements the complete end-to-end operational workflow with all APIs exposed:
- 50+ API endpoints covering all business operations
- Instant bookings (Uber-like model with real-time matching)
- Personal/Business bookings (tender/quote model)
- Complete payment lifecycle with escrow and commission
- Media delivery workflows with secure galleries
- Dynamic pricing and surge multipliers
- Comprehensive photographer and customer journeys
- Full API documentation for frontend integration

## Deployment Strategy

### Environment Configuration
- **Database**: PostgreSQL with comprehensive schema (ready for `npm run db:push`)
- **Authentication**: JWT with environment-based secrets
- **Maps**: No API keys required (using free OpenStreetMap)
- **Payments**: Stripe integration (requires STRIPE_SECRET_KEY)

### Key Scripts
- `dev`: Development server with hot reloading
- `build`: Production build for both client and server
- `start`: Production server startup
- `db:push`: Database schema synchronization (ready to execute)

The application is ready for deployment with all core photography marketplace features implemented, including the specifically requested English interface, segregated dashboards, and free map integration.