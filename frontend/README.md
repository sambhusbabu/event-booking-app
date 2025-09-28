Event Booking App (Expo + Mock Backend)

Quick start

1. Install root dependencies (Expo app):

   npm install

2. Install server dependencies and start the mock backend or use docker to start the server:

   cd server; npm install; node index.js

   The server listens on http://localhost:8001   

3. Start the Expo app:

   npm start

App overview

- Frontend: Expo + React Native. Screens:
  - Login/Register: `/login`
  - Events list: `/events`
  - Event details: `/events/:id`
  - My Bookings: `/my-bookings`

- Backend: Express mock server with in-memory store. Endpoints:
  - POST /auth/register {email, password} -> {token}
  - POST /auth/login {email, password} -> {token}
  - GET /events
  - GET /events/:id
  - POST /events/:id/book (auth)
  - GET /my-bookings (auth)

Notes

- This is a minimal local development setup. The JWT secret is hard-coded for demo.
- For mobile devices, point API_BASE in `app/lib/api.ts` to your machine IP (not localhost).
# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.
