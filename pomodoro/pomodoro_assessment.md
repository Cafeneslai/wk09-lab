# คำถามทดสอบความเข้าใจ (Pomodoro Assessment Answers)

## ส่วนที่ 1: ความเข้าใจเทคนิค Pomodoro

**คำถาม 1.1 เทคนิค Pomodoro คืออะไร เหตุใดจึงเลือกใช้เวลา 25 นาที สำหรับการทำงาน**

- เทคนิค Pomodoro คือวิธีการบริหารเวลาที่แบ่งการทำงานออกเป็นช่วงเวลาสั้นๆ (ปกติคือ 25 นาที) เรียกว่า "1 Pomodoro" ตามด้วยการพักสั้นๆ (5 นาที) และหลังจากครบ 4 รอบ จะพักยาว (15-30 นาที)
- **เหตุผล:** ช่วงเวลา 25 นาที ถูกออกแบบมาให้สั้นพอที่จะรักษาสมาธิอย่างเข้มข้นได้โดยไม่วอกแวก แต่ก็นานพอที่จะทำงานให้คืบหน้าได้ ช่วยลดความเหนื่อยล้าทางสมอง

**คำถาม 1.2 หากต้องการปรับเวลา Work/Break ให้แตกต่างจาก default (25/5) จะต้องแก้ไขโค้ดส่วนไหน**

- แก้ไขที่ object `state` ในไฟล์ `app.js` ตรงค่าเริ่มต้น:
  ```javascript
  let state = {
    // ...
    workDuration: 25 * 60, // เปลี่ยนเลข 25 เป็นค่าที่ต้องการ
    breakDuration: 5 * 60, // เปลี่ยนเลข 5 เป็นค่าที่ต้องการ
    // ...
  };
  ```
  และต้องแก้ไข HTML Input `value` เริ่มต้นใน `index.html` ให้ตรงกันด้วย

**คำถาม 1.3 ทำไมหลังจาก 4 รอบ (pomodoros) จึงมี Long Break ขนาด 15 นาที ประโยชน์คืออะไร**

- เพื่อให้สมองได้พักผ่อนอย่างเต็มที่หลังจากทำงานหนักติดต่อกันมาเป็นเวลานาน ช่วยป้องกันอาการ Burnout และ Refresh สมองให้พร้อมสำหรับการทำงานรอบชุดต่อไป

---

## ส่วนที่ 2: การจัดโครงสร้าง State

**คำถาม 2.1 ปัจจุบัน app เก็บ state อะไรบ้าง**

- **คำตอบ:**
  1.  `isRunning`: สถานะว่า Timer กำลังเดินอยู่หรือไม่ (boolean)
  2.  `isWorkPhase`: สถานะว่าเป็นช่วงเวลาทำงาน หรือ พัก (boolean)
  3.  `timeLeft`: เวลาที่เหลือในหน่วยวินาที (integer)
  4.  `totalTime`: เวลาทั้งหมดของช่วงนั้นๆ เพื่อใช้คำนวณ Progress Bar (integer)
  5.  `currentSession`: รอบปัจจุบัน (integer)
  6.  `completedSessions`: จำนวนรอบที่ทำสำเร็จแล้ว (integer)
  7.  `intervalId`: ID ของ setInterval เพื่อใช้หยุดเวลา (integer/null)
  8.  `workDuration`, `breakDuration`, `longBreakDuration`: ค่าเวลาที่ตั้งไว้ (integer)

**คำถาม 2.2 ทำไมจึงต้องมี rounds state หากแค่เก็บ phase ก็พอ**

- เพราะ Logic ของ Pomodoro มีเงื่อนไขพิเศษคือ "ทุกๆ 4 รอบ จะต้องพักยาว" ถ้าเก็บแค่ Phase เราจะไม่รู้ว่าตอนนี้ทำงานครบ 4 ครั้งหรือยัง ทำให้ไม่สามารถ switch ไปเป็น Long Break ได้ถูกต้อง

**คำถาม 2.3 ถ้าต้องการให้ Pomodoro Count อัปเดต เมื่อจบแต่ละ Work phase จะแก้ไขฟังก์ชัน completePhase() ยังไง**

- ในโค้ดปัจจุบันมีการอัปเดตอยู่แล้วในส่วน `if (state.timeLeft <= 0)`:
  ```javascript
  if (state.isWorkPhase) {
    state.completedSessions++; // นี่คือจุดที่อัปเดต Count
    // ...
  }
  ```
  หากต้องการย้ายไปฟังก์ชันแยก (เช่น `completePhase`), ก็ให้ย้าย Logic นี้ไปไว้ในฟังก์ชันนั้นและเรียกใช้เมื่อหมดเวลา

