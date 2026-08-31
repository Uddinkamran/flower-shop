# Flower Shop

Simple florist site: a React storefront and a small Express API.

## Run it

```bash
npm install
npm install --prefix server
npm install --prefix client
npm run dev
```

- Shop: http://localhost:5173
- API: http://localhost:3001/api/products

The Vite app proxies `/api` to the backend, so the browser only talks to port 5173.

## What it does

- `GET /api/products` — bouquets in the cooler
- `POST /api/orders` — checkout with name, email, address, and cart items

Orders stay in memory while the API is running.
