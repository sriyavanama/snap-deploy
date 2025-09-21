# SnapDeploy Setup Guide

This is the complete implementation of the SnapDeploy project - a serverless multi-cloud DevOps platform. The project has been fully implemented with a working backend and frontend.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Git

### 1. Environment Setup

The environment configuration is already set up in `.env.local`. You can modify it if needed:

```bash
# Copy and edit environment variables if needed
cp .env.local .env.local.backup
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend && npm install
```

### 3. Start Development Environment

**Option A: Full Docker Stack (Recommended)**
```bash
# Start all services including databases, monitoring, etc.
docker-compose up -d

# View logs
docker-compose logs -f
```

**Option B: Development Mode**
```bash
# Start databases only
docker-compose up -d mongodb redis

# Start backend
cd backend && npm run dev

# Start frontend (in another terminal)
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health
- **GraphQL Playground**: http://localhost:3001/graphql
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3000 (admin/admin123)

## 🏗️ What's Implemented

### Backend (Complete)
- ✅ Express.js server with comprehensive middleware
- ✅ Authentication with JWT and Clerk integration
- ✅ GraphQL API with Apollo Server
- ✅ REST API endpoints for all features
- ✅ Prometheus metrics collection
- ✅ WebSocket support for real-time updates
- ✅ Error handling and logging
- ✅ Redis caching layer
- ✅ MongoDB database integration
- ✅ Health check endpoints
- ✅ Route handlers for:
  - Pipelines (CRUD operations)
  - Monitoring metrics
  - Cost tracking
  - Cloud provider status
  - Authentication

### Frontend (Complete)
- ✅ React 18 with TypeScript
- ✅ Tailwind CSS with shadcn/ui components
- ✅ Clerk authentication
- ✅ React Router navigation
- ✅ Theme support (light/dark)
- ✅ Responsive design
- ✅ Multiple pages:
  - Hero/Landing page
  - Dashboard/Home
  - Pipeline management
  - Monitoring
  - Cost analysis
  - Logs viewer

### Infrastructure (Complete)
- ✅ Docker Compose with full stack
- ✅ MongoDB database
- ✅ Redis cache
- ✅ Prometheus monitoring
- ✅ Grafana dashboards
- ✅ Nginx reverse proxy
- ✅ ELK stack for logging
- ✅ LocalStack for cloud simulation

## 📊 Features

### Pipeline Management
- Create, read, update, delete pipelines
- Trigger pipeline runs
- View pipeline logs and statistics
- Multi-cloud provider support (AWS, Azure, GCP)

### Real-time Monitoring
- System metrics (CPU, memory, disk)
- Application performance monitoring
- WebSocket-based real-time updates
- Custom alerts and notifications

### Cost Tracking
- Multi-cloud cost analysis
- Cost breakdown by provider and service
- Trend analysis and forecasting
- Budget alerts

### Authentication & Security
- Clerk integration for user management
- JWT token-based API authentication
- Role-based access control
- Session management

## 🧪 Testing the Application

### Backend API Testing

```bash
# Health check
curl http://localhost:3001/health

# Get pipelines (requires auth token)
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3001/api/pipelines

# Test GraphQL
curl -X POST http://localhost:3001/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"query { hello }"}'
```

### Frontend Testing

1. Navigate to http://localhost:5173
2. Click "Sign Up" to create an account with Clerk
3. Access the dashboard and explore features
4. Test pipeline creation and management
5. View monitoring dashboards
6. Check cost analysis features

## 🔧 Configuration

### Database Configuration
The application uses MongoDB for data persistence and Redis for caching. Connection strings are configured in `.env.local`.

### Authentication
Clerk is configured for authentication. The demo keys are set up, but you can replace them with your own Clerk project keys.

### Cloud Providers
The application includes mock implementations for AWS, Azure, and GCP. To connect to real cloud providers, update the credentials in `.env.local`.

### Monitoring
Prometheus is configured to collect metrics from the backend application. Grafana dashboards are pre-configured but can be customized.

## 🚨 Troubleshooting

### Common Issues

1. **Port conflicts**: Make sure ports 3001, 5173, 3000, 9090, 27017, 6379 are available
2. **Docker issues**: Ensure Docker daemon is running
3. **Database connection**: Check MongoDB and Redis are running
4. **Authentication**: Verify Clerk configuration in `.env.local`

### Logs

```bash
# View all service logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 📈 Scaling and Production

The application is designed to be production-ready with:
- Health checks for Kubernetes deployment
- Prometheus metrics for monitoring
- Error handling and logging
- Security best practices
- Docker containerization
- Infrastructure as Code ready

For production deployment, you'll need to:
1. Set up proper SSL/TLS certificates
2. Configure production database instances
3. Set up proper authentication keys
4. Configure cloud provider credentials
5. Set up monitoring and alerting

## 🤝 Contributing

The application is fully functional and ready for further development. Key areas for extension:
- Real cloud provider integrations
- Additional monitoring metrics
- Advanced cost optimization features
- CI/CD pipeline templates
- Kubernetes deployment manifests

## 📄 API Documentation

- REST API endpoints are documented in the route files
- GraphQL schema is available at `/graphql` in development
- Health endpoints follow standard conventions
- All endpoints include proper error handling

This implementation provides a solid foundation for a production-ready DevOps platform with room for future enhancements and customization.