---

## ส่วนที่ 3: Timer Logic

**คำถาม 3.1 อธิบายการทำงานของ setInterval() ในส่วน timer - จะเกิดอะไรขึ้นทุก 1 วินาที**

1.  ลดค่า `state.timeLeft` ลง 1
2.  ตรวจสอบว่า `timeLeft <= 0` หรือไม่ (ถ้าใช่ คือหมดเวลา ให้หยุด timer และสลับ phase)
3.  เรียก `updateDisplay()` เพื่อวาดหน้าจอใหม่ (อัปเดตตัวเลขเวลา และ Progress Bar)

**คำถาม 3.2 เหตุใดจึงต้องมี timerInterval เป็น global variable ถ้าไม่มี app จะเป็นยังไง**

- เพื่อให้ฟังก์ชันอื่นๆ เช่น `stopTimer` หรือ `resetTimer` สามารถเข้าถึง `intervalId` ได้ หากเป็น local variable ที่อยู่ใน `startTimer` ฟังก์ชันอื่นจะไม่สามารถสั่ง `clearInterval` ได้ ทำให้เราไม่สามารถหยุดหรือรีเซ็ตเวลาได้เลย

**คำถาม 3.3 ถ้าผู้ใช้คลิก “เริ่ม” 2 ครั้งติดต่อกัน จะเกิดอะไรขึ้น มีวิธีแก้หรือไม่**

- ในโค้ดปัจจุบัน (ฟังก์ชัน `startTimer`) มีการเช็ค `if (state.isRunning)` อยู่แล้ว
  - **ครั้งที่ 1:** `state.isRunning` เป็น false -> เข้า Loop `else` -> เริ่ม Timer
  - **ครั้งที่ 2:** `state.isRunning` เป็น true -> เข้า Loop `if` -> หยุด Timer (Pause)
  - **สรุป:** ปุ่มทำหน้าที่เป็น Toggle (Start/Pause) อยู่แล้ว จึงไม่มีปัญหาเรื่องกดซ้ำแล้ว Timer วิ่งซ้อนกัน

---

## ส่วนที่ 4: DOM & UI

**คำถาม 4.1 ฟังก์ชัน updateDisplay() ทำอะไร ต้องเรียกจากที่ไหนบ้าง**

- หน้าที่คือ "Sync State สู่ UI" (เอาค่าจากตัวแปรไปโชว์บนหน้าจอ)
- **เรียกจาก:**
  1.  ทุกๆ 1 วินาที ใน `setInterval`
  2.  ตอนกดปุ่ม Start/Pause/Reset
  3.  ตอนเปลี่ยนค่า Setting (Input Change)
  4.  ตอนโหลดหน้าเว็บครั้งแรก

**คำถาม 4.2 formatTime() ใช้ padding ด้วย padStart(2, "0") เพื่ออะไร ถ้าไม่มี timer จะแสดง 5:3 แทน 05:03 ได้หรือไม่**

- เพื่อความสวยงามและถูกต้องตามรูปแบบนาฬิกาดิจิทัล
  - ถ้าไม่มี: 5 นาที 3 วินาที จะแสดงเป็น "5:3" ซึ่งดูไม่เป็นมืออาชีพและอ่านยาก
  - มี `padStart`: จะแสดงเป็น "05:03"

**คำถาม 4.3 Progress bar คำนวณเปอร์เซ็นต์ยังไง เขียนสูตรออกมา**

- **คำตอบ:**
  $$ \text{Progress \%} = \left( \frac{\text{Total Time} - \text{Time Left}}{\text{Total Time}} \right) \times 100 $$
  - โค้ด: `const progress = ((state.totalTime - state.timeLeft) / state.totalTime) * 100;`

---

## ส่วนที่ 5: Events & Controls

**คำถาม 5.1 ปุ่มควบคุมมีอะไรบ้าง แต่ละปุ่มเรียกฟังก์ชันไหน**

- **Start/Pause Button:** เรียก `startTimer()` (ซึ่งทำหน้าที่ Toggle Start/Stop)
- **Reset Button:** เรียก `resetTimer()`
- **Settings Input:** เรียก Event Listener `change` เพื่ออัปเดต `state.workDuration`/`state.breakDuration`

**คำถาม 5.2 ทำไม Pause ต้องหยุด timer ด้วย clearInterval() หากไม่ทำจะเกิดอะไรขึ้น**

