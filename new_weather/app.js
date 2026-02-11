// ================================
// Weather App - Advanced Features
// ================================

// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const recentCitiesContainer = document.getElementById("recentCities");
const favoriteCitiesContainer = document.getElementById("favoriteCities");
const favoritesSection = document.getElementById("favoritesSection");
const errorMsg = document.getElementById("errorMsg");
const loading = document.getElementById("loading");
const weatherContainer = document.getElementById("weatherContainer");
const emptyState = document.getElementById("emptyState");
const alertBanner = document.getElementById("alertBanner");

// Header Controls
const unitToggle = document.getElementById("unitToggle");
const themeToggle = document.getElementById("themeToggle");
const notifyBtn = document.getElementById("notifyBtn");

// Weather Elements
const cityNameEl = document.getElementById("cityName");
const updateTimeEl = document.getElementById("updateTime");
const descriptionEl = document.getElementById("description");
const temperatureEl = document.getElementById("temperature");
const unitLabelEl = document.getElementById("unitLabel");
const weatherIconEl = document.getElementById("weatherIcon");
const feelsLikeEl = document.getElementById("feelsLike");
const favBtn = document.getElementById("favBtn");

// Details
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("windSpeed");
const pressureEl = document.getElementById("pressure");
const visibilityEl = document.getElementById("visibility");

// Chart & Map
const ctx = document.getElementById("tempChart").getContext("2d");
let tempChart = null;
let map = null;
let marker = null;

// State
let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];
let favoriteCities = JSON.parse(localStorage.getItem("favoriteCities")) || [];
let currentUnit = localStorage.getItem("currentUnit") || "C"; // 'C' or 'F'
let isDarkMode = localStorage.getItem("isDarkMode") === "true";
let currentWeatherData = null; // Store for unit switching

// ================================
// 🔧 Initialization
// ================================

function init() {
  // Theme
  if (isDarkMode) {
    document.body.classList.add("dark-mode");
    themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
  }

  // Unit
  unitToggle.innerText = `°${currentUnit}`;

  // Lists
  updateRecentCitiesUI();
  updateFavoriteCitiesUI();
}

// ================================
// ⚙️ Feature Functions
// ================================

// 1. Dark Mode
themeToggle.addEventListener("click", () => {
  isDarkMode = !isDarkMode;
  document.body.classList.toggle("dark-mode");
  themeToggle.innerHTML = isDarkMode
    ? '<i class="fas fa-sun"></i>'
    : '<i class="fas fa-moon"></i>';
  localStorage.setItem("isDarkMode", isDarkMode);

  // Re-render chart to update colors
  if (currentWeatherData)
    renderChart(currentWeatherData.hourly, currentWeatherData.current.time);
});

// 2. Unit Toggle
unitToggle.addEventListener("click", () => {
  currentUnit = currentUnit === "C" ? "F" : "C";
  unitToggle.innerText = `°${currentUnit}`;
  localStorage.setItem("currentUnit", currentUnit);
  if (currentWeatherData) {
    renderWeatherUI(currentWeatherData); // Re-render with new unit
  }
});

function convertTemp(tempC) {
  if (currentUnit === "F") {
    return (tempC * 9) / 5 + 32;
  }
  return tempC;
}

// 3. Favorites
favBtn.addEventListener("click", () => {
  const city = cityNameEl.dataset.name; // Store clean name in dataset
  if (!city) return;

  if (favoriteCities.includes(city)) {
    favoriteCities = favoriteCities.filter((c) => c !== city);
    favBtn.classList.remove("active");
    favBtn.innerHTML = '<i class="far fa-heart"></i>';
  } else {
    favoriteCities.push(city);
    favBtn.classList.add("active");
    favBtn.innerHTML = '<i class="fas fa-heart"></i>';
  }
  localStorage.setItem("favoriteCities", JSON.stringify(favoriteCities));
  updateFavoriteCitiesUI();
});

function updateFavoriteCitiesUI() {
  if (favoriteCities.length === 0) {
    favoritesSection.style.display = "none";
    return;
  }
  favoritesSection.style.display = "block";
  favoriteCitiesContainer.innerHTML = favoriteCities
    .map(
      (city) => `
        <div class="city-tag" onclick="searchCity('${city}')">
          <i class="fas fa-heart" style="color: var(--danger-color); font-size: 10px;"></i> ${city}
        </div>
      `,
    )
    .join("");
}

