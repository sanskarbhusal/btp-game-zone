const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://127.0.0.1:5500",
    env: {
      loginUrl: "/client/pages/login.html",
    },
    setupNodeEvents(on, config) {
      return config;
    },
    pageLoadTimeout: 10000,
    defaultCommandTimeout: 8000,
  },
});
