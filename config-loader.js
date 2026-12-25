// Loads recipient-specific settings before script.js runs.
(function () {
  const params = new URLSearchParams(window.location.search);
  const requested = (params.get("person") || "alex").trim().toLowerCase();
  const person = /^[a-z0-9-]{1,40}$/.test(requested) ? requested : "alex";

  // document.write keeps loading synchronous, so the profile is ready before script.js.
  // If a profile file is missing, the browser retries with Alex's profile.
  document.write(
    '<script src="configs/' + person + '.js" ' +
    'onerror="this.onerror=null;this.src=\'configs/alex.js\'"><\/script>'
  );
})();
