# คำถามทดสอบความเข้าใจ (Weather App Assessment Answers)

## ส่วนที่ 1: Fetch API & HTTP Requests

**คำถาม 1.1 Fetch API คืออะไร ความแตกต่างระหว่าง Fetch API และ XMLHttpRequest คืออะไร**

- **Fetch API**: เป็น Modern Interface ของ JavaScript ในการส่ง Network Request แบบ Promise-based ทำให้โค้ดอ่านง่ายและจัดการง่ายกว่า
- **XMLHttpRequest (XHR)**: เป็นวิธีดั้งเดิม (Older way) ในการส่ง Request ซึ่งใช้ Callbacks และ Event Handlers ทำให้โค้ดซับซ้อนและเกิด Callback Hell ได้ง่าย

**คำถาม 1.2 โค้ดนี้ทำอะไร อธิบายการทำงานแต่ละขั้นตอน**

```javascript
fetch(url)
  .then((response) => response.json())
  .then((data) => console.log(data))
  .catch((error) => console.error(error));
```

- **ขั้นตอน:**
  1.  `fetch(url)`: ส่ง GET Request ไปยัง URL ที่ระบุ
  2.  `.then((response) => ...)`: เมื่อ Server ตอบกลับมา (Promise resolved), ได้รับ Response Object (ยังเป็นดิบๆ)
  3.  `response.json()`: แปลง Body จาก JSON Text ให้เป็น JavaScript Object (ซึ่งก็ return Promise)
  4.  `.then((data) => ...)`: เมื่อแปลงเสร็จแล้ว, ได้ตัวข้อมูลจริงๆ (data) มา log ดู
  5.  `.catch(...)`: หากเกิด Error ในขั้นตอนไหนก็ตาม (เช่น Network ล่ม, แปลง JSON ไม่ได้) จะกระโดดมาทำงานตรงนี้

**คำถาม 1.3 ถ้า API response ล้มเหลว (network error) จะถูก handle ที่ไหน .catch() จะจับได้หรือไม่**

- **Network Error** (เช่น DNS Error, ไม่มีเน็ต): จะถูกจับที่ `.catch()`
- **HTTP Error** (เช่น 404, 500): Fetch **จะไม่** throw error ลง catch อัตโนมัติ (ถือว่า Request สำเร็จ) เราต้องเช็ค `if (!response.ok)` เองใน `.then()` แรก

---

## ส่วนที่ 2: Geocoding API

**คำถาม 2.1 Geocoding API ทำหน้าที่อะไร ทำไมจึงต้องใช้ก่อนเรียก Weather API**

- **หน้าที่:** แปลง "ชื่อสถานที่" (เช่น Bangkok) ให้เป็น "พิกัดทางภูมิศาสตร์" (Latitude 13.75, Longitude 100.50)
- **เหตุผล:** เพราะ Weather API ส่วนใหญ่ (รวมถึง Open-Meteo) ต้องการ Coordinates (Lat/Lon) ในการระบุตำแหน่งสภาพอากาศ ไม่สามารถส่งชื่อเมืองไปตรงๆ ได้

**คำถาม 2.2 When user searches “Bangkok” ควรส่ง request ไปที่ endpoint ไหนก่อน ได้ข้อมูลอะไรจาก response**

- **Endpoint:** `https://geocoding-api.open-meteo.com/v1/search?name=Bangkok...`
- **ข้อมูลที่ได้:** JSON Object ที่มี array `results` ซึ่งประกอบด้วย `name`, `latitude`, `longitude`, `country` ของเมืองนั้น

**คำถาม 2.3 ถ้า user ค้นหาเมือง “Nonthaburi” ซึ่งชื่อเดียวกับเมืองอื่น app จะตัดสินใจอย่างไร**

- โดยปกติต้องดูจาก Array `results` ที่ API ส่งกลับมา ซึ่งอาจมีหลายเมือง
- **ใน App อย่างง่าย:** มักจะเลือกผลลัพธ์แรก (`results[0]`) เสมอ เพราะมีความน่าจะเป็นสูงสุด (Most relevant)
- **ใน App ที่ดีกว่า:** ควรแสดง List ให้ผู้ใช้เลือกเองว่าหมายถึง Nonthaburi ไหน (ถ้ามีเชียงใหม่, สหรัฐฯ, ฯลฯ)

---

## ส่วนที่ 3: Weather Data & Parameters

**คำถาม 3.1 Weather API ต้องการ parameters อะไรบ้าง**

- `latitude`, `longitude`: พิกัด
- `current`: ระบุค่าที่ต้องการรู้ตอนนี้ (เช่น `temperature_2m`, `humidity`)
- `hourly`: ระบุค่าพยากรณ์รายชั่วโมง
- `timezone`: ระบุ Timezone ของพิกัดนั้น (`auto` หรือใส่ชื่อ Timezone)

**คำถาม 3.2 Parameters นี้ request ข้อมูลอะไร ทำไมต้องใช้ weather_code**

