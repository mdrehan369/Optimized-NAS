
# Optimized NAS System

A scalable and high-performance NAS application.

---

## Features

* Fast and lightweight Fastify server
* Modular route architecture
* TypeScript support
* Validation and schema support
* Authentication & authorization
* Database integration
* Logging and error handling
* REST API support
* Production-ready structure

---

## Tech Stack

* Node.js
* Fastify
* TypeScript
* Mongoose
* MongoDB
* JWT Authentication
* Zod Schema
* Docker
* Jest

---

## Project Structure

```txt
src/
├── config/
├── plugins/
├── schemas/
├── utils/
├── types/
├── modules/
├── models/
├── contants/
├── app.ts
└── index.ts
```

---

## Installation

Clone the repository:

```bash
git clone https://github.com/mdrehan369/Optimized-NAS.git
cd Optimized-NAS
```

Install dependencies:

```bash
npm install
```

---

## Environment Variables

Create a `.env` file in the root directory.

Example:

```env
PORT=5000
HOST="0.0.0.0"
MONGO_DB_URI="mongodb://localhost:27017/optimized_nas"
```

---

## Running the Project

### Using Docker

```bash
docker compose up
```

### Development

First setup the mongodb server using docker

```bash
docker run -d \
  --name nas_database \
  -p 27017:27017 \
  --restart unless-stopped \
  mongo:6.0
```

And then start the server

```bash
npm run dev
```

---

## Available Scripts

| Script           | Description              |
| ---------------- | ------------------------ |
| `npm run dev`    | Start development server |
| `npm run build`  | Build the project        |
| `npm start`      | Start production server  |
| `npm run test`   | Run tests                |

---

## Future Improvements

* Rate limiting
* Background jobs
* WebSocket support
* Monitoring and analytics
* CI/CD pipeline

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to your branch
5. Create a Pull Request

---

## License

This project is licensed under the MIT License.

---

## Author

Developed by Bruce Wayne.
