# CloudOps – Cloud Infrastructure & Incident Management Platform

CloudOps is a MERN-stack assessment project that gives an IT team one place to register services, inspect demo infrastructure metrics, record incidents, assign incident owners, track deployments, review activity logs and acknowledge alerts.

> **Important scope note:** CPU, memory, uptime and service-health values are simulated for demonstration. This version does not connect to AWS, Azure, GCP, Prometheus or real servers. The project demonstrates the application workflow and provides a foundation for a future monitoring-agent/provider integration.

## Features

### Authentication and roles
- Register and log in with JWT authentication.
- Passwords are hashed with bcrypt.
- The first account in an empty database receives the `admin` role; later accounts receive `developer`.
- Admin-only service deletion; authenticated users can work with the other demo workflows.

### Service management and monitoring
- Create and list services with environment and optional health endpoint.
- View CPU, memory, uptime and service status.
- Refresh simulated metrics automatically with bounded random changes.
- Manually adjust demo CPU, memory, uptime and status to reproduce a monitoring scenario.
- Generate alerts when a service is down or CPU/memory reaches the critical threshold (90%).

### Incident management
- Create incidents with title, description, severity and related service.
- Assign an incident to a team member.
- Move incidents through `Open`, `Investigating` and `Resolved` states.
- Record incident changes in the activity log.

### Deployments, alerts and logs
- Record release version, environment, result and release notes.
- View generated alerts and acknowledge them.
- Search the activity log for service, incident, deployment and monitoring events.
- View dashboard counts and recent activity.

## Technology stack

- **Frontend:** React 18, Vite, React Router, Axios, Recharts, Lucide React, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB and Mongoose
- **Security:** JWT, bcryptjs, Helmet, CORS, express-rate-limit
- **Testing:** Node.js test runner and Supertest
- **Local database option:** Docker Compose

## Architecture

```text
Browser
  React + Vite
  Pages: Dashboard, Services, Incidents, Deployments, Monitoring
        |
        | Axios JSON requests + Bearer JWT
        v
Node.js + Express REST API
  routes       map URLs to controllers
  middleware   authenticate users, authorize admin actions, handle errors
  controllers  validate input and implement business workflows
  models       define MongoDB collections with Mongoose
        |
        v
MongoDB
  users | services | incidents | deployments | alerts | activitylogs
```

## Project structure

```text
cloudops/
├── client/
│   ├── src/
│   │   ├── components/       # Layout, modal, page header, status badge
│   │   ├── lib/              # Axios API client
│   │   ├── pages/            # Login, dashboard, services, incidents, deployments, monitoring
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── controllers/      # Authentication and application logic
│   │   ├── middleware/       # JWT protection and error handling
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # REST API routes
│   │   ├── utils/            # Activity logging helper
│   │   ├── app.js
│   │   └── index.js
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── CODE0_WORKLOG_TEMPLATE.md
│   └── TESTING.md
├── docker-compose.yml
└── README.md
```

## Requirements

- Node.js 20 LTS or newer
- npm
- MongoDB 7 locally or a MongoDB Atlas database
- VS Code

## Run locally on Windows or macOS/Linux

### 1. Extract and open the project

Extract the ZIP, open the `cloudops` folder in VS Code, then open two integrated terminals.

### 2. Start MongoDB

**Option A – Docker Desktop:** from the project root:

```bash
docker compose up -d mongodb
```

**Option B – MongoDB Atlas:** create a database and copy its connection string. Add your current IP address to the Atlas Network Access allowlist and create a database user. Do not publish the connection string.

### 3. Configure and start the backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and set a unique secret:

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

Check `http://localhost:5000/api/health`. You should receive JSON with `status: "ok"`.

### 4. Configure and start the frontend

Open a second terminal:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React/Vite:

```bash
npm run dev
```

Open `http://localhost:5173`.

### 5. Create accounts and explore

