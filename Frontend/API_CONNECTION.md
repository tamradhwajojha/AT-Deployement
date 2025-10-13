# Frontend-Backend API Connection

This document explains how the React frontend connects to the backend API.

## Configuration

### Base URL
- **Development**: `http://localhost:3001/api`
- **Production**: Set via `REACT_APP_API_URL` environment variable

### API Endpoints

#### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - User logout

#### User Management Endpoints
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id/platforms` - Update platform usernames
- `GET /api/users/:id/stats` - Get user statistics
- `GET /api/users/:id/activity` - Get user activity
- `DELETE /api/users/:id` - Delete user account

#### Platform Endpoints
- `GET /api/platforms/:platform` - Get platform data
- `POST /api/platforms/:platform/sync` - Sync platform data

## Implementation Details

### API Service Layer (`src/services/api.js`)
- Centralized API configuration
- Axios interceptors for authentication
- Error handling and token management
- Request/response transformation

### Authentication Context (`src/context/AuthContext.jsx`)
- Real backend authentication
- Token management
- User state management
- Loading states

### User Data Hook (`src/hooks/useUserData.js`)
- User statistics fetching
- Activity data management
- Platform updates
- Error handling

### Components Updated
- **Dashboard**: Uses real API data with fallbacks
- **AuthModal**: Async authentication with loading states
- **SummaryStats**: Real-time data from API

## Environment Variables

Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:3001/api
```

## Backend Requirements

Ensure your backend is running on port 3001 with the following:
- CORS enabled for `http://localhost:5173`
- JWT authentication
- MongoDB connection
- All API routes properly configured

## Error Handling

The application includes comprehensive error handling:
- Network errors
- Authentication errors
- API response errors
- Loading states
- User feedback

## Testing the Connection

1. Start the backend server: `cd activity-tracker-backend && npm run dev`
2. Start the frontend: `npm run dev`
3. Register a new account or login
4. Check browser network tab for API calls
5. Verify data is loading from the backend

## Troubleshooting

### Common Issues
1. **CORS errors**: Ensure backend CORS is configured for frontend URL
2. **Authentication failures**: Check JWT token in localStorage
3. **API not responding**: Verify backend is running on correct port
4. **Data not loading**: Check browser console for API errors

### Debug Steps
1. Check browser developer tools → Network tab
2. Verify API calls are being made
3. Check response status codes
4. Review console for JavaScript errors
5. Verify backend logs for server-side errors
