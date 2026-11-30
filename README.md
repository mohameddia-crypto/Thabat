# ثبات — Thabat

تطبيق ويب (PWA) عربي لمتابعة العبادات اليومية: الصلوات المفروضة، السنن الرواتب والنوافل، الأذكار اليومية بعدّاد، الصيام، سنن الجمعة، وِرد القرآن، والقضاء — مع سجل شهري وسنوي ومقارنات بين الفترات.

- كل فضيلة معروضة مع مصدرها (الصحيحان والسنن، الصحيح والحسن فقط).
- يعمل دون اتصال، والبيانات تبقى على جهاز المستخدم فقط.
- مواقيت الصلاة تُحسب على الجهاز.

التشغيل: ملفات ثابتة، تُستضاف على أي خادم ثابت (مثل GitHub Pages).

## Optional closed-app prayer reminders
Serve the app over HTTPS. Run reminder-server on an always-on host with Node 22.13+ and persistent disk. In that directory run npm install and npx web-push generate-vapid-keys once. Keep the private key on the server. Set PUBLIC_KEY, PRIVATE_KEY, CONTACT (mailto: address), ORIGIN (exact HTTPS site origin, no trailing slash), and DB_PATH (persistent SQLite file outside the public web root). Run npm start under a process supervisor. Reverse proxy the app-relative api/reminders route to http://127.0.0.1:8787/api/reminders and rate-limit that route. Serve only the frontend files publicly. Static hosting alone supports foreground alerts.
Users select a city and enable closed-app alerts in Settings. On iPhone/iPad install to the Home Screen first. The device sends a push subscription and a rolling 35-day timetable, refreshed on opening. Reopen after travel or time-zone changes. No worship history or coordinates are uploaded. Delivery needs internet and OS permission. Verify delivery on each target phone by closing the app before a scheduled prayer. Keep the same site origin and path when upgrading to retain existing local records.