1. Select **Create account** and register the first account. In a fresh demo database, this account becomes Admin.
2. Register a second account in a private/incognito browser or after signing out. It receives the Developer role.
3. As Admin, create services such as `Payments API`, `Customer Web`, `Orders API` and `Primary Database`.
4. Open **Monitoring & logs** and use the manual simulation controls. Set CPU or memory to 90 or above to generate a critical alert, or set status to Down.
5. Open **Incidents**, report a payment outage, select Critical severity, link the Payments API and assign a team member. Change status to Investigating and then Resolved.
6. Open **Deployments** and record a release such as `v1.2.0` in Staging or Production.
7. Return to the dashboard and monitoring page to see updated counts, alerts and activity history.

## REST API reference

All endpoints except health, registration and login require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| POST | `/api/auth/register` | Register an account |
| POST | `/api/auth/login` | Authenticate and receive JWT |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/users` | List team members for incident assignment |
| GET | `/api/dashboard` | Dashboard statistics and recent activity |
| GET / POST | `/api/services` | List or create services |
| PATCH / DELETE | `/api/services/:id` | Update or delete service (delete is admin-only) |
| PATCH | `/api/services/:id/metrics` | Manually update simulated metrics/status |
| POST | `/api/metrics/refresh` | Refresh all simulated metrics |
| GET / POST | `/api/incidents` | List or create incidents |
| PATCH | `/api/incidents/:id` | Update incident details/status/assignee |
| GET / POST | `/api/deployments` | List or record deployments |
| GET | `/api/alerts` | List generated alerts |
| PATCH | `/api/alerts/:id/acknowledge` | Acknowledge an alert |
| GET | `/api/logs` | List/search activity logs |

## Testing

Backend tests:

```bash
cd server
npm install
npm test
```

The current automated tests check the API health endpoint and JSON 404 handling without requiring a MongoDB connection. Follow `docs/TESTING.md` for the full manual workflow checklist. Do not claim all workflows are tested until you have run them locally.

Frontend production build:

```bash
cd client
npm install
npm run build
```

## Deployment outline

1. Create a MongoDB Atlas database and configure a restricted database user.
2. Deploy the backend `server` directory to a Node-compatible host (for example Render or Railway). Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` and `NODE_ENV=production` as host environment variables. Use `npm install` as the build/install command and `npm start` as the start command.
3. Deploy the frontend `client` directory to a static frontend host (for example Vercel or Netlify). Set `VITE_API_URL` to the deployed backend URL plus `/api` and run `npm run build`; publish the `dist` directory.
4. Set backend `CLIENT_URL` to the exact deployed frontend origin.
5. Verify `/api/health`, login, service creation, incident updates and alert acknowledgement on the deployed site.
6. Never commit `.env` files, credentials or real user data.

Deployment provider settings can change. Follow the provider's current documentation and verify the deployed URL before adding it to your submission email.

## Code0 AI development experience

The assessment asks for genuine Code0 usage. Use the VS Code Code0 extension during development and complete `docs/CODE0_WORKLOG_TEMPLATE.md` with your real prompts, suggestions, verification steps and outcomes. Do not invent AI-tool activity or claim that Code0 generated code you did not actually use or verify.

Suggested activities: architecture explanation, React component assistance, REST API review, debugging a reproduced issue, and test/refactor suggestions.

## Known limitations

- Monitoring values are simulated; no real cloud provider or server telemetry is connected.
- The first-user-admin registration rule is convenient for a local assessment demo, not production account provisioning. Production should use a secure administrator invitation/bootstrap process.
- The JWT is stored in browser localStorage for this assessment implementation. A production deployment should consider secure httpOnly cookies, CSRF protection and refresh-token rotation.
- The dashboard's historical resource trend is illustrative; current service metrics are persisted, but a time-series history collection is not yet implemented.
- The activity log is application-level history, not a complete tamper-proof audit system.
- Automated tests currently cover basic API health and unknown-route behaviour; execute the manual checklist and add integration/browser tests before describing coverage as comprehensive.
- Email notifications, pagination, real monitoring agents, cloud-provider integration and automated deployment execution are future enhancements.

## Screenshots and demo

After running the application, add your own screenshots under `docs/screenshots/` and insert them here. Suggested screenshots: login, dashboard, services, incident workflow, monitoring alerts and deployment history. Add a short demo recording URL after creating and verifying it.

## Author

Add your correct name and contact details before publishing the repository.
