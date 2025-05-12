const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
<<<<<<< HEAD
    baseUrl: "http://127.0.0.1:3000",
    env: {
      loginUrl: "/client/pages/login.html",
    },
=======
    baseUrl: "http://127.0.0.1:5500/client",
>>>>>>> a5dbb8a (chore: update cypress configuration with base URL and timeout settings)
    setupNodeEvents(on, config) {
      return config;
    },
    pageLoadTimeout:10000,
    defaultCommandTimeout:8000,
  },
});
