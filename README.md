## Frontend Developer Task
Overview
React + TypeScript blog application with user authentication and post management.

## Features
User registration and login with JWT
Create, read, update, and delete posts
Post categories (NOTICE, FREE, QNA, ETC)
File upload for images
Pagination and responsive design

Quick Start
bash
# Install dependencies
npm install

# Start development server
npm start
Environment Setup
Create .env file in root directory:

env
REACT_APP_API_URL=https://front-mission.bigs.or.kr

#### Project Structure
src/components/ - Reusable UI components

src/pages/ - Page components (Login, Posts, etc.)

src/services/ - API services

src/context/ - React Context for state management

src/types/ - TypeScript type definitions

### API Integration
Authentication: /auth/signup, /auth/signin

Boards: /boards (CRUD operations with pagination)

All board endpoints require JWT access token

### Usage
Register new account or login

Browse posts on main page

Create new posts with optional images

Edit or delete your posts

View post details by clicking "View"

### Build & Deploy
bash
# Production build
npm run build

# Deploy build/ folder to any static host
Notes
Includes CORS proxy for development

Automatic token refresh handling

Responsive design for all devices

Form validation and error handling
