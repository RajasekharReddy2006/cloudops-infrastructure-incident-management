# CloudOps – Cloud Infrastructure & Incident Management Platform

CloudOps is a MERN-stack application designed to help IT teams manage infrastructure services, monitor simulated resource metrics, track incidents, record deployments, review activity logs, and acknowledge alerts through a centralized dashboard.

> **Project scope:** CPU, memory, uptime, and service-health metrics are simulated for demonstration purposes. This version does not connect to AWS, Azure, GCP, Prometheus, or real infrastructure servers.

## Features

### 1. Authentication & Role Management
- User registration and login using JWT authentication.
- Password hashing with bcrypt.
- Role-based access control.
- First registered account receives the Admin role in an empty database.
- Subsequent accounts receive the Developer role.
- Admin-only service deletion.

### 2. Service Management & Monitoring
- Register and manage infrastructure services.
- Configure environments: Production, Staging, and Development.
- Optional health-check endpoints.
- Monitor CPU usage, memory usage, uptime, and service status.
- Automatically refresh simulated metrics.
- Manually adjust metrics to reproduce monitoring scenarios.
- Generate alerts when services go down or CPU/memory reaches 90%.

### 3. Incident Management
- Create and manage incidents.
- Set incident severity and descriptions.
- Link incidents to services.
- Assign incidents to team members.
- Track incident lifecycle:
  - Open
  - Investigating
  - Resolved
- Record incident activities in the activity log.

### 4. Deployment Management
- Record deployment versions.
- Select deployment environments.
- Track deployment results: Successful, Failed, or In Progress.
- Add release notes.
- Review deployment history.

### 5. Alerts, Logs & Dashboard
- View generated infrastructure alerts.
- Acknowledge alerts.
- Search application activity logs.
- View dashboard statistics and recent activities.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router |
| UI & Charts | CSS, Recharts, Lucide React |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Security | Helmet, CORS, express-rate-limit |
| Testing | Node.js Test Runner, Supertest |
| Local Database | Docker Compose |

## Architecture

```text
                 USER / BROWSER
                       |
                       v
              React + Vite Frontend
                       |
                 Axios + JWT
                       |
                       v
              Express REST API
                       |
          +------------+------------+
          |            |            |
          v            v            v
       Routes     Middleware   Controllers
          |            |            |
          +------------+------------+
                       |
                       v
                 Mongoose ODM
                       |
                       v
                    MongoDB
                       |
          +------------+------------+
          |            |            |
        Users       Services     Incidents
      Deployments    Alerts     Activity Logs
```

## Project Structure

```text
cloudops/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── index.js
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
│
├── docs/
│   ├── CODE0_WORKLOG_TEMPLATE.md
│   └── TESTING.md
│
├── docker-compose.yml
└── README.md
```

## Requirements

- Node.js 20 LTS or newer
- npm
- MongoDB 7 locally or MongoDB Atlas
- Visual Studio Code
- Git

## Installation & Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/RajasekharReddy2006/cloudops-infrastructure-incident-management.git
cd cloudops-infrastructure-incident-management
```

### Step 2: Start MongoDB

You can use either MongoDB Atlas or a local MongoDB instance.

**Option A – MongoDB Atlas**

1. Create a MongoDB Atlas cluster.
2. Create a database user.
3. Add your current IP address to Network Access.
4. Copy your MongoDB connection string.
5. Keep the connection string private.

**Option B – Docker Compose**

From the project root:

```bash
docker compose up -d mongodb
```

### Step 3: Configure the Backend

```bash
cd server
npm install
```

Create a `.env` file using `.env.example`.

Configure:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cloudops
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_characters
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

Check the API:

http://localhost:5000/api/health

Expected response:

```json
{
  "status": "ok",
  "application": "CloudOps API"
}
```

### Step 4: Configure the Frontend

Open a second terminal:

```bash
cd client
npm install
```

Create `.env` using `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open:

http://localhost:5173

### Step 5: Explore the Application

