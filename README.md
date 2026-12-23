# Luna Collection: Backend

This is the backend of Luna Collection, an e-commerce website that I built as my final project at GOMYCODE. It is a REST API built with Node.js, Express and MongoDB, and it is used by the React frontend, which has its own repository.

## Features

- Registration and login with JWT, and passwords hashed with bcrypt
- Two roles: customer and admin, with admin-only routes
- Products with categories, sub-categories, search, filters and sorting
- Orders where prices, stock and the delivery fee are calculated on the server
- Reviews (only for customers who ordered the product) and a wishlist
- Photo uploads with Multer, stored in the database
- Editable settings (top sentence, delivery price, home photo) and user access
- Dashboard statistics with MongoDB aggregation

## Tech Stack

Node.js, Express, MongoDB Atlas, Mongoose, JWT, bcryptjs, Multer, CORS, dotenv and nodemon.

## Project Structure

```
models/        User, Product, Order, Review, Settings, Image
middleware/    auth.js (protect, adminOnly), errors.js
routes/        auth, products, orders, reviews, wishlist,
               settings, images, users
server.js      Entry point
seed.js        Sample products and the admin account
```

## API Endpoints

| Route | Access | Purpose |
|---|---|---|
| `/api/auth` | public | Register, log in, and get the current user |
| `/api/products` | public (admin to change) | List, view, add, edit and delete products |
| `/api/orders` | logged in (admin for all orders) | Place orders, view orders, statistics and status |
| `/api/reviews` | public to read, buyers to write | Product reviews |
| `/api/wishlist` | logged in | View and toggle favourites |
| `/api/settings` | public to read, admin to change | Top sentence, delivery price and home photo |
| `/api/images` | public to read, admin to upload | Uploaded photos |
| `/api/users` | admin | List users and change their access |

## Getting Started

**Requirements:** Node.js and a free MongoDB Atlas account.

```bash
npm install
```

Create a file named `.env` in the project folder:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

The database name in the connection string must not contain spaces, for example `/luna-collection`.

Add the sample products and the admin account (run this once only, because it replaces all existing products):

```bash
npm run seed
```

Start the server:

```bash
npm run dev
```

The API runs at `http://localhost:5001`.

## Demo Admin Account

Created by the seed script, for demonstration only:

```
Email: admin@luna.com
Password: Admin123!
```

## Security

- Passwords are hashed and never stored in plain text.
- Protected routes are checked on the server, not only in the frontend.
- Prices, stock and delivery are never taken from the browser.
- Secrets are kept in `.env`, which is not uploaded to GitHub.

## Deployment (Vercel)

- Add `MONGO_URI` and `JWT_SECRET` as environment variables in the project settings.
- In MongoDB Atlas, allow network access from anywhere (`0.0.0.0/0`), because the addresses used by Vercel change.
