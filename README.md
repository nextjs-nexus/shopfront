# Kiln & Crema

Kiln & Crema is a full-stack online store for a fictional specialty coffee roaster. Visitors browse single-origin coffees, blends and brewing gear, fill a cart without an account, and check out with PayPal, Stripe or cash on delivery. Administrators manage products, orders and users from a dashboard with sales figures.

Built with **Next.js 16**, **React 19**, **TypeScript**, **Prisma 7**, **PostgreSQL** and **Tailwind CSS 4**.

## About this project

The store started from a Next.js e-commerce course, which covered the core cart, checkout, payment and admin features. I then extended it with:

- a complete redesign and brand of my own: palette, typography, home page and every store, checkout, account and admin page;
- a new coffee catalog with origins, tasting notes, sale prices and product variants in the database schema;
- an image pipeline that draws product illustrations with `sharp` and turns them into consistent photos and banners with Google's Gemini image models;
- security hardening: bcrypt password hashing with automatic upgrade of older hashes, stricter password rules, server-side admin checks on every action and upload, owner-or-admin checks on user and order data, and a read-only demo admin that sees real customers masked;
- an upgrade to current versions (Next.js 16, Prisma 7, Zod 4) and fixes for the bugs and lint errors found along the way.

## Live demo

Try Kiln & Crema at [crema.next-nexus.dev](https://crema.next-nexus.dev). Payments run in PayPal and Stripe test modes, so no real money changes hands.

The sign-in page lists two shared demo accounts:

- **Customer** (`user@example.com`, filled in by default): shop, check out, pay in test mode, review products and see order history.
- **Admin, read-only** (`admin@example.com`): open the dashboard and every admin page. The server refuses all changes from this account, including image uploads, and a banner in the admin area says so. Real customers' names, emails and addresses are masked for this account ("J. D.", "j•••@•••.com"), and its search only finds the fictional sample accounts.

## Features

- **Storefront:** a full-bleed home page with a photo hero, new arrivals, featured product banners, a "Deal of the Month" with a live countdown, brewing gear and store promises.
- **Catalog:** 32 products in six categories. Coffee pages show origin, process and tasting notes; sale items show the full price struck through.
- **Search and filters:** search by name and filter by category, price range and minimum rating, sort by newest, price or rating, and page through results. Every filter lives in the URL, so results can be shared and bookmarked.
- **Guest cart:** anyone can add items without signing in. A cookie identifies the cart, and it moves to the user's account when they sign in or register. Stock is checked on every change.
- **Checkout:** shipping address, payment method and order review steps, with prices, 15% tax and shipping (free over $100) calculated on the server.
- **Payments:** PayPal through its REST API, Stripe through the Payment Element and a signed webhook, and cash on delivery that an administrator marks as paid.
- **Order handling:** paying for an order reduces product stock in a database transaction and emails a receipt. Customers see their order history and each order's payment and delivery status.
- **Reviews:** signed-in customers write one review per product and can edit it later; product ratings and review counts update in the same transaction.
- **Accounts:** register, sign in and sign out with email and password, and change the display name from the profile page. New passwords need at least 10 characters with upper and lower case letters, a number and a special character.
- **Admin area:** a dashboard with revenue, sales, customer and product totals, a monthly sales chart and the latest orders; create, edit and delete products with image uploads; mark orders paid or delivered; and manage user roles. Every admin page and action checks the role on the server, and actions that change data also refuse the read-only demo admin.
- **Design:** a custom coffee palette, self-hosted Boska and Satoshi fonts, blurred image previews while photos load, and small motion effects that respect the reduced-motion setting.

## Technology stack

| Area | Implementation |
| --- | --- |
| Framework | Next.js 16 App Router with route groups, nested layouts, dynamic routes and route handlers |
| Language | TypeScript 5 in strict mode with the `@/*` import alias |
| Rendering | React Server Components load pages and data on the server; Client Components handle the cart, forms, payment buttons, filters and charts |
| Server Actions | Cart, checkout, orders, reviews, profile and all admin changes, followed by path revalidation |
| Database | PostgreSQL on Neon through Prisma ORM 7 with the Neon serverless driver adapter and versioned Prisma migrations |
| Authentication | Auth.js (NextAuth v5) with a credentials provider, JWT sessions and the Prisma adapter; passwords hashed with salted bcrypt (cost 12), and older hashes upgraded on the next sign-in |
| Request routing | `proxy.ts` protects checkout, account and admin routes, redirects guests to sign in, and issues the guest cart cookie |
| Validation | Zod 4 schemas shared by forms and Server Actions; React Hook Form with the Zod resolver |
| Payments | PayPal Orders API v2 through a small `fetch` client; Stripe PaymentIntents, the React Stripe Payment Element and a webhook that verifies Stripe's signature |
| Email | Resend with React Email templates for purchase receipts |
| File uploads | UploadThing for product images, limited to administrators who can make changes |
| UI | Tailwind CSS 4, shadcn/ui components on Radix primitives, Vaul drawer, Lucide icons and Recharts |
| Fonts and images | `next/font/local` for self-hosted fonts; `next/image` with generated blur placeholders |
| Catalog images | A `sharp` script renders SVG product illustrations; a second script uses Google's Gemini image models to turn them into consistent product photos and banners |
| Tooling | ESLint 9, Jest with `ts-jest`, `tsx` for scripts, and the Prisma CLI |

### How an order flows

1. `proxy.ts` gives every new visitor a `sessionCartId` cookie, and the cart Server Actions store the cart in PostgreSQL under that ID.
2. On sign-in, the Auth.js `jwt` callback moves the guest cart to the user's account.
3. Placing an order copies the cart into an `Order` with its `OrderItem` rows and empties the cart, in one transaction.
4. The order page creates a Stripe PaymentIntent on the server when needed, or shows the PayPal buttons.
5. A successful PayPal capture, a verified Stripe `charge.succeeded` webhook or an admin's cash-on-delivery confirmation all call one server-only function. It marks the order paid and reduces stock in a transaction, then sends the receipt email.

That payment function lives in a module without `'use server'`, so the browser can never call it directly.

## Getting started

### Prerequisites

- Node.js 20.19+, 22.12+ or 24+ (required by Prisma 7), and npm.
- A PostgreSQL database. The app connects through the Neon serverless driver, so a [Neon](https://neon.tech) database is the simplest choice.
- PayPal and Stripe developer accounts for test payments, a Resend API key for receipt emails, and an UploadThing token for image uploads.

### 1. Install dependencies

```sh
npm install
```

`postinstall` runs `prisma generate`, which creates the Prisma client in `lib/generated/prisma`.

### 2. Configure the environment

```sh
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_DESCRIPTION` | Store name and description used in page titles and emails |
| `NEXT_PUBLIC_SERVER_URL` | Public origin of the app, used for metadata and the Stripe return URL |
| `DATABASE_URL` | PostgreSQL connection URL, also read by the Prisma CLI and the seed script |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXTAUTH_URL_INTERNAL` | Auth.js secret and application URLs |
| `AUTH_TRUST_HOST` | Lets Auth.js accept the request host behind a hosting proxy |
| `ENCRYPTION_KEY` | Only checks passwords stored before the switch to bcrypt; keep it until every account has signed in again |
| `NEXT_PUBLIC_DEMO_ADMIN_EMAIL` | Optional. The read-only demo admin account; defaults to `admin@example.com` |
| `PAYPAL_CLIENT_ID`, `PAYPAL_APP_SECRET`, `PAYPAL_API_URL` | PayPal REST credentials; the sandbox URL is in `.env.example` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe keys and webhook signing secret |
| `RESEND_API_KEY`, `SENDER_EMAIL` | Resend API key and sender address for receipts |
| `UPLOADTHING_TOKEN` | UploadThing token for admin image uploads |
| `GEMINI_API_KEY` | Only for `npm run photos:generate`; not needed to run the store |

Optional settings such as `PAGE_SIZE`, `PAYMENT_METHODS` and `DEFAULT_PAYMENT_METHOD` have defaults in `lib/constants/index.ts`.

Variables starting with `NEXT_PUBLIC_` are built into the browser bundle, so rebuild after changing them. Keep `.env` private; it is ignored by Git.

### 3. Create and seed the database

```sh
npx prisma migrate deploy
npm run db:seed
```

The seed script **deletes all existing data** and loads the Kiln & Crema catalog: 32 products with variants, sample reviews, and the demo customer and read-only demo admin accounts.

The demo admin cannot change anything, so give your own account full admin rights: sign up on the site, then run

```sh
npm run user:make-admin -- you@example.com
```

and sign in again.

To receive Stripe webhooks locally, forward them with the Stripe CLI to `/api/webhooks/stripe`.

### 4. Start the app

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Check the code with ESLint |
| `npm run db:seed` | Replace all data with the demo catalog |
| `npm run user:make-admin -- <email>` | Give an existing account full admin rights |
| `npm run images:generate` | Render product illustrations, banners and blur placeholders with `sharp` |
| `npm run photos:generate` | Generate photographic product images and banners with Gemini, for review before applying |

`tests/paypal.test.ts` is a Jest test that calls the PayPal sandbox. Run it with `npx jest` after setting the PayPal variables.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Home page |
| `/search` | Catalog search, filters, sorting and pagination |
| `/product/[slug]` | Product details, add to cart and reviews |
| `/cart` | Cart |
| `/sign-in`, `/sign-up` | Authentication |
| `/shipping-address`, `/payment-method`, `/place-order` | Checkout steps (signed in) |
| `/order/[id]` | Order details and payment (signed in) |
| `/user/orders`, `/user/profile` | Order history and profile (signed in) |
| `/admin/overview` | Sales dashboard (admin) |
| `/admin/products`, `/admin/orders`, `/admin/users` | Product, order and user management (admin) |
| `/api/auth/[...nextauth]` | Auth.js endpoints |
| `/api/uploadthing` | UploadThing upload endpoint |
| `/api/webhooks/stripe` | Stripe webhook |

## Project structure

```text
app/
  (home)/             Full-bleed home page with its own layout
  (root)/             Store pages: search, product, cart, checkout, orders
  (auth)/             Sign-in and sign-up
  admin/              Admin dashboard and management pages
  user/               Customer orders and profile
  api/                Auth.js, UploadThing and Stripe webhook route handlers
components/           Shared UI, header, product, home page and admin components
lib/
  actions/            Server Actions for cart, products, orders, reviews and users
  auth-guard.ts       Admin checks, including the read-only demo admin
  privacy.ts          Masks real customers' details for the demo admin
  encrypt.ts          bcrypt password hashing
  order-payment.ts    Server-only "mark order paid" logic
  paypal.ts           PayPal REST client
  validators.ts       Zod schemas
db/                   Prisma client, catalog source data and seed script
prisma/               Schema and migrations
email/                React Email receipt template and sender
scripts/              Product image and photo generators, and the make-admin script
proxy.ts              Route protection and guest cart cookie
```

## Production setup

The store needs a Node.js server for Server Actions, authentication, payments and webhooks; it cannot be exported as a static site. Set the environment variables on the host, point `NEXT_PUBLIC_SERVER_URL` and `NEXTAUTH_URL` at the public HTTPS origin, then run:

```sh
npm install
npx prisma migrate deploy
npm run build
npm start
```

Switch `PAYPAL_API_URL` to `https://api-m.paypal.com` and use live Stripe keys only when taking real payments. Register the production webhook URL in the Stripe dashboard.

## Current scope

Kiln & Crema is a portfolio project, and its brand, products, reviews and customers are fictional. The database stores product variants such as roast, weight and grind, but the storefront sells each product at its lowest variant price; choosing a variant is not yet implemented. Email verification and password reset are not included. Automated tests cover the PayPal integration only.
