## LaunchPath

LaunchPath is a full-stack application with a Next.js frontend and an Express/MongoDB backend.

### 1. Prerequisites

- Install **Node.js (LTS)** from the official website.
- Install **MongoDB** locally or create a free cluster with MongoDB Atlas (see: `https://www.mongodb.com/atlas/database`).

### 2. Backend Setup

1. Open a terminal and navigate into the backend folder:
   - `cd LaunchPath/backend`
2. Install dependencies:
   - `npm install`
3. Create your environment file:
   - Copy `.env.example` to `.env`
   - Update `MONGO_URI`, `JWT_SECRET`, and `PORT` as needed (default port is 5000).
4. Start the backend in development mode:
   - `npm run dev`

The backend will start on **http://localhost:5000** by default.

### 3. Frontend Setup

1. Open another terminal and navigate into the frontend folder:
   - `cd LaunchPath/frontend`
2. Install dependencies:
   - `npm install`
3. (Optional) Create a local environment file:
   - Copy `.env.local.example` to `.env.local`
   - Adjust `NEXT_PUBLIC_API_URL` if your backend runs on a different host/port.
4. Start the frontend in development mode:
   - `npm run dev`

The frontend will start on **http://localhost:3000** by default.

### 4. Production Builds

- **Backend (Node/Express)**:
  - Ensure your `.env` is configured for production.
  - Use `npm start` in the `backend` directory after running `npm install`.

- **Frontend (Next.js)**:
  - From the `frontend` directory:
    - Build: `npm run build`
    - Start (after build): `npm start`

### 5. Environment Variables

- Backend `.env` (based on `.env.example`):
  - `PORT=5000`
  - `MONGO_URI=<your_mongo_connection_string>`
  - `JWT_SECRET=<your_secure_jwt_secret>`

- Frontend `.env.local` (based on `.env.local.example`):
  - `NEXT_PUBLIC_API_URL=http://localhost:5000`

Never commit real secrets. Only commit the sample `.env` files.


