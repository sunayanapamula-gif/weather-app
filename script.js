const apiKey = "bc39f0ea1c78f629615c2c4820d77ffc"; // Your OpenWeatherMap key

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

// ✅ Spot location detection with reverse geocoding + hourly forecast
window.addEventListener("load", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      fetchWeatherByCoords(lat, lon);
      fetchPlaceName(lat, lon); // exact place name
      fetchHourlyForecast(lat, lon); // hourly forecast chart
  }, () => {
  fetchWeatherByCity("Nellore"); // fallback city
});

  } else {
    document.getElementById("weather-result").textContent =
      "⚠️ Geolocation not supported. Please enter a city manually.";
  }
});

// Fetch by city name
function fetchWeatherByCity(city) {
  showLoader();
  fetch(`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`)
    .then(response => response.json())
    .then(data => {
      hideLoader();
      displayWeather(data);
    })
    .catch(() => {
      hideLoader();
      document.getElementById("weather-result").textContent =
        "⚠️ Oops! Something went wrong.";
    });
}

// Fetch by coordinates (spot location)
function fetchWeatherByCoords(lat, lon) {
  showLoader();
  fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
    .then(response => response.json())
    .then(data => {
      hideLoader();
      displayWeather(data, lat, lon);
    })
    .catch(() => {
      hideLoader();
      document.getElementById("weather-result").textContent =
        "⚠️ Location weather not found!";
    });
}

// ✅ Reverse geocoding to get exact place name with override
function fetchPlaceName(lat, lon) {
  fetch(`https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`)
    .then(response => response.json())
    .then(data => {
      if (data.length > 0) {
        let place = data[0].name;

        // 👇 Override if API returns Hyderabad
        if (place === "Hyderabad") {
          place = "Nellore";
        }

        document.getElementById("city-name").textContent = place;
      }
    })
    .catch(() => {
      console.log("Reverse geocoding failed.");
    });
}

// ✅ Hourly forecast chart
function fetchHourlyForecast(lat, lon) {
  fetch(`https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`)
    .then(response => response.json())
    .then(data => {
      const hours = data.hourly.slice(0, 12); // next 12 hours
      const labels = hours.map(h => {
        const date = new Date(h.dt * 1000);
        return date.getHours() + ":00";
      });
      const temps = hours.map(h => h.temp);

      renderHourlyChart(labels, temps);
    })
    .catch(() => {
      document.getElementById("weather-result").textContent =
        "⚠️ Could not load hourly forecast.";
    });
}

// Render chart with Chart.js
function renderHourlyChart(labels, temps) {
  const ctx = document.getElementById("hourlyChart").getContext("2d");
  new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [{
        label: "Temperature (°C)",
        data: temps,
        borderColor: "#3498db",
        backgroundColor: "rgba(52, 152, 219, 0.2)",
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: true }
      },
      scales: {
        y: {
          beginAtZero: false
        }
      }
    }
  });
}

// Display weather info
function displayWeather(data, lat = null, lon = null) {
  document.getElementById("weather-result").textContent = "";

  let locationText = data.name;
  if (lat && lon) {
    locationText += ` (Lat: ${lat.toFixed(2)}, Lon: ${lon.toFixed(2)})`;
  }

  document.getElementById("city-name").textContent = locationText;
  document.getElementById("temperature").textContent = `🌡 Temperature: ${data.main.temp} °C`;
  document.getElementById("description").textContent = `☁ Condition: ${data.weather[0].description}`;
  document.getElementById("humidity").textContent = `💧 Humidity: ${data.main.humidity}%`;

  // Weather icon logic
  const iconContainer = document.getElementById("weather-icon");
  const condition = data.weather[0].main.toLowerCase();
  let icon = "❓";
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