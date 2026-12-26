// Firebase Console > Project settings > Your apps > Web app > "SDK setup and configuration" (Config)
// Wahan se ye values copy karke yahan paste karein. (Ye values secret nahi hoti, website mein rehti hi hain.)
export const firebaseConfig = {
  apiKey: "PASTE_HERE",
  authDomain: "PASTE_HERE.firebaseapp.com",
  projectId: "PASTE_HERE",
  storageBucket: "PASTE_HERE.appspot.com",
  messagingSenderId: "PASTE_HERE",
  appId: "PASTE_HERE"
};

// Sirf isi email wala account admin login kar payega (password + Google Authenticator code).
// Badalna ho to yahan AUR firestore.rules dono mein badlein.
export const ADMIN_EMAIL = "hospitaldevlok@gmail.com";

// Appointment booking: google-sheet-script.gs ko Apps Script mein deploy karke jo "Web app URL" mile, wo yahan daalein.
export const BOOKING_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwnqQGCQyL9Slpf_q4Q8h_iDTsiWPNawbk5kgkWmB-l8ejvrDweLZd5kiToDGL6PeXN/exec";

// "Devlok Hospital" Google Sheet ka link (admin page par "Appointments sheet kholo" button ke liye).
export const SHEET_URL = "https://docs.google.com/spreadsheets/d/1QlXvQYF6cauZ-Zb_i4_MVBh7KqlJybbUZFE7BWoGIyU/edit";
