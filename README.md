# Listicle - Create and Share Amazing Lists

A modern, full-stack listicle platform similar to Listly, built with Next.js, Express, and PostgreSQL. Create, share, and discover curated lists on any topic with social features including voting, comments, and user following.

## Features

### Core Features
- **User Authentication** - Secure JWT-based authentication with registration and login
- **List Creation** - Create beautiful listicles with items, images, descriptions, and metadata
- **List Discovery** - Browse lists by category, tags, popularity, or recency
- **Voting System** - Upvote/downvote individual list items to rank them
- **Social Features** - Like lists, follow users, and engage with comments
- **Rich Metadata** - Add categories, tags, cover images, and detailed descriptions
- **User Profiles** - View user profiles with their lists and social statistics

### Technical Features
- Modern React with Next.js 14 (App Router)
- TypeScript throughout the stack
- RESTful API with Express
- PostgreSQL database with proper indexing
- Responsive design with Tailwind CSS
- Docker support for easy deployment
- Rate limiting and security headers
- Input validation and sanitization

## Tech Stack

### Frontend
- **Next.js 14** - React framework with server-side rendering
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **Zustand** - State management
- **Axios** - HTTP client
- **React Icons** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **TypeScript** - Type-safe development
- **PostgreSQL** - Relational database
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### DevOps
- **Docker & Docker Compose** - Containerization
- **PostgreSQL 15** - Production-ready database

## Project Structure

```
listicle/
├── backend/                 # Express API server
│   ├── src/
│   │   ├── config/         # Database and app configuration
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth and validation middleware
│   │   ├── routes/         # API routes
│   │   └── index.ts        # App entry point
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
├── frontend/               # Next.js application
│   ├── app/               # Next.js app router pages
│   │   ├── login/         # Login page
│   │   ├── register/      # Registration page
│   │   ├── lists/         # List pages
│   │   └── layout.tsx     # Root layout
│   ├── components/        # React components
│   ├── lib/              # Utilities and API client
│   ├── styles/           # Global styles
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
├── database/              # Database schemas
│   └── schema.sql        # PostgreSQL schema
├── docker-compose.yml    # Docker orchestration
└── README.md            # This file
```

## Getting Started

### Prerequisites
- Node.js 18+ (or Docker)
- PostgreSQL 15+ (or Docker)
- npm or yarn

### Option 1: Using Docker (Recommended)

1. **Clone the repository**
```bash
git clone <repository-url>
cd listicle
```

2. **Start all services**
```bash
docker-compose up -d
```

3. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- PostgreSQL: localhost:5432

The database schema will be automatically initialized on first run.

### Option 2: Manual Setup

#### 1. Database Setup

```bash
# Create database
createdb listicle_db

# Run schema
psql listicle_db < database/schema.sql
```

#### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your settings
# DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, JWT_SECRET

# Start development server
npm run dev

# Or build and start production
npm run build
npm start
```

Backend will run on http://localhost:5000

#### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.local.example .env.local

# Edit .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Start development server
npm run dev

# Or build and start production
npm run build
npm start
```

Frontend will run on http://localhost:3000

## API Documentation

### Authentication

#### Register
```
POST /api/auth/register
Body: { username, email, password, displayName? }
Response: { token, user }
```

#### Login
```
POST /api/auth/login
Body: { username, password }
Response: { token, user }
```

#### Get Profile
```
GET /api/auth/profile/:userId
Response: { id, username, displayName, bio, avatarUrl, ... }
```

### Lists

#### Get Lists
```
GET /api/lists
Query: { category?, userId?, tag?, sort?, page?, limit? }
Response: { lists, pagination }
```

#### Get Single List
```
GET /api/lists/:id
Response: { id, title, description, items, author, ... }
```

#### Create List
```
POST /api/lists
Headers: { Authorization: Bearer <token> }
Body: { title, description?, category?, coverImageUrl?, isPublic?, items[], tags[] }
Response: { created list }
```

#### Update List
```
PUT /api/lists/:id
Headers: { Authorization: Bearer <token> }
Body: { title?, description?, category?, items?, tags? }
Response: { updated list }
```

#### Delete List
```
DELETE /api/lists/:id
Headers: { Authorization: Bearer <token> }
Response: { message }
```

### Social Features

#### Vote on Item
```
POST /api/social/items/:itemId/vote
Headers: { Authorization: Bearer <token> }
Body: { value: 1 | -1 }
```

#### Like List
```
POST /api/social/lists/:listId/like
Headers: { Authorization: Bearer <token> }
```

#### Add Comment
```
POST /api/social/lists/:listId/comments
Headers: { Authorization: Bearer <token> }
Body: { content, parentId? }
```

#### Get Comments
```
GET /api/social/lists/:listId/comments
Response: { comments }
```

#### Follow User
```
POST /api/social/users/:userId/follow
Headers: { Authorization: Bearer <token> }
```

## Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=listicle_db
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRE=7d
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Database Schema

The platform uses PostgreSQL with the following main tables:

- **users** - User accounts and profiles
- **lists** - Listicle posts
- **list_items** - Individual items within lists
- **votes** - Item voting system
- **list_likes** - List likes
- **comments** - Comments on lists
- **follows** - User following relationships
- **tags** - List tags
- **list_tags** - Many-to-many relationship for list tags

See `database/schema.sql` for the complete schema with indexes and triggers.

## Development

### Backend Development
```bash
cd backend
npm run dev  # Runs with nodemon and ts-node
```

### Frontend Development
```bash
cd frontend
npm run dev  # Runs Next.js dev server
```

### Building for Production
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
cd frontend
npm run build
npm start
```

## Security

- Passwords are hashed with bcrypt (10 salt rounds)
- JWT tokens for stateless authentication
- Input validation on all endpoints
- Rate limiting to prevent abuse
- Helmet.js for security headers
- CORS configuration
- SQL injection prevention with parameterized queries

## Future Enhancements

- [ ] Image upload support (S3/Cloudinary integration)
- [ ] Real-time notifications
- [ ] List collaboration features
- [ ] Advanced search with filters
- [ ] User reputation system
- [ ] Email notifications
- [ ] OAuth social login (Google, GitHub)
- [ ] Mobile app (React Native)
- [ ] Admin dashboard
- [ ] Analytics and insights

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Inspired by the now-defunct Listly platform
- Built with modern web technologies and best practices
- Community-driven development

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

**Happy Listing! 📝**