- **Request:** อุณหภูมิปัจจุบัน (`temperature_2m`), ความชื้น (`humidity`), และสภาพอากาศโดยรวม (`weather_code`)
- **Weather Code:** ตัวเลข ID (เช่น 0, 1, 61, 95) ที่บอกสภาวะอากาศ (Sunny, Rainy, Storm) เพื่อนำไป map กับ **Icon Set** (☀️, 🌧️) หรือคำอธิบายภาษาไทย

**คำถาม 3.3 ความแตกต่างระหว่าง current weather และ hourly forecast คืออะไร**

- **Current:** ข้อมูลสภาพอากาศ _ณ เวลานี้_ (จุดเดียว)
- **Hourly:** ข้อมูลสภาพอากาศ _ล่วงหน้า_ เป็น Array ของเวลาแต่ละชั่วโมง (เช่น อีก 24 ชม. ข้างหน้า) เหมาะสำหรับดูกราฟแนวโน้ม

---

## ส่วนที่ 4: Async/Await Pattern

**คำถาม 4.1 ทำไมจึงใช้ async/await แทน .then().catch() มีข้อดีอะไรบ้าง**

- **ข้อดี:**
  1.  **Readability:** โค้ดดูเหมือน Synchronous อ่านจากบนลงล่าง ไม่ต้องมี Callback ซ้อนกันหลายชั้น
  2.  **Error Handling:** ใช้ `try/catch` แบบปกติได้เลย ซึ่งคุ้นเคยกว่า
  3.  **Debugging:** Stack trace อ่านง่ายกว่าในบางกรณี

**คำถาม 4.2 await ทำอะไร ถ้าไม่ใช้ code จะเป็นยังไง**

- **Await:** สั่งให้ "รอ" จนกว่า Promise จะ Resolve เสร็จ แล้วค่อยเอาค่าออกมาใส่ตัวแปร แล้วถึงจะทำบรรทัดถัดไป
- **ถ้าไม่ใช้:** โค้ดบรรทัดถัดไปจะทำงานทันที ค่าที่ได้จะเป็น `Promise { <pending> }` แทนที่จะเป็นข้อมูล JSON จริงๆ ทำให้โค้ดพังได้ถ้าเอาไปใช้งานต่อทันที

**คำถาม 4.3 try-catch block ใช้เพื่ออะไร ตกลง error ที่ catch ได้อะไร**

- ใช้ดักจับ Error ที่อาจเกิดขึ้นใน block `try` (เช่น Fetch ล้มเหลว, JSON Parse ไม่ได้, หรือเราสั่ง `throw new Error()`) เพื่อไม่ให้โปรแกรมนิ่งเงียบหรือ Crash และสามารถแสดง UI แจ้งเตือนผู้ใช้ได้

---

## ส่วนที่ 5: DOM Manipulation

**คำถาม 5.1 เมื่อได้ข้อมูล weather มา app ต้องแสดงผล element ใดบ้าง**

- ชื่อเมือง (`cityName`), อุณหภูมิ (`temperature`), คำอธิบาย (`description`), ความชื้น (`humidity`), ลม (`windSpeed`), และ List รายชั่วโมง (`hourlyList`)

**คำถาม 5.2 Loading spinner ปรากฏในไหน เมื่อไหร่ควรแสดง/ซ่อน**

- **แสดง:** ทันทีที่กดปุ่ม Search (ก่อนเริ่ม Fetch)
- **ซ่อน:** เมื่อ Fetch เสร็จสิ้น (ทั้งกรณี Success และ Error) หรือใน `finally` block

**คำถาม 5.3 ถ้าต้องอัปเดต temperature display ทุก 10 นาที ควรใช้ setInterval() หรือ setTimeout()**

- **setInterval()** เหมาะกว่า เพราะเป็นการทำซ้ำไปเรื่อยๆ ตามเวลาที่กำหนด (Periodic Update)

---

## ส่วนที่ 6: Data Storage (LocalStorage)

**คำถาม 6.1 LocalStorage ใช้เพื่ออะไร บันทึก recent cities ยังไง**

- เก็บประวัติการค้นหาไว้ใน Browser เพื่อให้ข้อมูลไม่หายเมื่อปิด Tab
- บันทึกโดย `localStorage.setItem("key", "value")`

**คำถาม 6.2 ทำไมต้องใช้ JSON.stringify() ถ้าเก็บ object โดยตรงจะเป็นอย่างไร**

- LocalStorage เก็บได้แต่ **String** เท่านั้น
- ถ้าเก็บ Object/Array ลงไปตรงๆ โปรแกรมจะแปลงเป็น String ว่า `"[object Object]"` ทำให้ข้อมูลข้างในหายหมด จึงต้องแปลงเป็น JSON String ก่อน

**คำถาม 6.3 เมื่อ refresh หน้า app ควร restore recent cities จากไหน โค้ดเป็นยังไง**

