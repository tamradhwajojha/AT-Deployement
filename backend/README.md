# Activity Tracker Backend API

A comprehensive backend API for tracking coding activity across multiple platforms (LeetCode, Codeforces, GeeksforGeeks, CodeChef).

## 🚀 Features

- **User Authentication**: JWT-based authentication with secure password hashing
- **Multi-Platform Integration**: Fetch data from LeetCode, Codeforces, GeeksforGeeks, and CodeChef
- **Achievement System**: Track and unlock achievements based on coding progress
- **Statistics & Analytics**: Detailed progress tracking and analytics
- **Leaderboards**: Platform-specific and global leaderboards
- **Activity Calendar**: GitHub-style activity tracking

## 🛠️ Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **Axios** - HTTP client for external APIs
- **Cheerio** - Web scraping

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🚀 Getting Started

### 1. Installation

```bash
# Clone the repository
git clone <repository-url>
cd activity-tracker-backend

# Install dependencies
npm install
```

### 2. Environment Setup

Create a `.env` file in the root directory:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/activity-tracker
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/activity-tracker

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
FRONTEND_URL=http://localhost:5173
```

### 3. Database Setup

Make sure MongoDB is running locally or use MongoDB Atlas.

### 4. Start the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id/platforms` - Update platform usernames
- `GET /api/users/:id/stats` - Get user statistics
- `GET /api/users/:id/activity` - Get user activity data
- `DELETE /api/users/:id` - Delete user account

### Platforms
- `POST /api/platforms/sync/:platform` - Sync platform data
- `GET /api/platforms/:platform/leaderboard` - Get platform leaderboard
- `GET /api/platforms/stats` - Get overall platform statistics

### Health Check
- `GET /api/health` - API health check

## 🧪 Testing

Run the test script to verify API functionality:

```bash
node test-api.js
```

## 📊 Database Models

### User
- Basic user information
- Platform-specific data
- Achievements and progress tracking

### Problem
- Individual problem records
- Difficulty and platform categorization
- Time tracking and tags

### Achievement
- Achievement definitions
- Unlock criteria
- Platform-specific and global achievements

## 🔧 External Platform Integration

### LeetCode
- GraphQL API integration
- Web scraping fallback
- Rating and problem tracking

### Codeforces
- Official API integration
- Contest and submission tracking
- Rating system integration

### GeeksforGeeks
- Web scraping (no official API)
- Problem and contribution tracking

### CodeChef
- Web scraping
- Contest and problem tracking
- Star rating system

## 🚨 Rate Limiting & Best Practices

- External API calls are rate-limited
- Caching for frequently accessed data
- Error handling for external service failures
- Secure password hashing with bcrypt

## 🔒 Security Features

- JWT token authentication
- Password hashing with salt
- Input validation and sanitization
- CORS configuration
- Error handling without information leakage

## 📈 Monitoring & Logging

- Console logging for development
- Error tracking and reporting
- Health check endpoints
- Performance monitoring

## 🚀 Deployment

### Environment Variables for Production
- Set `NODE_ENV=production`
- Use strong `JWT_SECRET`
- Configure MongoDB Atlas connection
- Set up proper CORS origins

### Recommended Hosting
- **Heroku** - Easy deployment with MongoDB Atlas
- **Vercel** - Serverless deployment
- **AWS EC2** - Full control deployment
- **DigitalOcean** - Cost-effective VPS

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the test files for usage examples

---

**Note**: This backend is designed to work with the Activity Tracker React frontend. Make sure to configure the frontend to use the correct API endpoints.







