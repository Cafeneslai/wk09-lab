// ================================
// Weather App
// ================================

// DOM Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const recentCitiesContainer = document.getElementById("recentCities");
const errorMsg = document.getElementById("errorMsg");
const loading = document.getElementById("loading");
const weatherContainer = document.getElementById("weatherContainer");
const emptyState = document.getElementById("emptyState");

// Weather Elements
const cityNameEl = document.getElementById("cityName");
const updateTimeEl = document.getElementById("updateTime");
const descriptionEl = document.getElementById("description");
const temperatureEl = document.getElementById("temperature");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("windSpeed");
const pressureEl = document.getElementById("pressure");
const visibilityEl = document.getElementById("visibility");
const hourlyListEl = document.getElementById("hourlyList");
const hourlySectionEl = document.getElementById("hourlySection");

// State
let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];

// ================================
// 🔧 Helper Functions
// ================================

// แปลง Weather Code เป็นคำอธิบายและไอคอน
function getWeatherInfo(code) {
  const weatherMap = {
    0: { desc: "ท้องฟ้าแจ่มใส", icon: "☀️" },
    1: { desc: "แจ่มใสเป็นส่วนมาก", icon: "🌤️" },
    2: { desc: "มีเมฆเป็นบางส่วน", icon: "⛅" },
    3: { desc: "มีเมฆมาก", icon: "☁️" },
    45: { desc: "หมอก", icon: "🌫️" },
    48: { desc: "หมอกลงจัด", icon: "🌫️" },
    51: { desc: "ฝนปรอยๆ เบาๆ", icon: "🌧️" },
    53: { desc: "ฝนปรอยๆ ปานกลาง", icon: "🌧️" },
    55: { desc: "ฝนปรอยๆ หนัก", icon: "🌧️" },
    61: { desc: "ฝนตกเบาๆ", icon: "🌧️" },
    63: { desc: "ฝนตกปานกลาง", icon: "🌧️" },
    65: { desc: "ฝนตกหนัก", icon: "🌧️" },
    71: { desc: "หิมะตกเบาๆ", icon: "❄️" },
    73: { desc: "หิมะตกปานกลาง", icon: "❄️" },
    75: { desc: "หิมะตกหนัก", icon: "❄️" },
    80: { desc: "ฝนฟ้าคะนองเบาๆ", icon: "⛈️" },
    81: { desc: "ฝนฟ้าคะนองปานกลาง", icon: "⛈️" },
    82: { desc: "ฝนฟ้าคะนองหนัก", icon: "⛈️" },
    95: { desc: "พายุฝนฟ้าคะนอง", icon: "⛈️" },
    96: { desc: "พายุฝนและลูกเห็บ", icon: "⛈️" },
    99: { desc: "พายุฝนและลูกเห็บหนัก", icon: "⛈️" },
  };

  return weatherMap[code] || { desc: "ไม่ทราบสถานะ", icon: "❓" };
}

// Format เวลา
function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Update Recent Cities
function updateRecentCitiesUI() {
  recentCitiesContainer.innerHTML = recentCities
    .map(
      (city) => `
        <div class="city-tag" onclick="handleCityClick('${city}')">
          ${city}
        </div>
      `,
    )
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

// Loading State
function setLoading(isLoading) {
  if (isLoading) {
    loading.classList.add("show");
    weatherContainer.classList.remove("show");
    emptyState.style.display = "none";
    errorMsg.classList.remove("show");
    searchBtn.classList.add("loading");
    searchBtn.disabled = true;
  } else {
    loading.classList.remove("show");
    searchBtn.classList.remove("loading");
    searchBtn.disabled = false;
  }
}

// Error Handling
function showError(message) {
  errorMsg.textContent = `❌ ${message}`;
  errorMsg.classList.add("show");
  setLoading(false);
}

// ================================
// 🌐 API Functions
// ================================

// 1. Geocoding API (หา Lat/Lon)
async function getCoordinates(city) {
  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=th&format=json`;
    const response = await fetch(url);
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      throw new Error("ไม่พบเมืองที่คุณค้นหา");
    }

    return data.results[0];
  } catch (error) {
    throw error;
  }
}

// 2. Weather API (ดึงข้อมูลอากาศ)
async function getWeather(lat, lon) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m,visibility&hourly=temperature_2m&timezone=auto&forecast_days=2`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("ไม่สามารถดึงข้อมูลสภาพอากาศได้");
    return await response.json();
  } catch (error) {
    throw error;
  }
}

// ================================
// 🎬 Main Logic
// ================================

async function searchCity(cityName) {
  if (!cityName) return;

  setLoading(true);
  cityInput.value = cityName;

  try {
    // 1. หา Lat/Lon
    const location = await getCoordinates(cityName);

    // 2. หา Weather Data
    const weatherData = await getWeather(location.latitude, location.longitude);

    // 3. แสดงผล
    renderWeather(location, weatherData);

    // 4. บันทึกประวัติ
    addToRecentCities(location.name);

    setLoading(false);
  } catch (error) {
    showError(error.message);
  }
}

function renderWeather(location, data) {
  const current = data.current;
  const weatherInfo = getWeatherInfo(current.weather_code);

  // Header
  cityNameEl.textContent = `${location.name}, ${location.country || ""}`;
  updateTimeEl.textContent = `อัปเดตเมื่อ: ${formatTime(current.time)}`;

  // Main Status
  descriptionEl.textContent = `${weatherInfo.icon} ${weatherInfo.desc}`;
  temperatureEl.textContent = `${Math.round(current.temperature_2m)}°C`;
  feelsLikeEl.textContent = `ความรู้สึกจริง: ${Math.round(current.apparent_temperature)}°C`;

  // Details
  humidityEl.textContent = `${current.relative_humidity_2m}%`;
  windSpeedEl.textContent = `${current.wind_speed_10m} m/s`;
  pressureEl.textContent = `${current.surface_pressure} hPa`;
  visibilityEl.textContent = `${current.visibility / 1000} km`;

  // Hourly Forecast
  renderHourlyForecast(data.hourly, current.time);

  // Show UI
  weatherContainer.classList.add("show");
  emptyState.style.display = "none";
}

function renderHourlyForecast(hourly, currentTime) {
  if (!hourly) return;

  hourlySectionEl.style.display = "block";

  // หา index ของเวลาปัจจุบัน (หรือใกล้เคียงที่สุด)
  const currentIndex = hourly.time.findIndex((time) => time >= currentTime);

  if (currentIndex === -1) return;

  // ดึงข้อมูล 24 ชั่วโมงถัดไป
  const next24Hours = hourly.time
    .slice(currentIndex, currentIndex + 24)
    .map((time, index) => ({
      time: time,
      temp: hourly.temperature_2m[currentIndex + index],
    }));

  hourlyListEl.innerHTML = next24Hours
    .map((item) => {
      const timeStr = new Date(item.time).toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      });
      return `
        <div class="hourly-item">
          <div class="hourly-time">${timeStr}</div>
          <div class="hourly-temp">${Math.round(item.temp)}°C</div>
        </div>
      `;
    })
    .join("");
}

// ================================
// 🎮 Event Listeners
// ================================

searchBtn.addEventListener("click", () => {
  searchCity(cityInput.value.trim());
});

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchCity(cityInput.value.trim());
  }
});

// ฟังก์ชันสำหรับเรียกจาก HTML (onclick)
window.handleCityClick = (city) => {
  searchCity(city);
};

// Initial Render
updateRecentCitiesUI();
