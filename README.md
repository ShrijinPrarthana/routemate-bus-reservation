# RouteMate — Bus Reservation System

A responsive, browser-based version of a beginner C Bus Reservation System project. Built with HTML, CSS and vanilla JavaScript; no framework or installation is required.

## Features
- Demo login and logout
- Three sample bus routes with fare and seat availability
- Search buses by number, source, destination or type
- Book multiple seats and calculate the fare automatically
- View personal bookings and cancel only your own reservations
- Restore cancelled seats to bus availability
- Dashboard showing bookings, seats reserved and total fare
- Saves data in browser `localStorage`
- Responsive layout for phones and desktops

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser. For best results, use a local static server or VS Code Live Server.

## Demo accounts
| Username | Password |
|---|---|
| user1 | pass1 |
| user2 | pass2 |
| user3 | pass3 |
| user4 | pass4 |
| user5 | pass5 |

## Publish with GitHub Pages
1. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the root of a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch `main` and folder `/(root)`, then save.
5. Wait for the Pages deployment to complete. The URL will be shown in Settings → Pages.

## Important limitations
This is an educational front-end demo. Login credentials are hard-coded in client-side JavaScript, and reservations are stored only in the current browser. Different devices and browsers do not share booking data. Do not use real passwords, payment information or personal data. A production reservation service needs a secure server, database, proper authentication, and payment integration.

## Project structure
```text
BusReservation/
├── index.html
├── styles.css
├── app.js
└── README.md
```
