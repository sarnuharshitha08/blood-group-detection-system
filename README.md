# Blood Group Detection using Fingerprint Analysis

A MERN stack application that uses AI/ML to detect blood groups from fingerprint images. This project demonstrates biometric analysis with machine learning capabilities.

## Features

- **Fingerprint Upload & Analysis**: Upload fingerprint images for blood group detection
- **AI-Powered Detection**: Machine learning algorithms analyze fingerprint patterns
- **User Authentication**: Secure registration and login system
- **Analysis History**: Track and manage past fingerprint analyses
- **Real-time Results**: Get instant blood group predictions with confidence scores
- **Data Visualization**: Interactive charts and statistics
- **Responsive Design**: Modern UI built with React and Tailwind CSS

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **TensorFlow.js** - Machine learning
- **Sharp** - Image processing
- **Multer** - File upload handling
- **JWT** - Authentication tokens
- **Bcrypt** - Password hashing

### Frontend
- **React** - UI framework
- **React Router** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **React Dropzone** - File uploads

## Project Structure

```
blood-group-fingerprint-detector/
├── backend/
│   ├── models/           # Database models
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── uploads/          # File uploads
│   ├── server.js         # Server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── contexts/     # React contexts
│   │   ├── pages/        # Page components
│   │   └── App.js        # Main app component
│   ├── public/           # Static files
│   └── package.json
├── package.json          # Root package.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (installed and running)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd blood-group-fingerprint-detector
```

### 2. Install Dependencies
```bash
# Install all dependencies (backend and frontend)
npm run install-all

# Or install separately
cd backend && npm install
cd ../frontend && npm install
```

### 3. Environment Setup
Create a `.env` file in the `backend` directory:
```bash
cd backend
cp .env.example .env
```

Edit the `.env` file with your configuration:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/bloodgroup_detector
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# On Windows
net start MongoDB

# On macOS/Linux
sudo systemctl start mongod
# or
mongod
```

### 5. Run the Application
```bash
# Start both backend and frontend concurrently
npm run dev

# Or start separately
npm run server    # Backend only
npm run client    # Frontend only
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

### 1. Register an Account
- Visit http://localhost:3000/register
- Fill in your details and create an account

### 2. Upload Fingerprint
- Login to your account
- Navigate to the Analysis page
- Upload a clear fingerprint image (JPEG, PNG, BMP, TIFF)
- Click "Analyze Fingerprint"

### 3. View Results
- Get instant blood group prediction with confidence score
- View detailed analysis including:
  - Pattern type (loop, whorl, arch)
  - Ridge count
  - Minutiae points
  - Quality score
  - Processing time

### 4. Manage History
- Access your analysis history
- Verify/unverify results
- Filter and search analyses

## API Endpoints

### Authentication
- `POST /api/users/register` - Register new user
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/dashboard` - Get dashboard data

### Fingerprint Analysis
- `POST /api/fingerprint/analyze` - Analyze fingerprint
- `GET /api/fingerprint/user/:userId` - Get user's analyses
- `GET /api/fingerprint/:id` - Get specific analysis
- `PUT /api/fingerprint/:id/verify` - Verify analysis
- `DELETE /api/fingerprint/:id` - Delete analysis
- `GET /api/fingerprint/statistics` - Get statistics

## Machine Learning Model

The application uses a custom fingerprint analysis service that:

1. **Preprocessing**: Converts images to grayscale, enhances contrast, and standardizes size
2. **Feature Extraction**: Extracts biometric features including:
   - Ridge density and count
   - Pattern recognition (loop, whorl, arch)
   - Minutiae points detection
   - Quality assessment
   - Texture analysis
3. **Classification**: Uses heuristic-based algorithms to predict blood groups
4. **Confidence Scoring**: Provides confidence levels based on analysis quality

## File Upload Requirements

- **Supported Formats**: JPEG, JPG, PNG, BMP, TIFF
- **Maximum Size**: 5MB
- **Recommended Quality**: Clear, high-resolution fingerprint images
- **Best Results**: Centered fingerprints with good contrast

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- File upload validation
- Rate limiting
- CORS protection
- Input sanitization

## Development

### Adding New Features
1. Backend: Add routes in `/backend/routes/`
2. Frontend: Add components in `/frontend/src/components/`
3. Database: Update models in `/backend/models/`

### Testing
```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```

### Building for Production
```bash
# Build frontend
cd frontend && npm run build

# Start production server
cd backend && npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This application is for educational and research purposes only. Blood group predictions should not be used for medical purposes without proper clinical verification. Always consult healthcare professionals for medical decisions.

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env` file

2. **File Upload Issues**
   - Check file size and format
   - Ensure `uploads/` directory exists in backend

3. **CORS Errors**
   - Backend CORS is configured for localhost:3000
   - Update if using different ports

4. **Authentication Issues**
   - Check JWT_SECRET in `.env`
   - Clear browser localStorage if needed

### Support

For issues and questions:
- Check the troubleshooting section
- Review the code comments
- Open an issue on GitHub

## Future Enhancements

- Real-time fingerprint scanning
- Advanced ML model training
- Mobile app development
- Cloud deployment options
- Multi-language support
- Export functionality for results