- หากไม่ `clearInterval`, ฟังก์ชัน setInterval จะยังคงทำงานต่อไปใน Background (เวลาจะลดลงเรื่อยๆ และ UI จะอัปเดตเรื่อยๆ) ทำให้สถานะ Pause ไม่มีความหมาย และอาจเกิดการทำงานซ้อนกัน (Race Condition) หากกด Start ใหม่อีกครั้ง

**คำถาม 5.3 Reset button ควรตั้งค่ากลับเป็นอะไร**

- `state.isRunning = false` (หยุดเดิน)
- `state.isWorkPhase = true` (กลับมาเริ่มที่โหมดทำงาน)
- `state.currentSession = 1` (เริ่มนับรอบใหม่)
- `state.timeLeft` = ค่าเริ่มต้นของ Work Duration
- **ไม่จำเป็นต้อง** ลบ Stats (Completed Sessions) เว้นแต่จะเป็น Hard Reset

---

## ส่วนที่ 6: Notifications & Sound

**คำถาม 6.1 ฟังก์ชัน playSound() ใช้เทคนิคอะไรในการสร้างเสียง**

- ใช้ **Web Audio API** (`AudioContext`, `OscillatorNode`, `GainNode`) สร้างคลื่นเสียง Sine Wave ขึ้นมาโดยตรงจาก Code ไม่ได้ใช้ไฟล์ mp3

**คำถาม 6.2 ทำไม notification ควร work/break ต่างกันอย่างไร เสียง alarm ที่ดีควรเป็นยังไง**

- **ความต่าง:** เพื่อให้ผู้ใช้รู้ได้ทันทีด้วยการฟัง (Auditory Cue) ว่าจบช่วงไหนแล้ว เช่น เสียงจบ Work อาจจะสั้นกระชับ (เตือนให้หยุด) เสียงจบ Break อาจจะยาวกว่าหรือตื่นตัวกว่า (เตือนให้กลับมาทำงาน)
- **เสียงที่ดี:** ชัดเจนแต่ไม่ตกใจ (Startle) และไม่ควรยาวเกินไปจนน่ารำคาญ

**คำถาม 6.3 ถ้าต้องการเพิ่ม Desktop Notification ด้วย Browser Notification API จะแก้ไขฟังก์ชัน completePhase() ยังไง**

1.  ขอ Permission ก่อนด้วย `Notification.requestPermission()`
2.  ในจังหวะหมดเวลา ให้เรียก:
    ```javascript
    if (Notification.permission === "granted") {
      new Notification("หมดเวลา!", {
        body: state.isWorkPhase ? "พักผ่อนได้แล้ว" : "กลับมาทำงานต่อได้แล้ว",
        icon: "icon.png",
      });
    }
    ```

---

## ส่วนที่ 7: Progress Tracking & Stats

**คำถาม 7.1 Stats ต้องติดตามข้อมูลอะไร**

1.  **Pomodoros:** จำนวนรอบที่ทำสำเร็จ (Completed Sessions)
2.  **Total Focus Time:** เวลารวมทั้งหมดที่ใช้ในการทำงาน (Completed Sessions \* Work Duration) ซึ่งในโค้ดมีคำนวณไว้แล้ว

**คำถาม 7.2 ตำแหน่งที่ดีที่สุดในการอัปเดต stats คือที่ไหน**

- ใน Block เงื่อนไข **"เมื่อหมดเวลา" (`if (state.timeLeft <= 0)`)** และ **"เป็นช่วง Work Phase"**
  - เพราะเป็นจุดเดียวที่ยืนยันได้ว่าผู้ใช้ทำงานจนจบครบเวลาจริงๆ ไม่ใช่กด Reset กลางคัน

**คำถาม 7.3 วิธีการบันทึก stats ไว้ใน LocalStorage ได้อย่างไร**

```javascript
// บันทึก
localStorage.setItem(
  "pomodoroStats",
  JSON.stringify({
    completed: state.completedSessions,
  }),
);

// โหลดตอนเปิดเว็บ
const saved = JSON.parse(localStorage.getItem("pomodoroStats"));
if (saved) state.completedSessions = saved.completed;
```

---

## ส่วนที่ 8: Bug Detection

**คำถาม 8.1 ถ้า timer กำลังเดินอยู่ แล้วผู้ใช้เปิด DevTools ขนาดใหญ่ timer จะยังคงเดินต่อหรือไม่**

- เดินต่อ แต่ Browser อาจจะลดความสำคัญของ Thread (Throttling) หาก Tab นั้นไม่ได้ Active หรือถูกบังมิด ทำให้เวลาอาจจะเดินช้ากว่าความเป็นจริงเล็กน้อยในบาง Browser

**คำถาม 8.2 ถ้า completePhase() เรียก ในขณะที่ timer ยังวิ่งอยู่ จะเกิด memory leak ได้หรือไม่**

