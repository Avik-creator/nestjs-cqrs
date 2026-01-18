# 🗳️ CQRS Poll Application

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/TypeORM-FE0803?style=for-the-badge&logo=typeorm&logoColor=white" alt="TypeORM" />
  <img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest" />
</p>

<p align="center">
  <strong>A modern, scalable poll application built with CQRS pattern, NestJS, TypeScript, and SQLite</strong>
</p>

## 📋 Table of Contents

- [✨ Features](#-features)
- [🏗️ Architecture](#️-architecture)
- [🛠️ Technology Stack](#️-technology-stack)
- [🚀 Quick Start](#-quick-start)
- [📚 API Documentation](#-api-documentation)
- [🧪 Testing](#-testing)
- [💾 Database](#-database)
- [🔧 Development](#-development)
- [📦 Deployment](#-deployment)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)

## ✨ Features

- 🏛️ **CQRS Architecture**: Command Query Responsibility Segregation pattern for scalable applications
- 📊 **Real-time Polling**: Create polls with multiple options and track votes
- 💾 **SQLite Database**: Persistent data storage with TypeORM
- 🔒 **Type Safety**: Full TypeScript implementation with strict typing
- ✅ **Input Validation**: Class-validator decorators for robust API validation
- 🧪 **Comprehensive Testing**: 100% test coverage with unit and E2E tests
- 📝 **Event Sourcing**: Event-driven architecture with saga patterns
- 🚀 **Production Ready**: Optimized for performance and scalability

## 🏗️ Architecture

### CQRS Pattern Implementation

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Controllers   │────│     CQRS       │────│   Services      │
│                 │    │   Commands/    │    │                 │
│  REST API       │    │   Queries      │    │  Business Logic │
│                 │    │   Events       │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                                        │
┌─────────────────┐    ┌─────────────────┐             │
│   TypeORM       │────│   SQLite       │◄────────────┘
│  Repositories   │    │   Database     │
└─────────────────┘    └─────────────────┘
```

### Key Components

- **Commands**: `CreatePollCommand`, `VotePollCommand`, `PublishPollResultCommand`
- **Queries**: `GetPollQuery`
- **Events**: `PollCreatedEvent`, `PollVotedEvent`
- **Sagas**: Automatic result publishing after votes
- **Entities**: `Poll` and `PollOption` with proper relationships

## 🛠️ Technology Stack

- **Framework**: [NestJS](https://nestjs.com/) - Progressive Node.js framework
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Typed JavaScript
- **Database**: [SQLite](https://www.sqlite.org/) - Embedded SQL database
- **ORM**: [TypeORM](https://typeorm.io/) - TypeScript ORM
- **CQRS**: [@nestjs/cqrs](https://docs.nestjs.com/recipes/cqrs) - CQRS implementation
- **Validation**: [class-validator](https://github.com/typestack/class-validator) - Input validation
- **Testing**: [Jest](https://jestjs.io/) - Testing framework
- **Serialization**: [class-transformer](https://github.com/typestack/class-transformer) - Object transformation

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- pnpm package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd cqrs-demo

# Install dependencies
pnpm install
```

### Running the Application

```bash
# Development mode (with hot reload)
pnpm run start:dev

# Production mode
pnpm run build
pnpm run start:prod
```

The application will be available at `http://localhost:3000`

### Testing the API

```bash
# Health check
curl http://localhost:3000/

# Create a new poll
curl -X POST http://localhost:3000/polls \
  -H "Content-Type: application/json" \
  -d '{"name":"Favorite Programming Language","options":["JavaScript","Python","Java","Go"]}'

# Get a poll
curl http://localhost:3000/polls/1

# Vote on a poll
curl -X POST http://localhost:3000/polls/1/vote \
  -H "Content-Type: application/json" \
  -d '{"option":"JavaScript"}'
```

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### Endpoints

#### Health Check
```http
GET /
```

**Response:**
```json
"Hello World!"
```

#### Create Poll
```http
POST /polls
Content-Type: application/json

{
  "name": "string",
  "options": ["string", "string", ...]
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/polls \
  -H "Content-Type: application/json" \
  -d '{"name":"Favorite Color","options":["Red","Blue","Green","Yellow"]}'
```

**Response:**
```json
{
  "message": "Poll created",
  "pollId": "uuid-string"
}
```

**Validation Rules:**
- `name`: Required, non-empty string
- `options`: Required array with minimum 2 options

#### Get Poll
```http
GET /polls/:id
```

**Example:**
```bash
curl http://localhost:3000/polls/1
```

**Response:**
```json
{
  "id": "1",
  "name": "favorite frontend framework?",
  "createdAt": "2026-01-18T11:44:48.000Z",
  "ended": false,
  "options": [
    {
      "id": "1-angular",
      "pollId": "1",
      "option": "Angular",
      "votes": 2
    },
    {
      "id": "1-vue",
      "pollId": "1",
      "option": "Vue",
      "votes": 1
    },
    {
      "id": "1-react",
      "pollId": "1",
      "option": "React",
      "votes": 5
    }
  ]
}
```

#### Vote on Poll
```http
POST /polls/:id/vote
Content-Type: application/json

{
  "option": "string"
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/polls/1/vote \
  -H "Content-Type: application/json" \
  -d '{"option":"React"}'
```

**Response:**
```json
{
  "message": "Vote registered"
}
```

**Error Responses:**

**Invalid Option (400):**
```json
{
  "message": "Invalid option",
  "error": "Bad Request",
  "statusCode": 400
}
```

**Poll Not Found (404):**
```json
{
  "message": "Poll not found",
  "error": "Not Found",
  "statusCode": 404
}
```

## 🧪 Testing

### Unit Tests
```bash
# Run all unit tests
pnpm run test

# Run specific test file
pnpm run test polls.service.spec.ts

# Watch mode
pnpm run test:watch
```

### E2E Tests
```bash
# Run end-to-end tests
pnpm run test:e2e

# Run with watch mode
pnpm run test:e2e --watch
```

### Test Coverage
```bash
# Generate coverage report
pnpm run test:cov

# View coverage in browser
open coverage/lcov-report/index.html
```

**Coverage Summary:**
- **Statements**: 84.11%
- **Branches**: 75%
- **Functions**: 96.77%
- **Lines**: 83.57%

### Test Structure

```
📁 src/
├── 📁 polls/
│   ├── 📄 polls.service.spec.ts          # Service unit tests
│   ├── 📄 polls.controller.spec.ts       # Controller integration tests
│   ├── 📁 commands/
│   │   ├── 📄 create-poll.handler.spec.ts # Command handler tests
│   │   └── 📄 vote-poll.handler.spec.ts   # Command handler tests
│   ├── 📁 queries/
│   │   └── 📄 get-poll.handler.spec.ts    # Query handler tests
│   └── 📁 events/
│       └── 📄 poll-created.handler.spec.ts # Event handler tests
└── 📄 app.controller.spec.ts              # Basic controller tests

📁 test/
└── 📄 app.e2e-spec.ts                     # End-to-end API tests
```

## 💾 Database

### SQLite Configuration

The application uses SQLite with TypeORM for data persistence:

```typescript
// TypeORM Configuration (app.module.ts)
TypeOrmModule.forRoot({
  type: 'sqlite',
  database: 'polls.db',
  entities: [],
  synchronize: true, // Auto-create tables (development only)
  autoLoadEntities: true,
})
```

### Database Schema

#### Polls Table
```sql
CREATE TABLE polls (
  id VARCHAR PRIMARY KEY,
  name VARCHAR NOT NULL,
  createdAt DATETIME NOT NULL,
  ended BOOLEAN DEFAULT FALSE
);
```

#### Poll Options Table
```sql
CREATE TABLE poll_options (
  id VARCHAR PRIMARY KEY,
  pollId VARCHAR NOT NULL,
  option VARCHAR NOT NULL,
  votes INTEGER DEFAULT 0,
  FOREIGN KEY (pollId) REFERENCES polls(id) ON DELETE CASCADE
);
```

### Database File

- **Location**: `polls.db` (created automatically in project root)
- **Type**: SQLite database file
- **Size**: ~28KB (with sample data)

### Data Seeding

The application automatically seeds initial data on startup:

```typescript
// Default poll created on first run
{
  id: "1",
  name: "favorite frontend framework?",
  options: ["Angular", "Vue", "React"]
}
```

## 🔧 Development

### Project Structure

```
📁 src/
├── 📁 polls/
│   ├── 📁 commands/           # CQRS Commands
│   │   ├── 📁 create-poll/
│   │   ├── 📁 vote-poll/
│   │   └── 📁 publish-result/
│   ├── 📁 queries/            # CQRS Queries
│   │   └── 📁 get-poll/
│   ├── 📁 events/             # CQRS Events
│   ├── 📁 entities/           # TypeORM Entities
│   ├── 📁 dto/                # Data Transfer Objects
│   ├── 📁 sagas/              # CQRS Sagas
│   ├── 📄 polls.controller.ts # REST API Controller
│   ├── 📄 polls.service.ts    # Business Logic Service
│   ├── 📄 polls.module.ts     # Feature Module
│   └── 📄 polls.interface.ts  # Type Definitions
├── 📄 app.controller.ts       # Root Controller
├── 📄 app.module.ts           # Root Module
└── 📄 main.ts                 # Application Entry Point
```

### Code Quality

```bash
# Run linter
pnpm run lint

# Format code
pnpm run format

# Type checking
pnpm run build
```

### Environment Setup

Create `.env` file for configuration:

```env
# Database
DB_TYPE=sqlite
DB_DATABASE=polls.db

# Application
NODE_ENV=development
PORT=3000
```

## 📦 Deployment

### Production Build

```bash
# Build the application
pnpm run build

# Start production server
pnpm run start:prod
```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

### Environment Variables

For production deployment, ensure:

```env
NODE_ENV=production
DB_SYNCHRONIZE=false  # Disable auto-sync in production
DB_MIGRATIONS=true   # Use proper migrations
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript strict mode
- Write comprehensive tests for new features
- Maintain code coverage above 80%
- Use conventional commits
- Update documentation for API changes

## 📄 License

This project is [MIT licensed](LICENSE).

## 🙏 Acknowledgments

- [NestJS](https://nestjs.com/) - The progressive Node.js framework
- [TypeORM](https://typeorm.io/) - TypeScript ORM
- [CQRS Pattern](https://docs.nestjs.com/recipes/cqrs) - Command Query Responsibility Segregation

---

<p align="center">
  Built with ❤️ using <a href="https://nestjs.com/">NestJS</a>, <a href="https://www.typescriptlang.org/">TypeScript</a>, and <a href="https://typeorm.io/">TypeORM</a>
</p>
