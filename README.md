# בית המקדש השני – מודל תלת־ממדי (Beit HaMikdash 3D)

מודל תלת־ממדי אינטראקטיבי של בית המקדש השני לפי מסכת מידות, עם סיורי "סדרי העבודה" (תמיד של שחר, קטורת, הטבת נרות, עולות ומנחות) – הקראה בקול (Gemini TTS), מוזיקת רקע, מצלמה עוקבת אחרי הכהן, ודף כניסה.

## בנייה
```
node build.js                 # בונה ../beit-hamikdash-3d.html (+ עותק ל-Downloads של משה)
OUT=/path/t.html node build.js  # בנייה לקובץ אחר בלבד
```
הפלט הוא קובץ HTML יחיד (כ-6MB) שנפתח ישירות בדפדפן.

## מבנה
- `src/` – קוד המקור (app.js, people.js, services.js, ui.js, audio.js, template.html, svc/*.js = תסריטי הסיורים, story*.js = סיפורי ילדים)
- `audio/` + `src/narr.js` – הקראות (mp3 → data URI). הפקה: `node tools/narration.cjs` (נדרשים מפתחות GEMINI_API_KEYS; ר' HANDOFF)
- `assets/` – תמונות ספרייט ניסיוניות
- `lib/` – three.js, OrbitControls, נתוני גיאוגרפיה
- `HANDOFF_*.md`, `AGENT_BRIEF.md` – תיעוד ומצב עבודה

**שמע בנטפרי:** לפני שמוסיפים קריינות או כל קובץ שמע – לקרוא את `docs/audio-netfree.md` (מגישים כ-JSON base64 ← Blob, לא כקובץ mp3 ישיר).

## אתר חי בוורסל (19.11.2026)
כתובת: https://beit-hamikdash-model.vercel.app — פרויקט `beit-hamikdash-model` (צוות moshehiks-projects), מוגש מנאון (טבלה `temple_site_files` בנאון של print-center), בלי פריסה לכל עדכון.
- **עדכון האתר:** `cd site && node publish.mjs` (בונה, מוציא את ההקראות לקבצי mp3, דוחס, מעלה לנאון; מופיע חי תוך כדקה). `--no-build` מעלה את הקובץ האחרון שנבנה.
- `site/.env` = `DATABASE_URL` של הבעלים (להעלאה ולהגדרות), `site/.env.app` = משתמש `temple_site_app` שמוגדר בוורסל (קריאת הדגם + כתיבת לוגים בלבד), `site/.env.stats` = מפתח דף הסטטיסטיקות. שלושתם לא ב-git.
- פריסה נוספת בוורסל נחוצה רק אם משנים את `site/api/serve.js`, `vercel.json` או את הקבצים הסטטיים (ר' "קידום בגוגל" למטה; מ־1.12.2026 הטוקן שעובד הוא `.vercel-moshehiks-token`): מ-PowerShell עם `NODE_OPTIONS=--require C:/Users/moshe/hostshim.js` ואז `npx vercel deploy --prod --yes --archive=tgz --token <.vercel-token-new> --scope moshehiks-projects` מתיקיית `site`.
- **דפי פריסה/סקיצה חיצוניים (23.11.2026, כמו `/x/` ב-print-center):** `cd site && node publish-page.mjs sketch/<קובץ>.html --name <שם>` מעלה דף HTML עצמאי לנאון (`x/<שם>-<קוד>.html`) ומדפיס קישור פרטי, חי תוך כדקה, בלי build ובלי פריסה. `--list` מציג, `--delete <שם>` מוחק. הקישור בלתי־ניחוש (קוד מ-HMAC של `DATABASE_URL`, קבוע לאותו שם) ובדף מוזרק `noindex`. `publish.mjs` לא מוחק `x/*`. תבנית: `site/sketch/_template.html`.
- **תצוגה מקדימה של כל האתר בלי לגעת בחי:** `BH_CHUNKS=<קובץ.json> CHUNKS_OUT=<אותו קובץ> node build.js` (מתוך worktree של ענף) ואז `cd site && BH_CHUNKS=<קובץ.json> node publish.mjs --no-build --preview <שם>` – מעלה עותק פרטי ב-`x/<שם>-<קוד>.html` (בלי tracker, noindex, בלי ניקוי קבצים). `node publish-page.mjs --list` מדפיס את הקישור.
- הצ'אט עם הדמויות פונה ל-print-center; המקור הזה מאושר ב-`EXTRA_ALLOWED_ORIGINS` ב-`lib/templeChat.js` שם.

## קידום בגוגל (SEO), מטמון ועומס על המסד (1.12.2026)
- **קבצים סטטיים ב-`site/`** (מוגשים מוורסל ולא מהמסד, מתעדכנים **רק בפריסה**, לא ב-`publish.mjs`): `robots.txt`, `sitemap.xml`, `googlef991a78cccabd2a3.html`, `favicon.ico`, `icon-192.png`, `og.png`.
- **אימות Search Console:** קובץ `google<קוד>.html` בתיקיית `site/`, ובו שורה אחת `google-site-verification: google<קוד>.html`, ואז פריסה ובדיקה שהכתובת מחזירה 200. **לא למחוק את הקובץ** אחרי האימות. חשבון נוסף = קובץ נוסף.
- **תגיות הדף** (תיאור, Open Graph, נתונים מובנים): `site/seo-head.html`. **טקסט למי שבלי JavaScript:** `site/seo-body.html`. שניהם נכנסים לדף ב-`publish.mjs` (לא בתצוגות מקדימות). מעדכנים כשנוסף או מוסר סיור, יחד עם `lastmod` ב-`sitemap.xml`.
- **מטמון קצה:** `api/serve.js` שולח `s-maxage` לכל קובץ שאינו HTML (שמם כולל טביעת תוכן), כך שוורסל מגיש אותם בלי לגשת למסד. **אין להסיר:** בלי זה כל מבקר חדש מושך כ-5MB מהמסד, שמשמש גם מערכת אחרת. כל קובץ חדש שאינו HTML חייב טביעת תוכן בשם.
- `.vercelignore` משאיר במחשב את קובצי ה-`.env` ואת כלי הבנייה והפרסום.
- **פריסה:** מתיקיית `site`, ב-PowerShell: `$env:NODE_OPTIONS='--require C:/Users/moshe/hostshim.js'; npx vercel deploy --prod --yes --archive=tgz --token (Get-Content C:/Users/moshe/.vercel-moshehiks-token -Raw).Trim() --scope moshehiks-projects`. חזרה אחורה: `npx vercel rollback <כתובת הפריסה הקודמת>` או Instant Rollback בלוח הבקרה.

### לוגים וסטטיסטיקות (19.11.2026)
- `site/tracker.js` מוזרק לאתר החי רק ע"י `publish.mjs` (לא נכנס לקובץ המקומי/להורדות). שולח: תחילת ביקור (מכשיר, גודל מסך, הפניה, WebGL), זמן פעיל, איזה מסך/סיור פתוח וכמה זמן, שימוש בצ'אט (סטטוס וזמן בלבד, **לא התוכן**), תקלות JS ומשאבים שנכשלו.
- `site/api/log.js` שומר בנאון: `temple_site_sessions` (ביקור: IP, מדינה/עיר, דפדפן, זמן פעיל) ו-`temple_site_events`. הגבלות קצב ותקרה יומית, שמירה 90 יום.
- דף הצפייה: `/stats` (מפתח ב-`site/.env.stats`; הכניסה הראשונה `/stats?k=<מפתח>` שומרת עוגייה). אפשר לבחור 24 שעות/7/30/90 ימים, להוריד CSV, ולהציג גם בוטים.
- כדי שביקורים שלך לא ייספרו: לפתוח את האתר פעם אחת עם `?notrack=1` (ביטול: `?notrack=0`).
- הקמת הטבלאות/המשתמש (חד-פעמי, כבר בוצע): `node setup-db.mjs`.

### עדכון 20.11.2026
- **שעון (במצב ילדים):** לחיצה על השעון העגול פותחת חלונית צפה מחוברת אליו: בחירת שעה (מחוון, שעות מהירות, שעה קדימה/אחורה) ומהירות הזמן (עצור, איטי, רגיל, מהיר, מהיר מאוד). גרירה סביב השעון עדיין מסובבת את הזמן. בקוד: kidui.js (בלוק "חלונית שעה ומהירות") + LIFE.setHour ב-life.js.
- **סיורים:** מעבר למצב אחר (דף הבית, מפות, שבטים, טיול ברגל) עוצר את הסיור וההקראה (stopTour ב-ui.js); מקשי מדיה במקלדת/אוזניות מחוברים לסיור (Media Session ב-audio.js: הפעל/השהה/הקודם/הבא); כפתור "💬 כיתוב" מזער את כיתוב הסיור; אם מזיזים את המצלמה בסיור במצב עוקב – מבט חופשי, ואחרי 4 שניות חזרה מונפשת אל הכהן (כפתור "חוזרים אל הכהן" לחזרה מיידית).
- **טיול ברגל:** לחיצה על נקודה בקרקע – ההליכה אליה (נעצרת לפני מכשול, מקשי ההליכה מבטלים); בקוד clickWalk ב-ui.js.
- **ירושלים החיה (src/jerusalem2.js):** רחובות ושבילים (STREETS ב-jerusalem.js), בתים עם דלתות, חלונות, משקופים וכרכוב, חומה עם חומות־שן ושערים פתוחים (GATES), שווקים ודוכנים, 12 עמדות בעלי מקצוע (נפח, קדר, נגר, אורג, צבע, אופה, טבח, חייט, לבלר, רופא, צורף, מלמד תינוקות), עוברים ושבים וחמורים עמוסים, מחנה מצורעים מחוץ לעיר, בורסקי בצד מזרח, בית הדשן מחוץ לעיר וכהנים שמוציאים דשן בפסכתר. כל המקומות הם הערכה; מקורות מפורטים בראש הקובץ (מהזיכרון, לא נבדקו ב-Sefaria).

### איקוני חימר ייעודיים (20.11.2026)
כל האימוג'י בדגם הוחלפו באיקוני חימר ייעודיים (175 איקונים): 66 סמלי פעולה מעל הכהן בסיורים (+7 כינויים), 6 איקוני סיורים, כ-100 איקונים לאימוג'י (שעון, בקרים, מפות, שבטים, ימים, כפתורים). הכול נוצר בגמיני מרינדורי הדגם לפי ICONS_RULE.md (המזבח – רינדור `altar` + `altar-top`), נארז ב-`src/ui_icons2.js`, ומוחלף בזמן ריצה ע"י `EI` (`src/emoji_icons.js`). הפקה מחדש / הוספה: `tools/icons-catalog.cjs` → `node tools/icons-run.cjs <גיליון>` → `node tools/icons-map.cjs && python -I tools/pack-icons.py` → `node build.js`. פירוט ב-ICONS_RULE.md.
**ערבות המזבח בסוכות** (`src/sukkot_arava.js`): בבורר היום "סוכות" נוזקפות ערבות גבוהות 11 אמה בצדי המזבח וראשיהן כפופים פנימה אמה אחת (משנה סוכה ד:ה; סוכה מה ע"א).
