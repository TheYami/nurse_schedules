# Daily Nurse Schedule Management System

This web application helps hospitals manage nurse shift schedules and leave requests. Built with Next.js, React, and PostgreSQL, it provides role-based access for nurses and head nurses.

## Features

- **Authentication:** Nurses and head nurses can sign up and log in securely.
- **Role-Based Dashboard:**
	- **Nurse:** View daily shift assignments, request leave for assigned shifts, and see leave request status.
	- **Head Nurse:** Create new shifts, assign nurses to shifts, and review/approve/reject leave requests.
- **Leave Management:** Nurses can submit leave requests; head nurses can manage these requests.
- **Responsive UI:** Modern, mobile-friendly design using Tailwind CSS.
- **API:** RESTful endpoints for authentication, user data, shift management, assignments, and leave requests.
- **Database:** PostgreSQL stores users, shifts, assignments, and leave requests.

## Tech Stack

- Next.js (React)
- PostgreSQL
- Tailwind CSS
- Axios (API calls)
- JWT (Authentication)
- Node.js (API backend)

## Usage

1. Nurses and head nurses sign up and log in.
2. Head nurses create shifts and assign nurses.
3. Nurses view their schedule and request leave if needed.
4. Head nurses manage leave requests.

See below for setup instructions.
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/pages/api-reference/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.js`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.js`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/pages/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn-pages-router) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/pages/building-your-application/deploying) for more details.
