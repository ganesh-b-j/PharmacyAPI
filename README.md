# PharmacyApi

This workspace contains a sample Pharmacy management application with:

- `Backend/` — ASP.NET Core Web API
- `Frontend/` — React app built with Vite

## Run Backend

1. Open a terminal in `Backend/`
2. Run `dotnet restore`
3. Run `dotnet run`

The API should be available at `https://localhost:5041` or `http://localhost:5040`.

## Run Frontend

1. Open a terminal in `Frontend/`
2. Run `npm install`
3. Run `npm run dev`

The React app runs by default at `http://localhost:5173` and proxies `/api` to the backend.

## Features

- Medicines list retrieval with search by name
- Add new medicines with full name, brand, expiry date, quantity, price, and notes
- Color-coded grid rows for expiring medicines and low stock
- Sale record creation, inventory reduction, and sales history tracking
- JSON-backed server-side storage for medicines and sales