1. Register your first account. It receives the Admin role in a fresh database.
2. Register another account to test the Developer role.
3. Create infrastructure services.
4. Open Monitoring & Logs and simulate CPU or memory usage above 90%.
5. Create an incident and assign it to a team member.
6. Change incident status from Open to Investigating and then Resolved.
7. Record a deployment.
8. Review alerts, dashboard statistics, and activity logs.

## REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Register an account |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/users` | List team members |
| GET | `/api/dashboard` | Dashboard statistics |
| GET / POST | `/api/services` | List or create services |
| PATCH / DELETE | `/api/services/:id` | Update or delete service |
| PATCH | `/api/services/:id/metrics` | Update simulated metrics |
| POST | `/api/metrics/refresh` | Refresh simulated metrics |
| GET / POST | `/api/incidents` | List or create incidents |
| PATCH | `/api/incidents/:id` | Update incident |
| GET / POST | `/api/deployments` | List or record deployments |
| GET | `/api/alerts` | List alerts |
| PATCH | `/api/alerts/:id/acknowledge` | Acknowledge alert |
| GET | `/api/logs` | Search activity logs |

All endpoints except health, registration, and login require JWT authentication using the Authorization Bearer token.

## Testing

### Backend Tests

```bash
cd server
npm install
npm test
```

Current automated tests cover the API health endpoint and JSON 404 handling without requiring MongoDB.

### Frontend Production Build

```bash
cd client
npm install
npm run build
```

For the complete manual testing checklist, see [docs/TESTING.md](docs/TESTING.md).

> Do not claim comprehensive testing until the relevant tests and workflows have actually been executed.

## Deployment

The application can be deployed using:

- **Database:** MongoDB Atlas
- **Backend:** Render or Railway
- **Frontend:** Vercel or Netlify

General deployment steps:

1. Configure MongoDB Atlas with a restricted database user.
2. Deploy the backend and configure `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV`.
3. Deploy the frontend and configure `VITE_API_URL` with the deployed backend API URL.
4. Configure the backend's allowed frontend origin.
5. Verify API health, authentication, service creation, incident updates, and alert acknowledgement.

Never publish `.env` files, credentials, or real user data.

## Code0 AI Development Experience

This assessment project includes a Code0 development worklog template.

The development process should document genuine AI-assisted activities, including:

- Architecture explanation.
- React component assistance.
- REST API review.
- Debugging reproduced issues.
- Test and refactoring suggestions.

See [docs/CODE0_WORKLOG_TEMPLATE.md](docs/CODE0_WORKLOG_TEMPLATE.md).

Only record activities actually performed and code suggestions that were reviewed and verified.

## Known Limitations

- Infrastructure metrics are simulated rather than collected from real servers.
- No AWS, Azure, GCP, or Prometheus integration is implemented.
- Deployment records do not execute real deployments.
- The first-user-admin rule is intended for a demonstration environment.
- JWT tokens are stored in browser localStorage in this implementation.
- Historical resource trends are illustrative, not backed by a time-series database.
- Activity logs are application-level records, not a tamper-proof audit system.
- Automated test coverage is currently limited.
- Email notifications, real monitoring agents, cloud integrations, and automated deployment execution are future enhancements.

## Screenshots & Demo

![Uploading Screenshot 2026-12-31 162208.png…]()
![Uploading Screenshot 2026-12-31 162233.png…]()
![Uploading Screenshot 2026-12-31 162246.png…]()
![Uploading Screenshot 2026-12-31 162303.png…]()
![Uploading Screenshot 2026-12-31 162324.png…]()
![Uploading Screenshot 2026-12-31 162349.png…]()
![Uploading Screenshot 2026-12-31 162417.png…]()


## Author

**Naru Rajasekhar Reddy**

B.Tech CSE (Data Science) – 2027 Batch  
Sri Venkateswara College of Engineering & Technology (SVCET), Chittoor

- GitHub: https://github.com/RajasekharReddy2006
- LinkedIn: https://linkedin.com/in/naru-rajasekhar-reddy-061006327

---

⭐ If you find this project useful, consider giving the repository a star.