// 4. Notifications
notifyBtn.addEventListener("click", () => {
  if (!("Notification" in window)) {
    alert("บราวเซอร์ของคุณไม่รองรับการแจ้งเตือน");
    return;
  }

  Notification.requestPermission().then((permission) => {
    if (permission === "granted") {
      new Notification("Weather App", {
        body: "เปิดการแจ้งเตือนสภาพอากาศแล้ว!",
        icon: "https://cdn-icons-png.flaticon.com/512/4052/4052984.png",
      });
    }
  });
});

function sendAlertNotification(message) {
  if (Notification.permission === "granted") {
    new Notification("🚨 เตือนภัยสภาพอากาศ", {
      body: message,
      icon: "https://cdn-icons-png.flaticon.com/512/3095/3095400.png",
    });
  }
}

// ================================
// 🌐 API & Logic
// ================================

async function searchCity(city) {
  if (!city) return;
  setLoading(true);
  cityInput.value = city;

  try {
    const location = await getCoordinates(city);
    const weatherData = await getWeather(location.latitude, location.longitude);

    // Store data strictly for re-rendering
    currentWeatherData = { ...weatherData, location };

    renderWeatherUI(currentWeatherData);
    addToRecentCities(location.name);

    // Check favorites status
    const isFav = favoriteCities.includes(location.name);
    favBtn.classList.toggle("active", isFav);
    favBtn.innerHTML = isFav
      ? '<i class="fas fa-heart"></i>'
      : '<i class="far fa-heart"></i>';
    cityNameEl.dataset.name = location.name;

    setLoading(false);
  } catch (error) {
    showError(error.message);
  }
}

async function getCoordinates(city) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=th&format=json`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.results) throw new Error("ไม่พบเมืองที่คุณค้นหา");
  return data.results[0];
}

async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,visibility&hourly=temperature_2m&timezone=auto&forecast_days=2`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("ดึงข้อมูลอากาศล้มเหลว");
  return await res.json();
}

// Render UI
function renderWeatherUI(data) {
  const { current, hourly, location } = data;
  const weatherInfo = getWeatherInfo(current.weather_code);

  // 1. Text Info
  cityNameEl.textContent = `${location.name}, ${location.country || ""}`;
  updateTimeEl.textContent = `อัปเดต: ${formatTime(current.time)}`;
  descriptionEl.textContent = weatherInfo.desc;
  weatherIconEl.innerHTML = `<span style="font-size: 60px">${weatherInfo.icon}</span>`;

  // Temp Conversion
  const temp = convertTemp(current.temperature_2m);
  const feelsLike = convertTemp(current.apparent_temperature);
  temperatureEl.textContent = Math.round(temp);
  unitLabelEl.textContent = `°${currentUnit}`;
  feelsLikeEl.textContent = `รู้สึกเหมือน: ${Math.round(feelsLike)}°${currentUnit}`;

  // Details
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  windSpeedEl.textContent = `${current.wind_speed_10m} km/h`;
  pressureEl.textContent = `${current.surface_pressure} hPa`;
  visibilityEl.textContent = `${current.visibility / 1000} km`;

  // 2. Alert Banner
  checkSevereWeather(current.weather_code);

  // 3. Chart
  renderChart(hourly, current.time);

  // 4. Map
  renderMap(location.latitude, location.longitude);

  // Show
  weatherContainer.classList.add("show");
  emptyState.style.display = "none";
  errorMsg.classList.remove("show");
}

// ================================
// 📊 Chart.js
// ================================
function renderChart(hourly, currentTime) {
  const currentIndex = hourly.time.findIndex((t) => t >= currentTime);
  const next24 = hourly.time.slice(currentIndex, currentIndex + 24);
  const temps = hourly.temperature_2m.slice(currentIndex, currentIndex + 24);

  const convertedTemps = temps.map((t) => Math.round(convertTemp(t)));
  const labels = next24.map((t) => new Date(t).getHours() + ":00");

  if (tempChart) tempChart.destroy();

  const color = isDarkMode ? "#bb86fc" : "#667eea";
  const gridColor = isDarkMode ? "#333" : "#ddd";

  tempChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: `อุณหภูมิ (°${currentUnit})`,
          data: convertedTemps,
          borderColor: color,
          backgroundColor: isDarkMode
            ? "rgba(187, 134, 252, 0.2)"
            : "rgba(102, 126, 234, 0.2)",
          borderWidth: 2,
          tension: 0.4,
          fill: true,
          pointRadius: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          grid: { display: false, color: gridColor },
          ticks: { color: gridColor },
        },
        y: {
          beginAtZero: false,
          grid: { color: gridColor },
          ticks: { color: gridColor },
        },
      },
      plugins: {
        legend: { display: false },
      },
    },
  });
}

