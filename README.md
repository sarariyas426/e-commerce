# Brew Haven e-commerce

## Run locally

1. Start MongoDB locally, or set a hosted MongoDB connection string.
2. In `backend`, copy `.env.example` to `.env` and set a private `JWT_SECRET`,
   `ADMIN_EMAIL`, and strong `ADMIN_PASSWORD`.
3. Install and start the backend:

   ```sh
   cd backend
   npm install
   npm run seed-menu
   npm run create-admin
   npm run dev
   ```

4. In another terminal, install and start the frontend:

   ```sh
   cd frontend
   npm install
   npm run dev
   ```

The frontend's Vite development proxy sends `/api` and `/uploads` requests to
`http://localhost:5000`. For deployment, configure `VITE_API_URL` to the
backend API root (including `/api`) and deploy the frontend and backend
separately.

The idempotent `seed-menu` command imports the existing sample menu as active
MongoDB products without deleting existing products. The admin login uses the
credentials configured in the backend environment. Create or edit products
from **Admin → Products**; active products appear in the public menu. Customer
accounts, orders, table reservations, and party bookings are
stored in MongoDB and managed from their corresponding admin screens. Cash
and café-card payments remain pending until staff confirms receipt; PayHere
orders are updated by its verified server notification. Dashboard revenue
counts only orders marked paid.

Online checkout redirects to the PayHere sandbox; customers enter payment
details only on PayHere's hosted checkout. Payment status is updated only after
the backend verifies PayHere's signed server notification. Configure
`PAYHERE_NOTIFY_URL` and `FRONTEND_URL` in the backend environment, then enter
your sandbox merchant ID and secret under **Admin → Payment Settings**. The
merchant secret is encrypted in MongoDB using a key derived from `JWT_SECRET`,
which must be at least 32 characters; keep it stable so saved credentials
remain decryptable. The secret is never returned to the frontend. PayHere must
be able to reach `PAYHERE_NOTIFY_URL`; local testing therefore needs a publicly
reachable development URL or tunnel. This checkout is sandbox-only and must be
reviewed and configured separately before accepting live payments.
