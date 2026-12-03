# ثبات — Thabat

تطبيق ويب (PWA) عربي لمتابعة العبادات اليومية: الصلوات المفروضة، السنن الرواتب والنوافل، الأذكار اليومية بعدّاد، الصيام، سنن الجمعة، وِرد القرآن، والقضاء — مع سجل شهري وسنوي ومقارنات بين الفترات.

- كل فضيلة معروضة مع مصدرها (الصحيحان والسنن، الصحيح والحسن فقط).
- يعمل دون اتصال، والبيانات تبقى على جهاز المستخدم فقط.
- مواقيت الصلاة تُحسب على الجهاز.

التشغيل: ملفات ثابتة، تُستضاف على أي خادم ثابت (مثل GitHub Pages).

## Optional closed-app prayer reminders
Serve the app over HTTPS. Run reminder-server on an always-on host with Node 22.13+ and persistent disk. In that directory run npm install and npx web-push generate-vapid-keys once. Keep the private key on the server. Set PUBLIC_KEY, PRIVATE_KEY, CONTACT (mailto: address), ORIGIN (exact HTTPS site origin, no trailing slash), and DB_PATH (persistent SQLite file outside the public web root). Run npm start under a process supervisor. Reverse proxy the app-relative api/reminders route to http://127.0.0.1:8787/api/reminders and rate-limit that route. Serve only the frontend files publicly. Static hosting alone supports foreground alerts.
Users select a city and enable closed-app alerts in Settings. On iPhone/iPad install to the Home Screen first. The device sends a push subscription and a rolling 35-day timetable, refreshed on opening. Reopen after travel or time-zone changes. No worship history or coordinates are uploaded. Delivery needs internet and OS permission. Verify delivery on each target phone by closing the app before a scheduled prayer. Keep the same site origin and path when upgrading to retain existing local records.

### Version 1.3
The garden counter and the illustrated Arabic names cards are in الأذكار. The cards use a widely circulated enumeration. Scholars differ on the enumeration. The explanations are brief Arabic paraphrases.
Set the preparation interval in settings (0–60 minutes). Android uses separate system notification channels for preparation and Adhan, subject to device notification settings. The Android prayer channel includes Beautiful adhan (CC0), https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg . The preparation sound says اقترب موعد الصلاة. Calendar exports include a second display alarm when enabled. iPhone Calendar controls the sound.

### Version 1.4
Per-phrase garden counters retain the previous Subhan Allah count. Both Android Adhan recordings have CC0 dedications: Beautiful adhan and Muslim calling to prayer (https://commons.wikimedia.org/wiki/File:Muslim_calling_to_prayer.ogg). The local preparation message uses the Arabic Kareem voice synthesized with Piper. Prayer selection applies to both notifications and exported calendar events. Re-export after changing the selection. Morning and evening additions follow Hisn al-Muslim chapter 27, including the counts and time variants in the supplied edition.
