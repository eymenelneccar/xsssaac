# StudyAI Pro - AI-Powered Study Helper

## Overview

StudyAI Pro is a comprehensive web application designed to enhance studying efficiency through AI-powered features. The application provides PDF management, interactive reading capabilities, flashcard generation, quiz creation, progress tracking, and audio summaries. It combines modern web technologies with artificial intelligence to create a seamless study experience.

The system is built as a full-stack TypeScript application with a React frontend and Express.js backend, featuring real-time AI assistance for document analysis, content generation, and personalized learning experiences.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type-safe component development
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod schema validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured route organization
- **File Processing**: Custom PDF processing utilities with multer for file uploads
- **AI Integration**: OpenAI API integration for content generation and analysis

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Schema Management**: Drizzle Kit for migrations and schema synchronization
- **File Storage**: Local filesystem storage with organized upload directories

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session storage
- **User Model**: Simple user system with default user implementation
- **Security**: Basic request validation and error handling middleware

### Development and Deployment
- **Development Server**: Vite development server with HMR (Hot Module Replacement)
- **Build Process**: Separate frontend (Vite) and backend (esbuild) build pipelines
- **Static Assets**: Vite handles frontend asset optimization and bundling
- **Environment Configuration**: Environment variable-based configuration

### Key Features Architecture
- **PDF Processing**: Mock PDF processing with metadata extraction and page splitting capabilities
- **AI Content Generation**: Structured AI services for translation, summarization, flashcard creation, and quiz generation
- **Progress Tracking**: Comprehensive progress monitoring with file completion status and user analytics
- **Study Tools**: Integrated flashcard study sessions, interactive quizzes, and reminder management
- **Audio Features**: AI-generated audio summaries with transcript generation

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production database needs
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### AI and Content Processing
- **OpenAI API**: Primary AI service for content generation, translation, and summarization
- **PDF Processing Libraries**: Ready for integration with pdf-parse, pdf2pic, or pdf-lib for production PDF handling

### UI and Styling Libraries
- **Radix UI**: Comprehensive set of accessible, unstyled UI primitives
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Modern icon library for consistent iconography
- **date-fns**: Date manipulation and formatting utilities

### Development and Build Tools
- **Vite**: Next-generation frontend build tool with fast HMR
- **TypeScript**: Type-safe development across frontend and backend
- **esbuild**: Fast JavaScript bundler for backend compilation
- **TanStack Query**: Powerful data fetching and caching library

### Form and Validation
- **React Hook Form**: Performant forms with minimal re-renders
- **Zod**: TypeScript-first schema validation library
- **@hookform/resolvers**: Validation resolver for React Hook Form and Zod integration

### File Upload and Processing
- **Multer**: Node.js middleware for handling multipart/form-data file uploads
- **React Dropzone**: Drag-and-drop file upload component for React