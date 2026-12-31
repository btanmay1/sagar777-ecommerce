# SAGAR777

**An online store for a Meerut saree shop, where the owner approves every order and payment.**

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square) ![React](https://img.shields.io/badge/React-20232A?style=flat-square) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square) ![Tailwind](https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square) ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square)

<p align="center"><img src="public/brand/sagar777-logo.png" alt="SAGAR777 logo" width="180"></p>

## How an order works

```mermaid
stateDiagram-v2
    direction LR
    [*] --> Requested: customer orders
    Requested --> PaymentPending: owner accepts
    Requested --> Rejected: owner declines
    PaymentPending --> PaymentSubmitted: customer pays by UPI
    PaymentSubmitted --> Confirmed: owner verifies
    PaymentSubmitted --> PaymentRejected: not received
    PaymentRejected --> PaymentSubmitted: try again
    Confirmed --> [*]
```

Stock is held when an order is requested and released if it falls through, so one saree cannot be sold twice. These steps are enforced inside the database, not only in the website.

## What is built

| | |
|---|---|
| 🛍️ **Shop** | Home, collections, filters, search, product pages with live stock |
| 👤 **Accounts** | Sign up, sign in, password reset, protected pages |
| 🧾 **Orders and payments** | The full flow above, as PostgreSQL functions |
| 🔐 **Security** | Row-level security on every table. Customers cannot make themselves owner |

🚧 **Still to do:** checkout screens, customer dashboard and the owner's product editor.

## Run it

```bash
npm install
cp .env.example .env.local     # add your own Supabase URL and keys
npm run dev                    # http://localhost:3000
```

Apply the files in [`supabase/migrations`](supabase/migrations) to your Supabase project first.

📄 [Database design](docs/DATABASE.md) · [Full build notes](docs/DETAILS.md)
