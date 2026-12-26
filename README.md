# Devlok Hospital website — setup (aasaan bhasha mein)

Is folder mein 2 page hain:
- **index.html** — public website: doctors, photos, address, phone, **appointment booking** (10 baje se 7 baje tak) aur **pharmacy ki dawai list**
- **admin.html** — sirf hospital manager ke liye: password + **Google Authenticator** login, **Dev** (AI helper: follow-up list + chat) aur **Pharmacy stock**

**Dev aur Admin alag hain:** Dev ek AI bot hai (Google Gemini). Wo enquiries padhta hai aur decision aur message ka draft banata hai. Admin (hospital manager) password aur Google Authenticator co## Step 1 — Firebase project banao (database + Authenticator login)
1. https://console.firebase.google.com par **hospitaldevlok@gmail.com** se login karein, phir **Add project** dabayein. Naam rakhein: `devlok-hospital`.
2. **Build > Authentication > Get started > Sign-in method > Email/Password** ko Enable karein.
3. **Authentication > Users > Add user**: email `hospitaldevlok@gmail.com` daalein aur ek mazboot password rakhein (sirf manager ko pata ho).
4. **Authentication > Settings** mein **"Upgrade to Firebase Authentication with Identity Platform"** dabayein. Authenticator (TOTP) iske bina nahi chalta.
5. **Authenticator (TOTP) chalu karein** (ek baar ka kaam). Google Cloud Shell (console.cloud.google.com par upar ">_" icon) kholein aur ye command chalayein, `PROJECT_ID` ki jagah apna project ID likh kar:
```
curl -X PATCH "https://identitytoolkit.googleapis.com/admin/v2/projects/PROJECT_ID/config?updateMask=mfa" \
  -H "Authorization: Bearer $(gcloud auth print-access-token)" \
  -H "Content-Type: application/json" -H "X-Goog-User-Project: PROJECT_ID" \
  -d '{"mfa":{"providerConfigs":[{"state":"ENABLED","totpProviderConfig":{"adjacentIntervals":5}}]}}'
```
6. **Authentication > Settings > Authorized domains** mein `hospitaldevlok.in` add karein.
7. **Build > Firestore Database > Create database** dabayein, location `asia-south1 (Mumbai)` chunein.
8. Firestore > **Rules** tab mein `firestore.rules` file ka poora text paste karke **Publish** karein.
9. **Project settings (⚙) > Your apps > Web (</>)** se ek app banayein. Jo `firebaseConfig` dikhega, uski values **firebase-config.js** mein paste karein.

### Pehli baar login
1. admin.html kholein aur password daalein.
2. Email verify karne ka link aayega. Use kholkar verify karein, phir dobara login karein.
3. Ek QR code dikhega. Phone ke **Google Authenticator** app mein "+" dabayein, phir "Scan a QR code" se use scan karein, aur app ka 6 digit code likhein.
4. Iske baad har login par password aur app ka code lagega.
5. Phone kho jaye to Firebase Console > Authentication > Users mein admin user ka MFA hata kar dobara jodein.

firebaseConfig` dikhega, uski values **firebase-config.js** mein paste karein.

## Step 1.5 — Appointment booking ko Google Sheet se jodo
Patient jo bhi appointment book karega, uski details apne aap aapki **"Devlok Hospital"** Google Sheet ke **"Appointments"** tab mein aa jayengi.
1. Drive mein "Devlok Hospital" sheet kholein, phir **Extensions > Apps Script** chunein.
2. **google-sheet-script.gs** ka poora code wahan paste karke Save karein. File ke upar wale comment mein saare steps likhe hain.
3. **Deploy > New deployment > Web app** chunein. "Execute as" mein **Me** aur "Who has access" mein **Anyone** rakhein, phir **Deploy** dabayein.
4. Jo **Web app URL** mile, use `firebase-config.js` mein `BOOKING_SCRIPT_URL` mein daalein. Sheet ka link `SHEET_URL` mein daalein.
5. Slot: subah 10:00 se shaam 6:30 tak, har 30 minute (aakhri slot 7 baje khatam hota hai). Ek doctor ka ek slot ek hi patient book kar sakta hai.
6. Appointment cancel karna ho to sheet mein us row ka **Status** "Cancelled" kar dein. Wo slot website par phir se khaali dikhne lagega.

## Step 2 — Gemini API key (Dev ke liye)
1. https://aistudio.google.com/apikey par jaakar **Create API key** dabayein (free tier).
2. Website par admin login karein, **Settings** kholein, key paste karein, phir **Save** aur **Test** dabayein.
3. Key **chat mein ya kisi ko na bhejein.** Wo sirf us computer ke browser mein save hoti hai.
4. Suraksha ke liye Google Cloud Console > APIs & Services > Credentials mein key ko **Website restriction: `hospitaldevlok.in/*`** par set karein.

## Step 3 — Website live karo (hospitaldevlok.in)
Computer par Node.js install karke, is folder mein ye commands chalayein:
```
npm install -g firebase-tools
firebase login
firebase use --add      (devlok-hospital chunein)
firebase deploy
```
Phir Firebase Console > **Hosting > Add custom domain** mein `hospitaldevlok.in` daalein. Jo DNS records dikhein, unhe apne domain provider (jahan se domain liya hai) mein daal dein.

## Roz ka kaam
- **Dev se baat:** Dev tab mein "Dev se baat karo" box mein seedhe poochiye, jaise "aaj kisko call karna hai?" ya "kaun si dawai khatam ho rahi hai?". Dev sirf data padhta hai, kuch bhejta ya badalta nahi.
- **Dev follow-up:** CSV upload karein, phir "Dev, aaj ki list check karo" dabayein. Har message ko Approve karein, Copy karein, apne phone se bhejein aur "Bhej diya" dabayein.
- **Pharmacy:** har hafte **"Is hafte ka stock update"** mein ginti likhein. Kam stock aur paas aati expiry apne aap laal dikhti hai. "Dev se stock report" se reorder list mil jaati hai.
- **Pharmacy website list:** jo bhi dawai aap add ya update karte ho, wo website ki list mein apne aap aa jaati hai. Purani dawaiyon ke liye ek baar **"Website ki list update karo"** dabayein.
- **Download:** "Updated sheet download" aur "Stock CSV download" se Excel ya Google Sheet mein khol sakte hain.

## Badalna ho to
- OPD timing: `index.html` ke neeche `OPD_TIMING=""` mein likhein.
- Admin number: `firebase-config.js` **aur** `firestore.rules`, dono mein badlein.
