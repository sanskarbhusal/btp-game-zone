(function () {
  const hostName = window.location.hostname
  const btp_config = {
    BTP_API_URL: `http://${hostName}:9000`,
    FRONT_END_URL: `http://${hostName}:8080`,
    BTP_AI_API_URL: `http://${hostName}:8000`,
    REDIRECT_URL_OAUTH: `http://${hostName}:9000/auth/google/callback`,
    CLIENT_ID:
      "190806604455-b65sr7l40pnqjm6v0v5ius5g494h7dv5.apps.googleusercontent.com",
  };

  window.btp_config = btp_config;
})();

// For staging change the ports as required (normally, +1)
