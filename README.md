# Event Registration (MERN)
React + Vite, Express, MongoDB, session login (no JWT).

## Run
Needs Node 18+ and MongoDB running locally (or put an Atlas URI in `.env`).

    cd server
    npm install
    cp .env.example .env      # Windows: copy .env.example .env   (then edit SESSION_SECRET)
    npm run seed              # WARNING: clears this project's database
    npm start

In a second terminal:

    cd client
    npm install
    npm run dev               # open http://localhost:5173

## Demo logins (password Demo@123)
admin@demo.com (admin), user@demo.com (user)

## How it connects
React calls `/api` with Axios. Vite forwards it to Express, which checks the session cookie, applies the rules in `server/src/project.js` and reads or writes MongoDB through Mongoose.
`project.js` holds this project's models and rules; `client/src/config.js` holds its pages and forms.

## Features
Dashboard with chart, add/edit/delete by role, search, filters, pagination, CSV export, confirmations, notifications. See `documentation/`.

## Deploy
Build the client with `npm run build`. Host `dist` and the API on the same domain, forwarding `/api` to the server. Set NODE_ENV=production (needs HTTPS).

## Screenshots
Add your own after running the app.