- ไม่เกิด Memory Leak โดยตรงจากฟังก์ชันนี้ แต่ถ้ามีการสร้าง DOM Element (Notification) แล้วไม่ลบออก (เช่น ลืม `notification.remove()`) ก็จะเกิด DOM Leak ได้ (ในโค้ดปัจจุบันมีการสั่ง remove ใน setTimeout 3000ms แล้ว จึงปลอดภัยระดับหนึ่ง)

**คำถาม 8.3 ใน mobile ถ้าผู้ใช้ล็อก screen ขณะ timer เดิน timer จะหยุดหรือยังคงเดิน วิธีแก้คืออะไร**

- **ปัญหา:** Browser ในมือถือมักจะหยุด Pause JavaScript execution เมื่อปิดหน้าจอ ทำให้เวลานับจังหวะ `setInterval` หยุดทำงาน เมื่อเปิดมาเวลาจะเท่าเดิม (ไม่ลดลงตามจริง)
- **วิธีแก้:** แทนที่จะนับถอยหลังทีละ 1, ให้บันทึก **Timestamp เป้าหมาย (EndTime)** ไว้ตอนเริ่ม Start
  - `endTime = Date.now() + (state.timeLeft * 1000)`
  - ใน Loop ให้คำนวณหาความต่าง: `timeLeft = Math.round((endTime - Date.now()) / 1000)`
  - วิธีนี้ต่อให้ปิดหน้าจอ เวลาจะยังคงถูกคำนวณตามเวลาจริงของโลก (Wall Clock Time)

---

## ส่วนที่ 9: Architecture & Code Quality

**คำถาม 9.1 ถ้าต้องการแยก Timer logic ออกจาก UI ควรสร้าง class อย่างไร**

- สร้าง Class `PomodoroTimer` ที่จัดการเฉพาะ Logic ตัวเลขและ State โดยมี Methods: `start()`, `pause()`, `reset()`, `tick()` และใช้ Callback หรือ Custom Event เพื่อส่งค่า `timeLeft` กลับมาให้ UI อัปเดต

**คำถาม 9.2 Functions ที่มีมากควรจัดไว้ใน object เพื่อจัดการได้ดีขึ้นหรือไม่**

- ใช่ ควรจัดกลุ่มเป็น Module หรือ Object เช่น:
  - `TimerManager`: จัดการ Start/Stop/Interval
  - `UIManager`: จัดการ DOM update/Show Notification
  - `SoundManager`: จัดการ Audio Context
  - จะทำให้อ่านโค้ดง่ายขึ้น (Readable) และแก้ไขง่าย (Maintainable)

**คำถาม 9.3 Code reusability - ส่วนไหนของโค้ดสามารถทำให้เป็น utility functions ได้**

1.  `formatTime(seconds)`: ใช้แปลงเวลาได้ทุกโปรแกรม
2.  `playSound(freq, type)`: รับพารามิเตอร์ความถี่และประเภทเสียง เพื่อใช้ซ้ำในโปรแกรมอื่น
3.  `padZero(num)`: ฟังก์ชันเติมเลข 0 หน้าหลัก

---

## ส่วนที่ 10: Enhancements

**คำถาม 10.1 วิธีเพิ่ม Dark Mode ควรแก้ไข CSS/JS ส่วนไหนบ้าง**

- **JS:** เพิ่มปุ่ม Toggle, สั่ง `document.body.classList.toggle('dark-mode')`
- **CSS:** กำหนด Variable สี (CSS Custom Properties) ใน `:root` และ override ใน `.dark-mode`
  ```css
  :root {
    --bg-color: #eee;
    --text-color: #333;
  }
  .dark-mode {
    --bg-color: #222;
    --text-color: #fff;
  }
  body {
    background: var(--bg-color);
    color: var(--text-color);
  }
  ```

**คำถาม 10.2 วิธีบันทึกประวัติการใช้งาน (session history) คืออะไร**

- สร้าง Array ใหม่ใน State, ทุกครั้งที่จบ Timer ให้ push object ข้อมูลลงไป:
  ```javascript
  state.history.push({
    timestamp: new Date().toISOString(),
    duration: state.workDuration,
    type: "WORK",
  });
  ```

**คำถาม 10.3 วิธีเพิ่ม Keyboard Shortcuts (Space = Start/Pause, R = Reset) ควรใช้ event ไหน**

- ใช้ `document.addEventListener('keydown', (e) => { ... })`
  - ตรวจสอบ `e.code`:
  - `if (e.code === 'Space') startBtn.click();`
  - `if (e.key === 'r') resetBtn.click();`
