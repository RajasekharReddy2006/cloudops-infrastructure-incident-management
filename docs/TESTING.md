# CloudOps testing checklist

## Automated backend smoke tests

```bash
cd server
npm install
npm test
```

Current tests cover `GET /api/health` and a JSON 404 response. They do not require MongoDB.

## Manual end-to-end checks

Run MongoDB, backend and frontend using the README instructions.

| # | Scenario | Expected result | Actual result |
|---|---|---|---|
| 1 | Register first account | Account created with admin role in a fresh database | Fill after testing |
| 2 | Register second account | Account created with developer role | Fill after testing |
| 3 | Login with wrong password | HTTP 401 and clear error | Fill after testing |
| 4 | Create service with valid name | Service appears in list and dashboard | Fill after testing |
| 5 | Create service with blank name | Validation error; no record created | Fill after testing |
| 6 | Set CPU to 95 in Monitoring | Service is marked degraded and critical alert is created | Fill after testing |
| 7 | Set service status to Down | Critical service-down alert is created | Fill after testing |
| 8 | Acknowledge an alert | Alert changes to acknowledged | Fill after testing |
| 9 | Create and assign incident | Incident and assignee appear in incident list | Fill after testing |
| 10 | Move incident to Investigating then Resolved | Status updates and activity is recorded | Fill after testing |
| 11 | Record deployment | Deployment appears with service, version and actor | Fill after testing |
| 12 | Delete service as developer | API returns 403 | Fill after testing |
| 13 | Delete service as admin | Service is deleted | Fill after testing |
| 14 | Search logs | Matching activity entries are displayed | Fill after testing |

## API checks

Use the browser, Postman or curl. First register/login and copy the returned JWT. Then send it in the `Authorization: Bearer <token>` header for protected routes.

Example health request:

```bash
curl http://localhost:5000/api/health
```

Example authenticated service list (replace token):

```bash
curl http://localhost:5000/api/services \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Record actual status codes and results. Do not mark a test as passed until you have observed the expected result.
