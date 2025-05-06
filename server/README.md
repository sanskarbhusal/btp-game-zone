# BTP GAME ZONE API

 BTP Game Zone is a web-based platform that allows users to explore, categorize, and interact with a curated collection of video games. The application features a rich set of tools for discovering and playing games, managing favorites, tagging and organizing content, and tracking user engagement.

---

## Features

- User accounts login and signup using JSON Web Token
- Game library
- User profile update
- User Favourites system
- Game Tags and categories
- Batch, Stack and Developer info
- Search and explore games

---

## Tech Stack

- **Backend**: Node, Express
- **Database**: PostgreSQL
- **Authentication**: JSON Web Token (JWT)

---

## Prerequisites

Before setting up the project, ensure you have the following installed:

- node v22 or higher
- npm v10 or higher
- Docker (Optional)
- PostgreSQL v17 or higher

---

## Environment Variables

To run this project, you need to set up the following environment variables. Create a `.env` file in the `server` root directory and add the following:

### Project Settings

`NODE_ENV=<environment type>`

### PostgreSQL Database

`POSTGRES_USER=<add your database username>`
`POSTGRES_HOST=<add your database hostname>`
`POSTGRES_PASSWORD=<add your database password>`
`POSTGRES_DB=<add your database name>`
`POSTGRES_DB_TEST=<add your test database name>`
`POSTGRES_PORT=<add your database port>`

### Application Port

`PORT=<add your express application port>`

### Secret Keys

`SECRET=<add your JWT access secret>`
`REFRESH_SECRET=<add your JWT refresh secret>`

---

## Setup Guide

### Step 1: Clone the Repository

```bash
git clone git@git.bajratechnologies.com:sanish/btp-game-zone.git
cd btp-game-zone/server
```

### Step 2: Install Dependencies

Install the required dependencies by running:
  ```bash
  npm install
  ```

### Step 3: Set Up environment variables

Create a `.env` file in the `server` root and add the environment variables listed in the Environment Variables section above

### Step 4: Create database tables

Run the following command to create database tables:

```bash
psql -h <HOSTNAME> -U <USERNAME> -d <DATABASE_NAME> -f <init.sql file path>
```

### Step 8: Run the Development Server

Start the express development server by running the following command:

```bash
npm run dev
```

---

## Run Using Docker

Run the following command to host the server in a docker container

```bash
docker compose up
```

---

## Run Unit Test

Run the following command to run the test suite
Make sure to create the test database and required tables before running the unit test.

```bash
npm run test
```

---