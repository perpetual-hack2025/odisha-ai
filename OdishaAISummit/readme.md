# Odisha AI Summit Conference Website

## Overview

This is a modern, full-stack web application for the Odisha AI Summit conference. The application serves as a comprehensive platform for conference attendees, speakers, and organizers, featuring speaker profiles, event scheduling, venue information, and registration management. The project combines Odisha's rich cultural heritage with cutting-edge AI technology themes, creating an immersive conference experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built using **React 18** with **TypeScript** in a modern single-page application (SPA) architecture. Key design decisions include:

- **Vite** as the build tool for fast development and optimized production builds
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management, providing caching, synchronization, and background updates
- **Framer Motion** for animations and smooth user interactions
- **React Hook Form** with **Zod** validation for type-safe form handling
- **Shadcn/ui** component library with **Radix UI** primitives for accessible, customizable UI components
- **Tailwind CSS** for utility-first styling with custom color schemes reflecting Odisha's cultural identity

The frontend follows a component-based architecture with clear separation of concerns. Pages are composed of reusable sections (hero, speakers, schedule, venue, registration), and UI components are abstracted into a shared component library.

### Backend Architecture
The backend uses **Express.js** with **TypeScript** in an ESM module setup. Core architectural decisions include:

- **RESTful API** design with clear endpoints for speakers, registrations, and schedule management
- **Modular storage abstraction** with an `IStorage` interface allowing easy switching between in-memory and database implementations
- **Centralized error handling** with structured error responses
- **Request/response logging** middleware for debugging and monitoring
- **Schema validation** using Zod schemas shared between frontend and backend

The server is configured for both development (with Vite integration) and production deployments, supporting hot module replacement during development.

### Data Storage Solutions
The application uses **Drizzle ORM** with **PostgreSQL** for data persistence. **CRITICAL UPDATE (Aug 2025)**: Switched from in-memory storage to persistent database storage to prevent data loss on server restarts.

Design choices include:

- **Schema-first approach** with TypeScript types generated from Drizzle schemas
- **Shared schema definitions** between frontend and backend using the `/shared` directory
- **JSON columns** for flexible data like speaker expertise arrays and social links
- **UUID primary keys** with database-generated defaults
- **Timestamp tracking** for audit trails
- **Persistent storage implementation** ensuring speaker data survives server restarts
- **Database connection** via Neon serverless PostgreSQL

The database schema supports three main entities: speakers, registrations, and schedule items, with appropriate relationships and constraints. Admin-added speakers are now permanently stored in the database.

### Security and Authentication
**INTELLIGENT CHATBOT INTEGRATION (Aug 22, 2025)**: Deployed advanced AI assistant system:

**Agentic AI Features**:
- **Autonomous Web Research**: Real-time speaker information gathering from internet sources
- **Intelligent Data Enrichment**: Automatically enhances speaker profiles with latest research and achievements
- **Speaker Discovery**: AI-powered discovery of potential conference speakers based on expertise
- **Adaptive Learning**: Updates knowledge base automatically when new information becomes available
- **Contextual Understanding**: Advanced reasoning with confidence scoring and citation support
- **Fallback Intelligence**: Multi-tier response system ensuring high availability

**Agentic Technical Architecture**:
- **Web Search Integration**: Parallel Web Systems API for real-time information retrieval
- **Knowledge Management**: Automated speaker data enrichment and discovery systems
- **API Endpoints**: `/api/chatbot/discover-speakers`, `/api/chatbot/enrich-speakers`
- **Research Pipeline**: Automated analysis and extraction of speaker information from web sources
- **Admin Controls**: Manual and automated knowledge base updates with research capabilities

**SECURITY OVERHAUL (Aug 21, 2025)**: Implemented comprehensive enterprise-grade security measures:

**Security Middleware Stack**:
- **Helmet.js**: Security headers including CSP, HSTS, X-Frame-Options
- **Multi-tier rate limiting**: 100/50/10 requests per IP for different endpoint types
- **CORS protection**: Origin validation with wildcard domain support
- **Trust proxy configuration**: Secure IP tracking for rate limiting
- **HTTP method restrictions**: Specific allowed methods per endpoint
- **Request size limits**: Protection against large payload attacks

**Admin Authentication**:
- **Protected admin endpoints**: Speaker management, registrations, newsletter subscriptions
- **Enhanced authentication**: Support for both form-based and Bearer token auth
- **Security logging**: Failed authentication attempt monitoring
- **Environment variable support**: Secure credential configuration

**Production Security Features**:
- **Error handling**: Different responses for development vs production
- **Input validation**: Comprehensive Zod schema validation
- **Health check endpoints**: System monitoring without authentication
- **404/405 handling**: Proper error responses for invalid requests

### Build and Deployment
The build system is optimized for both development and production:

- **Vite** handles frontend bundling with code splitting and optimization
- **esbuild** compiles the Express server for production deployment
- **TypeScript compilation** with strict type checking across the entire codebase
- **Asset optimization** including image processing and font loading
- **Environment-specific configurations** for development vs. production

The application is structured for easy deployment to platforms like Replit, with proper static asset serving and production build processes.

## External Dependencies

### AI & Chatbot Services
- **Parallel Web Systems API**: Enterprise-grade AI platform for intelligent chatbot responses
  - Chat API: Real-time conversational AI with advanced reasoning capabilities
  - Search API: Web content discovery and knowledge enhancement
  - Performance: 2-3x faster response times compared to fallback systems
  - Features: Citation support, confidence scoring, contextual understanding

### Database Services
- **Neon Database**: Serverless PostgreSQL provider via `@neondatabase/serverless`
- **Drizzle ORM**: Modern TypeScript ORM for database operations and migrations

### UI and Styling
- **Radix UI**: Comprehensive suite of low-level UI primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Framer Motion**: Production-ready motion library for React animations
- **Lucide React**: Icon library providing consistent iconography

### State Management and API
- **TanStack Query**: Powerful data synchronization for React applications
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation library

### Development Tools
- **Vite**: Next-generation frontend build tool
- **TypeScript**: Static type checking for enhanced developer experience
- **PostCSS**: CSS processing with autoprefixer for browser compatibility

### Fonts and Assets
- **Google Fonts**: Custom font loading for Inter, Poppins, and other typefaces
- **Unsplash**: External image CDN for speaker photos and venue imagery

### Production Dependencies
- **Express.js**: Web application framework for Node.js
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **date-fns**: Modern JavaScript date utility library

The application leverages these external services to provide a robust, scalable, and maintainable conference management platform while maintaining good performance and user experience.
