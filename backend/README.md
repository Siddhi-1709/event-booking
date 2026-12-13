# Event Ticket Booking System

A website where people can find events and book tickets, and where admins can manage those events.

- Live site: https://event-booking-zeta-three.vercel.app
- Demo admin login: `admin@eventbooking.dev` (Divyesh@123)

> The server is on a free plan and goes to sleep when nobody uses it. The first load can take up to a minute. After that it is fast.

## What you can do

Everyone
- Create an account and log in
- See upcoming events and search them by name, venue, category, date or price
- Book tickets (you choose how many)
- See your bookings and cancel them before the event starts

Admins
- Add, edit and delete events
- Add more seats to an event

## Built with

- Backend: Node.js, TypeScript, Express
- Database: PostgreSQL (hosted on Neon) with Prisma
- Frontend: React, Vite, Tailwind CSS
- Tests: Jest and Supertest (backend), Vitest (frontend)
- Hosting: Render (API), Vercel (website)

## A few things I cared about

- Tests first. I wrote each test before the code, so the commit history shows failing test, passing code, then cleanup.
- No overselling. If two people try to buy the last seats at the same moment, only one of them gets them. A test checks this.
- Cancelling only once. Cancelling twice, or clicking twice quickly, never gives the seats back twice.
- Admins are not self-service.** Signing up always creates a normal user. Admins are created by a script.

## Run it on your computer (Windows)

You need Node.js, Git, and two empty PostgreSQL databases (for example free ones on Neon). Name them `booking_dev` and `booking_test`.

Backend
```powershell
cd backend
npm install
Copy-Item .env.example .env
Copy-Item .env.example .env.test
```
Open `.env` and `.env.test` and put in your database links (dev database in `.env`, test database in `.env.test`), plus any long random text for `JWT_SECRET`. Then:
```powershell
npx prisma migrate dev
npm run db:migrate:test
$env:ADMIN_EMAIL='admin@example.com'; $env:ADMIN_PASSWORD='pick-a-password'; npm run seed
npm run dev
```

Frontend (in a second terminal)
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## Tests

```powershell
cd backend
npm test

cd frontend
npm test
```

| Part | Result |
|---|---|
| Backend | 12 test files, 63 tests passed, about 96% of the code covered |
| Frontend | 9 test files, 33 tests passed |

Full output: [backend report](docs/backend-test-report.txt) and [frontend report](docs/frontend-test-report.txt). The backend tests also run automatically on GitHub for every push.

## Screenshots

Login

![Login](docs/screenshots/login.png)

Events and filters

![Events](docs/screenshots/events.png)

Searching

![Search](docs/screenshots/search.png)

Booking tickets

![Booking](docs/screenshots/booking.png)

My bookings

![My bookings](docs/screenshots/my-bookings.png)

Admin page

![Admin](docs/screenshots/admin.png)

![Admin form](docs/screenshots/admin-form.png)

Tests passing on GitHub

![CI](docs/screenshots/ci.png)

## My AI Usage

Tool I used: Claude 
How I used it:
- To plan the project and decide the order of the work.
- To help write the tests and the code for each feature. I ran everything myself and fixed what broke.
- To get unstuck on problems, like my laptop not reaching the online database, the website not talking to the server on Windows, and the first failed deployment.
- To help with the design of the pages.
- To walk me through deploying

What I did myself: 
- I set up everything on my own Windows laptop: Git, Node, VS Code, the Neon database, the GitHub repo and the CI pipeline.
- I followed the test-first routine for each feature. I ran each failing test, then ran it again after the code was in, and committed in that order.
- I fixed the problems that came up on my machine. Some examples: my internet provider's DNS sometimes could not reach the online database, `localhost` did not work on Windows so I had to use `127.0.0.1`, and one test run left a form on the page so the next test found two of them.
- I deployed the project myself. I created the production database and the admin account, set up Render and Vercel, and fixed a broken database link in Render's settings after the first deployment failed.
- I used the live site as a normal user and as an admin, created the sample events, booked and cancelled tickets, took all the screenshots, and checked that everything worked online.
- I rotated my database password after I noticed it had been shown in a screenshot.

What I think about it: 
AI saved me a lot of time. I got a working full-stack project with a clean structure much faster than I could have alone, and it explained the reason behind many choices, like why the seat count is changed inside one database step. It also got things wrong a few times, and I only caught them because I ran the tests and the live site: a route went missing after an edit, and some of the setup steps did not fit my Windows machine.
