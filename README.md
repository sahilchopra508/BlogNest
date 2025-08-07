# BlogNest - Modern Blogging Platform

A full-featured blogging platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring user authentication, post creation, editing, deletion, and a nested comment system.

## Features

### 🔐 Authentication
- User registration and login with JWT
- Password hashing with bcrypt
- Protected routes and middleware
- User profile management

### 📝 Blog Posts
- Create, read, update, and delete posts
- Rich text content with markdown support
- Post categories and tags
- Draft and published post status
- Post search and filtering
- Pagination for better performance

### 💬 Comments System
- Add comments to posts
- Nested replies to comments
- Real-time comment updates
- Comment author attribution

### ❤️ Social Features
- Like/unlike posts
- View post statistics (views, likes, comments)
- User-friendly interface

### 🎨 Modern UI/UX
- Responsive design for all devices
- Modern gradient backgrounds
- Smooth animations and transitions
- Intuitive user interface
- Modal forms for better UX

## Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Styling with modern features

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn** package manager

## Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd blognest
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Install frontend dependencies
```bash
cd ../frontend
npm install
```

### 4. Environment Setup

Create a `.env` file in the backend directory:
```bash
cd ../backend
touch .env
```

Add the following environment variables:
```env
MONGODB_URI=mongodb://localhost:27017/blognest
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### 5. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows
net start MongoDB

# On macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

## Running the Application

### 1. Start the backend server
```bash
cd backend
npm run dev
```
The backend will start on `http://localhost:5000`

### 2. Start the frontend development server
```bash
cd frontend
npm start
```
The frontend will start on `http://localhost:3000`

### 3. Access the application
Open your browser and navigate to `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get current user profile
- `PUT /api/users/profile` - Update user profile
- `PUT /api/users/change-password` - Change password

### Posts
- `GET /api/posts` - Get all posts (with pagination and filtering)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create new post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post
- `POST /api/posts/:id/like` - Like/unlike post
- `GET /api/posts/user/:userId` - Get user's posts

### Comments
- `POST /api/posts/:id/comments` - Add comment to post
- `POST /api/posts/:postId/comments/:commentId/replies` - Reply to comment
- `DELETE /api/posts/:postId/comments/:commentId` - Delete comment

## Project Structure

```
blognest/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   └── Post.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   └── postRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── Posts.js
│   │   ├── Auth.css
│   │   └── Posts.css
│   └── package.json
└── README.md
```

## Database Schema

### User Model
```javascript
{
  username: String (required, unique),
  email: String (required, unique),
  password: String (required, hashed),
  avatar: String,
  bio: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Post Model
```javascript
{
  title: String (required),
  content: String (required),
  author: ObjectId (ref: User),
  authorName: String,
  tags: [String],
  category: String,
  status: String (enum: ['draft', 'published']),
  likes: [ObjectId (ref: User)],
  views: Number,
  comments: [CommentSchema],
  createdAt: Date,
  updatedAt: Date
}
```

### Comment Schema
```javascript
{
  text: String (required),
  author: ObjectId (ref: User),
  authorName: String,
  replies: [ReplySchema],
  likes: [ObjectId (ref: User)],
  createdAt: Date,
  updatedAt: Date
}
```

## Features in Detail

### User Authentication
- Secure password hashing with bcrypt
- JWT token-based authentication
- Token expiration and refresh
- Input validation and error handling

### Post Management
- Full CRUD operations for posts
- Rich text content support
- Category and tag organization
- Draft and published status
- Author-only editing and deletion

### Comment System
- Hierarchical comment structure
- Nested replies support
- Real-time updates
- Comment moderation (author can delete)

### Search and Filtering
- Text search across post titles and content
- Category-based filtering
- Pagination for performance
- Sort by date, views, or likes

### Responsive Design
- Mobile-first approach
- Cross-browser compatibility
- Modern CSS with gradients and animations
- Accessible design patterns

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions, please:

1. Check the existing issues in the repository
2. Create a new issue with detailed information
3. Include error messages and steps to reproduce

## Future Enhancements

- [ ] Image upload for posts and avatars
- [ ] Rich text editor with markdown support
- [ ] Email notifications for comments
- [ ] Social media sharing
- [ ] Advanced search with filters
- [ ] User roles and permissions
- [ ] Post analytics and insights
- [ ] Real-time notifications
- [ ] Dark mode theme
- [ ] Progressive Web App (PWA) features