```javascript
// ดึงออกมา แล้วแปลงกลับเป็น Array (ถ้าไม่มีให้เป็น Array ว่าง)
const cities = JSON.parse(localStorage.getItem("recentCities")) || [];
renderRecentCities(cities);
```

---

## ส่วนที่ 7: Error Handling & Edge Cases

**คำถาม 7.1 ถ้า user ค้นหาเมืองที่ไม่มี (เช่น “XYZ”) app จะแสดง error อย่างไร**

- API จะส่ง response ที่มี `results` เป็น Empty Array `[]` หรือไม่มี property `results` เลย
- App ควรเช็คเงื่อนไขนี้ และแสดง "ไม่พบเมืองที่คุณค้นหา" บน UI

**คำถาม 7.2 ถ้า network ไม่มี (offline) fetch จะ throw error หรือ return success**

- Fetch จะ **Throw Error** (Failed to fetch) -> เข้า block `catch` -> แสดงข้อความ "การเชื่อมต่อล้มเหลว"

**คำถาม 7.3 เมื่อ hover หรือ click ที่ recent city button โปรแกรมจะทำอะไร**

- เรียกฟังก์ชันค้นหา (`searchCity`) อีกครั้ง โดยส่งชื่อเมืองจากปุ่มนั้นเข้าไปเป็น Parameter ทันที

---

## ส่วนที่ 8: Weather Display

**คำถาม 8.1 Weather code 0 = Clear sky... เลือก icon/emoji ยังไง**

- ใช้ Object Mapping หรือ Switch Case:
  ```javascript
  const icons = { 0: "☀️", 1: "🌤️", 3: "☁️", ... };
  const icon = icons[code] || "❓";
  ```

**คำถาม 8.2 ความแตกต่างระหว่าง อุณหภูมิ (°C), ความชื้น (%), ความเร็วลม (m/s) คืออะไร**

- **อุณหภูมิ:** ความร้อนเย็นของอากาศ
- **ความชื้น:** ปริมาณไอน้ำในอากาศ (ยิ่งสูงยิ่งรู้สึกเหนียวตัว/ฝนตกง่าย)
- **ความเร็วลม:** ความแรงของการเคลื่อนที่ของอากาศ (บอกถึงพายุ/ลมแรง)

**คำถาม 8.3 Hourly forecast แสดง 24 ชั่วโมง ต้องเลือก element ไหนจาก response**

- จาก `response.hourly.temperature_2m` (Array ของอุณหภูมิ) และ `response.hourly.time` (Array ของเวลา) โดยต้อง Map Index ให้ตรงกัน

---

## ส่วนที่ 9: Responsive Design & Mobile

**คำถาม 9.1 ใน mobile screen weather card ควร มี layout อย่างไร**

- ควรวางเป็น **Vertical (แนวตั้ง)** ซ้อนกันลงมา (Flex-direction: column) เพื่อให้อ่านง่ายในจอแคบ แทนที่จะวาง Grid แนวนอน

**คำถาม 9.2 เมื่อผู้ใช้ rotate device grid/flex ควรตัดสินใจอย่างไร**

- ใช้ CSS Media Query หรือ Flex-wrap ถ้าจอแนวนอนกว้างพอ ก็ให้ขยายกลับมาเป็น 2 Columns (Grid) ได้ เพื่อใช้พื้นที่ว่างให้เป็นประโยชน์

**คำถาม 9.3 Input field และ button บน mobile ต้องมี font size เท่าไร**

- **อย่างน้อย 16px** เพื่อป้องกัน iOS Zoom In อัตโนมัติเวลาแตะพิมพ์ และปุ่มควรมีความสูง/พื้นที่แตะอย่างน้อย 44x44px

---

## ส่วนที่ 10: Code Architecture & Enhancement

**คำถาม 10.1 ถ้าต้องสร้าง Weather class เพื่อจัดการ logic อย่างไร**

```javascript
class WeatherApp {
  constructor() { ... }
  async searchCity(cityName) { ... }
  async fetchWeather(lat, lon) { ... }
  displayWeather(data) { ... }
}
const app = new WeatherApp();
```

**คำถาม 10.2 วิธีเพิ่ม Favorite Cities feature ยังไง**

- เพิ่มปุ่ม "❤️" (Add to Favorites)
- สร้าง LocalStorage key ใหม่แยก เช่น `favoriteCities`
- สร้าง UI Section แยกต่างหากสำหรับแสดงรายการนี้โดยเฉพาะ

**คำถาม 10.3 วิธีเพิ่ม Dark Mode ด้วย CSS variables ได้อย่างไร**

- **CSS:** ประกาศตัวแปรสีใน `:root` และ `.dark-mode`
  ```css
  :root {
    --bg: white;
    --text: black;
  }
  .dark-mode {
    --bg: #222;
    --text: white;
  }
  body {
    background: var(--bg);
    color: var(--text);
  }
  ```
- **JS:** `document.body.classList.toggle('dark-mode')`
