# Server

**Stack:** Node.js, Express 5, MongoDB (Mongoose), bcryptjs, jsonwebtoken

## Database
Expects a MongoDB database (local or Atlas). Set `MONGODB_URI` in `.env`.
Collections used: `products`, `users`, `orders`.

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGODB_URI` and `JWT_SECRET`
3. `npm run seed`   (loads the 8 products)
4. `npm start`      (http://localhost:3000)

## Routes
| Method | Route | Auth | Success | Errors |
|---|---|---|---|---|
| GET | /api/products | no | 200 | |
| GET | /api/products/:id | no | 200 | 400, 404 |
| POST | /api/auth/register | no | 201 | 400, 409 |
| POST | /api/auth/login | no | 200 | 400, 401 |
| POST | /api/orders | yes (Bearer token) | 201 | 400, 401 |