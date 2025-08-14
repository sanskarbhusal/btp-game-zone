(function () {
  const btp_config = {
    BTP_API_URL: "http://localhost:9000", //http://192.168.88.52:9000
    FRONT_END_URL: "http://127.0.0.1:5500",
    BTP_AI_API_URL: "http://localhost:8000",
    REDIRECT_URL_OAUTH: "http://localhost:9000/auth/google/callback",
    CLIENT_ID:
      "190806604455-b65sr7l40pnqjm6v0v5ius5g494h7dv5.apps.googleusercontent.com",
  };

  window.btp_config = btp_config;
})();
