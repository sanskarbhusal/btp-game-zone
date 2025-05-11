# BTP GAME ZONE Frontend

Frontend of BTP GAME ZONE Platform

---

## Tech Stack

- **Frontend**: HTML, CSS, JavaScript

---

## Environment Configuration

The frontend connects to the backend API using a configuration object defined in /client/scripts/api/base/config.js :

By default, the configuration looks like this:

````javascript
(function () {
  const btp_config = {
    BTP_API_URL: "http://localhost:9000",
  };

  window.btp_config = btp_config;
})();

🔧 To use a different backend API URL, edit the BTP_API_URL value in this file.

## Setup Guide

### Step 1: Clone the Repository

```bash
git clone git@git.bajratechnologies.com:sanish/btp-game-zone.git
````

### Step 2: Run the Development Server

Start the express development server by running the following command:

```bash
cd btp-game-zone/server
npm run dev
```

### Step 3: Set Up environment variables

The frontend connects to the backend API using a configuration object defined in /client/scripts/api/base/config.js

### Step 4: Serve the Client Application

You can use any static server to run this app locally.

---
