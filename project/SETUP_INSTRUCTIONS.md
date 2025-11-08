# Parent-University Feedback Portal - Setup Instructions

## Overview
An AI-powered feedback and engagement platform connecting parents with university administration, featuring sentiment analysis and intelligent routing.

## Features
- **Parent Feedback Submission**: Easy-to-use form for parents to submit feedback
- **AI Sentiment Analysis**: Automatically analyzes feedback sentiment (positive, negative, neutral)
- **Smart Routing**: Automatically routes feedback to appropriate departments
- **Priority Detection**: Identifies urgent issues using keyword analysis
- **Admin Dashboard**: Comprehensive dashboard for managing and responding to feedback
- **Real-time Updates**: Live updates when new feedback is submitted
- **Authentication**: Secure admin access with Supabase Auth

## Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Supabase account (already configured)

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Your `.env` file is already configured with Supabase credentials. Verify these variables exist:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Database Setup
The database schema is already configured with:
- **departments**: University departments with contact information
- **feedback_categories**: Categories for organizing feedback
- **feedback**: Main feedback table with sentiment analysis

Default departments and categories have been pre-populated.

### 4. Edge Function
The sentiment analysis edge function is deployed at:
```
/functions/v1/process-feedback
```

## Running the Application

### Development Mode
```bash
npm run dev
```
The application will start at `http://localhost:5173`

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Type Checking
```bash
npm run typecheck
```

## Using the Application

### For Parents (Public Access)
1. Navigate to the home page
2. Fill out the feedback form with:
   - Parent name and email
   - Student name and ID
   - Feedback category
   - Subject and detailed message
3. Submit the form
4. Feedback is automatically analyzed for sentiment and routed to the appropriate department

### For Admins
1. Click "Admin Login" in the navigation
2. Sign up for an admin account or login
3. Access the Admin Dashboard to:
   - View all submitted feedback
   - See sentiment analysis results (positive, negative, neutral)
   - Filter by status, priority, or sentiment
   - Update feedback status (pending, in_progress, resolved, closed)
   - Respond to parent feedback
   - View department routing information

## How It Works

### Sentiment Analysis Engine
The system uses keyword-based sentiment analysis with:
- **Urgent Keywords**: Detects emergency situations requiring immediate attention
- **Negative Keywords**: Identifies concerns and issues
- **Positive Keywords**: Recognizes appreciation and satisfaction

### Automatic Priority Assignment
- **Urgent**: Contains emergency/safety keywords
- **High**: Multiple negative keywords detected
- **Medium**: Standard feedback
- **Low**: Positive feedback

### Department Routing
Feedback is automatically routed based on category:
- Academic Performance → Academic Affairs
- Course Quality → Academic Affairs
- Student Support → Student Services
- Campus Facilities → Facilities Management
- Financial Concerns → Financial Aid
- General Feedback → Administration

## Database Tables

### feedback
Stores all parent feedback with:
- Parent and student information
- Feedback content
- Sentiment analysis results (sentiment, score, priority)
- Routing information
- Status tracking
- Admin responses

### departments
University departments with contact information

### feedback_categories
Predefined categories linked to departments

## Security
- Row Level Security (RLS) enabled on all tables
- Public can submit feedback (anonymous submission allowed)
- Admin dashboard requires authentication
- Real-time subscriptions for live updates

## Troubleshooting

### Build Errors
```bash
npm run typecheck
```
Check for TypeScript errors before building.

### Database Connection Issues
Verify your `.env` file has correct Supabase credentials.

### Edge Function Errors
Check the browser console for API errors when submitting feedback.

## Tech Stack
- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Edge Functions**: Deno runtime
- **Authentication**: Supabase Auth
- **Icons**: Lucide React

## Default Categories
1. Academic Performance
2. Course Quality
3. Student Support
4. Campus Facilities
5. Financial Concerns
6. General Feedback

## Support
For issues or questions, contact the development team or submit feedback through the portal itself!
