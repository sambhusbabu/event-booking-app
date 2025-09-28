# Event Booking Server

This project provides a backend server for event booking.

## Prerequisites

- [Docker](https://www.docker.com/get-started) installed
- [Docker Compose](https://docs.docker.com/compose/install/) installed

## Running the Server with Docker Compose

1. **Start the services:**
    ```bash
    docker compose up -d
    ```

2. The server will be available at `http://localhost:8001` (or the port specified in your `docker-compose.yml`).

## Seeding Dummy Data

After the server is running, seed the database with dummy data using `seed.js`:

1. **Execute the seed script inside the server container:**
    ```bash
    docker compose exec server node seed.js
    ```

This will populate your database with initial dummy data for testing.

## Notes

- Ensure your database service is defined and accessible in `docker-compose.yml`.
- Update environment variables as needed in your Docker Compose setup.
- For troubleshooting, check container logs:
  ```bash
  docker compose logs server
  ```
