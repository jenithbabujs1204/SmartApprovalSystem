# Delegation-Based Approval Management System (Smart Approval System)

**Assignment ID:** FSD-39  
**Course / Programme:** Full Stack Development — Placement Training Programme  

---

## 1. Project Overview
The **Delegation-Based Approval Management System** is a full-stack web application that allows users (`REQUESTER`) to submit approval requests while enabling managers (`MANAGER`) to approve/reject requests directly or delegate approval authority to designated users (`DELEGATE`).

### Critical Business Rule Enforced
* **Active Delegation Enforcement:** A `DELEGATE` can approve or reject requests **only while the delegation is active** (`isActive: true`) and within the configured delegation time window (`endDate`). Any approval attempt outside an active delegation window is rejected by the backend (`403 Forbidden`).

---

## 2. Tech Stack Used
* **Frontend:** React (Vite), Axios, JavaScript (ES6+), HTML5/CSS3
* **Backend:** Node.js, Express.js
* **Database:** MongoDB with Mongoose ODM
* **Authentication & Security:** JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`), Role-Based Access Control (RBAC), CORS, Environment Variables (`dotenv`)

---

## 3. User Roles & Permissions

| Role | Permissions & Capabilities |
| :--- | :--- |
| **`REQUESTER`** | • Register and log in to the system<br>• Submit new approval requests with title and details<br>• View the live status (`PENDING`, `APPROVED`, `REJECTED`) of their own requests |
| **`MANAGER`** | • Register and log in to the system<br>• View all approval requests<br>• Approve or reject pending requests directly<br>• Assign, activate/deactivate, and set time bounds on delegation authority for a `DELEGATE` |
| **`DELEGATE`** | • Register and log in to the system<br>• View pending approval requests<br>• Approve or reject requests **only when an active, unexpired delegation exists** from a manager |

---

## 4. API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`REQUESTER`, `MANAGER`, or `DELEGATE`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and return a signed JWT token & user profile |

### Users (`/api/users`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/delegates` | `MANAGER` | Fetch all registered users with the `DELEGATE` role |

### Delegations (`/api/delegations`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/delegations` | `MANAGER` | Create or update delegation status (`isActive`) and expiry (`endDate`) for a delegate |

### Approval Requests (`/api/requests`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/requests` | `REQUESTER` | Submit a new approval request (`status` defaults to `PENDING`) |
| `GET` | `/api/requests/my` | `REQUESTER` | Retrieve all requests submitted by the logged-in requester |
| `GET` | `/api/requests` | `MANAGER`, `DELEGATE` | Retrieve all approval requests |
| `PATCH` | `/api/requests/:id/status` | `MANAGER`, `DELEGATE` | Approve or reject a request (enforces active delegation check for `DELEGATE`) |

---

## 5. Database Schema / Collections (MongoDB)

### 1. `users`
* `name` (`String`, required) — Full name of the user
* `email` (`String`, required, unique) — User email address
* `password` (`String`, required) — Bcrypt-hashed password
* `role` (`String`, enum: `['REQUESTER', 'MANAGER', 'DELEGATE']`, required) — Assigned system role
* `createdAt` / `updatedAt` (`Date`) — Auto-generated timestamps

### 2. `requests`
* `title` (`String`, required) — Short title of the approval request
* `description` (`String`, required) — Detailed explanation of the request
* `requester` (`ObjectId`, ref: `'User'`, required) — Reference to the user who created the request
* `status` (`String`, enum: `['PENDING', 'APPROVED', 'REJECTED']`, default: `'PENDING'`) — Current approval status
* `reviewedBy` (`ObjectId`, ref: `'User'`, default: `null`) — Reference to the manager or delegate who acted on the request
* `createdAt` / `updatedAt` (`Date`) — Auto-generated timestamps

### 3. `delegations`
* `manager` (`ObjectId`, ref: `'User'`, required) — Reference to the manager granting authority
* `delegate` (`ObjectId`, ref: `'User'`, required) — Reference to the user receiving authority
* `isActive` (`Boolean`, default: `true`) — Flag indicating whether delegation is currently active
* `startDate` (`Date`, default: `null`) — Timestamp when delegation started
* `endDate` (`Date`, default: `null`) — Optional expiration timestamp for time-bound delegation
* `createdAt` / `updatedAt` (`Date`) — Auto-generated timestamps

---

## 6. Folder Structure

```text
SmartApprovalSystem/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Request.js
│   │   └── Delegation.js
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js
│   │   ├── components/
│   │   │   ├── AuthPage.jsx
│   │   │   ├── RequesterView.jsx
│   │   │   ├── ManagerView.jsx
│   │   │   └── DelegateView.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## 7. Steps to Run the Project Locally

### Prerequisites
* Node.js (v18 or higher)
* MongoDB (Local instance or MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone <your-github-repo-url>
cd SmartApprovalSystem
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/` with the following variables:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/smart_approval_system
JWT_SECRET=your_jwt_secret_key
```
Start the backend server:
```bash
node --watch server.js
```
The backend will start at `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal window and run:
```bash
cd frontend
npm install
```
Create a `.env` file inside `frontend/`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend development server:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 8. Live Deployment Links
* **Live Frontend URL:** `<Insert your Vercel / Netlify deployed link here>`
* **Live Backend URL:** `<Insert your Render / Railway deployed link here>`
* **GitHub Repository:** `<Insert your GitHub repository link here>`