// ================================
// 🗺️ Leaflet Map
// ================================
function renderMap(lat, lon) {
  if (!map) {
    // Init map only once
    map = L.map("mapContainer").setView([lat, lon], 10);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);
    marker = L.marker([lat, lon]).addTo(map);
  } else {
    map.setView([lat, lon], 10);
    marker.setLatLng([lat, lon]);
  }

  // Fix Leaflet sizing issue in hidden containers
  setTimeout(() => {
    map.invalidateSize();
  }, 100);
}

// ================================
// 🚨 Alerts
// ================================
function checkSevereWeather(code) {
  // Codes > 80 are rain/storm, 95+ are thunderstorm
  const severeCodes = [55, 65, 75, 82, 95, 96, 99];

  if (severeCodes.includes(code)) {
    const info = getWeatherInfo(code);
    alertBanner.style.display = "flex";
    alertBanner.innerHTML = `<i class="fas fa-exclamation-triangle"></i> แจ้งเตือน: ${info.desc} ในพื้นที่! ระมัดระวังการเดินทาง`;
    sendAlertNotification(`ตรวจพบ ${info.desc} ในพื้นที่ที่คุณค้นหา`);
  } else {
    alertBanner.style.display = "none";
  }
}

// ================================
// 🛠️ Helpers
// ================================
function getWeatherInfo(code) {
  const weatherMap = {
    0: { desc: "ท้องฟ้าแจ่มใส", icon: "☀️" },
    1: { desc: "แจ่มใสเป็นส่วนมาก", icon: "🌤️" },
    2: { desc: "มีเมฆเป็นบางส่วน", icon: "⛅" },
    3: { desc: "มีเมฆมาก", icon: "☁️" },
    45: { desc: "หมอก", icon: "🌫️" },
    48: { desc: "หมอกลงจัด", icon: "🌫️" },
    51: { desc: "ฝนปรอยๆ", icon: "🌧️" },
    53: { desc: "ฝนปรอยๆ", icon: "🌧️" },
    55: { desc: "ฝนปรอยๆ หนัก", icon: "🌧️" },
    61: { desc: "ฝนตกเบาๆ", icon: "🌧️" },
    63: { desc: "ฝนตกปานกลาง", icon: "🌧️" },
    65: { desc: "ฝนตกหนัก", icon: "🌧️" },
    71: { desc: "หิมะตกเบาๆ", icon: "❄️" },
    73: { desc: "หิมะตกปานกลาง", icon: "❄️" },
    75: { desc: "หิมะตกหนัก", icon: "❄️" },
    80: { desc: "ฝนฟ้าคะนองเบาๆ", icon: "⛈️" },
    81: { desc: "ฝนฟ้าคะนอง", icon: "⛈️" },
    82: { desc: "ฝนฟ้าคะนองหนัก", icon: "⛈️" },
    95: { desc: "พายุฝนฟ้าคะนอง", icon: "⛈️" },
    96: { desc: "พายุฝนลูกเห็บ", icon: "⛈️" },
    99: { desc: "พายุฝนรุนแรง", icon: "⛈️" },
  };
  return weatherMap[code] || { desc: "ไม่ทราบสถานะ", icon: "❓" };
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function updateRecentCitiesUI() {
  recentCitiesContainer.innerHTML = recentCities
    .map((c) => `<div class="city-tag" onclick="searchCity('${c}')">${c}</div>`)
    .join("");
}

function addToRecentCities(city) {
  if (!recentCities.includes(city)) {
    recentCities.unshift(city);
    if (recentCities.length > 5) recentCities.pop();
    localStorage.setItem("recentCities", JSON.stringify(recentCities));
    updateRecentCitiesUI();
  }
}

function setLoading(state) {
  if (state) {
    loading.classList.add("show");
    weatherContainer.classList.remove("show");
    errorMsg.classList.remove("show");
    searchBtn.disabled = true;
  } else {
    loading.classList.remove("show");
    searchBtn.disabled = false;
  }
}

function showError(msg) {
  errorMsg.textContent = `❌ ${msg}`;
  errorMsg.classList.add("show");
  setLoading(false);
}

// Event Listeners
searchBtn.addEventListener("click", () => searchCity(cityInput.value.trim()));
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchCity(cityInput.value.trim());
});

// Start
init();
