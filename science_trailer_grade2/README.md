# חִידָה בַּמִּדְבָּר — סרטון מדעים לכיתה ב׳

סרטון של 86 שניות (1920×1080, 30fps) על שאלה אחת: איך חולדת הקנגורו חיה במדבר בלי לשתות?
סצנות תלת־ממד (three.js), קריינות עברית, כלי נגינה דגומים. כל מילה על המסך מנוקדת.

| זמן | סצנה | מה הילדים עושים |
|---|---|---|
| 0:00 | לילה במדבר, כותרת | מתמקדים |
| 0:08 | "מי זאת?" חולדת הקנגורו, זנב | מסתכלים ומתארים |
| 0:17 | "איך היא חיה בלי לשתות?" | משערים. שלושה כוכבים מסמנים זמן חשיבה |
| 0:29 | זרעים ← מים | בודקים את ההשערה |
| 0:40 | גמל, דג, דוב הקוטב | משווים |
| 1:03 | מים, אוכל, אוויר. לכל אחד דרך משלו | מכלילים |
| 1:13 | "מה אתם רוצים לשאול?" | שואלים |

## הרצה

```bash
npm i && pip install numpy scipy scikit-image mido
apt-get install -y ffmpeg fluidsynth fluid-soundfont-gm
python3 sculpt.py        # build/meshes.js   פיסול בעלי החיים
node render.cjs          # build/silent.mp4  (node render.cjs 3,4 לרינדור חוזר של מקטעים)
python3 soundtrack.py    # build/mix.wav     מוזיקה, אפקטים, קריינות ומדידת בהירות
ffmpeg -i build/silent.mp4 -i build/mix.wav -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p \
       -c:a aac -b:a 192k -movflags +faststart -shortest ../science_trailer_grade2.mp4
```

`shot.cjs` מצפה ל־Playwright ב־`/opt/node-tools`; במחשב אחר יש לעדכן את הנתיב.

## קבצים

`kit.js` חומרים, פרווה, תאורה · `animals.js` בעלי החיים · `scenes.js` הסצנות · `film.js` ציר הזמן והכיתוב ·
`audio/` קריינות ואפקטים (ElevenLabs, קול Tamar)

הכיתוב מצויר ב־HTML ולא ב־Pillow, כי מיקום סימני ניקוד דורש מנוע עיצוב טקסט מלא.
תזמון המילים ב־`film.js` וב־`soundtrack.py` נגזר מאותה טבלת `VO`; משנים בשניהם יחד.
