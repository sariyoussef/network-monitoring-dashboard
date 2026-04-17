# Network Monitoring Dashboard

![NodeJS](https://img.shields.io/badge/Node.js-43853D?style=flat-square&logo=node.js&logoColor=white)
![Next JS](https://img.shields.io/badge/Next-black?style=flat-square&logo=next.js&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=flat-square&logo=Prisma&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=flat-square&logo=docker&logoColor=white)

A high-performance, academic-grade Network Monitoring Dashboard designed to provide critical insights into network component availability. Built with a modern Node.js and React stack, it facilitates core OSI Layer 3, 4, and 7 health checks including ICMP reachability, TCP port availability, DNS resolution, and HTTP status evaluation.

## Architecture Overview

```text
+-------------------+       +-----------------------+       +-------------------+
|   User Browser    | <---> | Next.js API Routes    | <---> |  Target Servers   |
|  (App Router UI)  |       | (Node.js backend)     |       | (HTTP/TCP/ICMP)   |
+-------------------+       +-----------------------+       +-------------------+
                                       |
                                       v
                            +-----------------------+
                            |     Prisma ORM        |
                            |    (SQLite dev.db)    |
                            +-----------------------+
```

## Tech Stack
* **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, Lucide Icons.
* **Backend**: Node.js, Next.js Serverless Route Handlers.
* **Database**: SQLite integrated via Prisma ORM for simplified setup.
* **Containerization**: Devcontainer configuration for immediate environment reproduction.
* **Validation & Testing**: Zod for strict input sanitization, Vitest for unit logic, Playwright for E2E validation.

## Installation & Execution

### Option A: Standard Local Installation (Node >= 20 required)
1. Clone the repository and navigate to the project root.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate the Prisma Client and push the schema to SQLite:
   ```bash
   npx prisma generate
   npx prisma db push
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Access the dashboard at `http://localhost:3000`.

### Option B: Devcontainer Method (Recommended for perfect reproduction)
1. Open the project folder in Visual Studio Code.
2. Ensure you have the `Dev Containers` extension installed and Docker Desktop running.
3. Click the **Reopen in Container** prompt (or run `Dev Containers: Reopen in Container` from the command palette).
4. Wait for the container to initialize (it automatically installs dependencies and runs database migrations).
5. Start the server using `npm run dev` and open the forwarded port 3000.

## Environment Variables
Although configured to work out-of-the-box using local SQLite, you can customize the configuration.
Create a `.env` file referencing the sample:
```env
# .env.example
DATABASE_URL="file:./dev.db"
```

## Database Schema
The database uses **SQLite** through **Prisma ORM**, consisting of two primary models:
* `Target`: Stores the host (domain/IP) and an optional friendly name.
* `CheckResult`: Relates to a Target, containing the payload of a specific network test (type, latency, status).

## API Documentation

| Method | Endpoint | Description | Payload Example |
|---|---|---|---|
| `GET` | `/api/targets` | Retrieve all targets and their latest check results. | - |
| `POST` | `/api/targets` | Create a new target for monitoring. | `{ "host": "1.1.1.1", "name": "Cloudflare DNS" }` |
| `GET` | `/api/targets/[id]`| Retrieve target details and history up to 50 checks. | - |
| `DELETE` | `/api/targets/[id]`| Remove a target and cascade delete history. | - |
| `POST` | `/api/checks` | Execute a manual on-demand network check and log the result. | `{ "targetId": "uuid", "checkType": "PING" }` |

## Security Considerations
* **Server-Side Request Forgery (SSRF) Prevention**: Target hosts strictly forbid paths. Only TLDs, hostnames, IPv4, and IPv6 are permissible.
* **Command Injection**: For OS-level ICMP ping interactions, variables are isolated via `ping.promise.probe` without raw shell expansion. Characters like `;` or `|` are rejected immediately by Zod schemas.
* **Graceful Degradation**: To prevent execution halts during unprivileged Docker running, Ping tests fallback to TCP handshakes gracefully.

## Troubleshooting
* **Permissions for Ping**: Raw ICMP pings often require root privileges. On standard containers, this might fail. The application gracefully handles this by executing a simulated TCP ping on port 80/443.
* **Database Locking / Errors**: If the UI complains about foreign constraints or missing schemas, force a sync using `npx prisma db push --accept-data-loss`.
* **OneDrive / Windows Sync Issues**: Running Docker/Devcontainers inside a heavily synced OneDrive folder can corrupt the SQLite memory locks. Move the project to a non-synced folder if you encounter EBUSY errors.

## Future Improvements
* Introduction of persistent Redis-based queuing for scheduling routine background checks.
* Expansion of Traceroute visibility.
* Integration of WebSockets (or Polling via React Query) for real-time latency graphing.

---
### Academic Demo Script (2 Minutes)
1. **Introduction**: Briefly explain that the dashboard orchestrates layer 3/4/7 checks securely. Emphasize the containerization aspect ensuring zero 'it works on my machine' anomalies.
2. **Dashboard Overview**: Launch the app and show standard UI.
3. **Execution**: Add `1.1.1.1` and `example.com`. Explain input sanitization blocks malicious inputs like `a; rm -rf /`. Click "Run Checks".
4. **Data Review**: Navigate to the details page, review latency and status logs stored in SQLite. Show the `/debug` route to inspect server topography.
