const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://127.0.0.1:8080",
    env: {
      loginUrl: "/client/pages/login.html",
    },
    setupNodeEvents(on, config) {
      return config;
    },
    pageLoadTimeout: 5000,
    defaultCommandTimeout: 1000,
  },
});
