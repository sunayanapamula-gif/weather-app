// Dictionary of common misspellings → correct names
const cityCorrections = {
  "banglore": "Bengaluru",
  "bangalore": "Bengaluru",
  "bombay": "Mumbai",
  "madras": "Chennai",
  "calcutta": "Kolkata",
  "pondicherry": "Puducherry",
  "delhi": "New Delhi",
  "nello": "Nellore",
  "nellor": "Nellore"
};

const apiKey = "bc39f0ea1c78f629615c2c4820d77ffc"; // Your actual OpenWeatherMap key

// Loader helpers
function showLoader() {
  document.getElementById("loader").style.display = "block";
}
function hideLoader() {
  document.getElementById("loader").style.display = "none";
}

// Manual city search
document.getElementById("get-weather").addEventListener("click", () => {
  const city = document.getElementById("city-input").value.trim();
  if (city) {
    fetchWeatherByCity(city);
  }
});

// Auto-detect location on page load
window.addEventListener("load", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      fetchWeatherByCoords(lat, lon);
    }, () => {
      console.log("Location access denied.");
    });
  } else {
    console.log("Geolocation not supported.");
  }
});

// Fetch by city name
function fetchWeatherByCity(city) {
  // Clear old error before new search
  document.getElementById("weather-result").textContent = "";

  let correctedCity = cityCorrections[city.toLowerCase()] || city;
  const query = encodeURIComponent(correctedCity);

  showLoader();

  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${apiKey}&units=metric`)
    .then(response => response.json())
    .then(data => {
      hideLoader();
      if (data.cod !== 200) {
        document.getElementById("weather-result").textContent =
          `⚠️ Sorry, we couldn’t find weather for "${correctedCity}". Try another spelling or city.`;

        // Clear weather info
        document.getElementById("city-name").textContent = "";
        document.getElementById("temperature").textContent = "";
        document.getElementById("description").textContent = "";
        document.getElementById("humidity").textContent = "";
      } else {
        displayWeather(data);
      }
    })
    .catch(() => {
      hideLoader();
      document.getElementById("weather-result").textContent =
        "⚠️ Oops! Something went wrong. Please check your internet or API key.";
    });
}

// Fetch by coordinates
function fetchWeatherByCoords(lat, lon) {
  showLoader();
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
    .then(response => response.json())
    .then(data => {
      hideLoader();
      displayWeather(data);
    })
    .catch(() => {
      hideLoader();
      document.getElementById("weather-result").textContent =
        "⚠️ Location weather not found!";
    });
}

// Display weather info
function displayWeather(data) {
  // Clear any previous warning
  document.getElementById("weather-result").textContent = "";

  document.getElementById("city-name").textContent = data.name;
  document.getElementById("temperature").textContent = `🌡 Temperature: ${data.main.temp} °C`;
  document.getElementById("description").textContent = `☁ Condition: ${data.weather[0].description}`;
  document.getElementById("humidity").textContent = `💧 Humidity: ${data.main.humidity}%`;

  // ✅ Weather icon logic
  const iconContainer = document.getElementById("weather-icon");
  const condition = data.weather[0].main.toLowerCase();

  let icon = "❓"; // default
if (condition.includes("cloud")) icon = "☁️";
else if (condition.includes("rain")) icon = "🌧️";
else if (condition.includes("clear")) icon = "☀️";
else if (condition.includes("snow")) icon = "❄️";
else if (condition.includes("thunder")) icon = "⛈️";
else if (condition.includes("mist") || condition.includes("fog")) icon = "🌫️";
else if (condition.includes("haze") || condition.includes("smoke")) icon = "🌫️";
else if (condition.includes("dust") || condition.includes("sand") || condition.includes("ash")) icon = "🌪️";
else if (condition.includes("drizzle")) icon = "🌦️";

  iconContainer.textContent = icon;
}