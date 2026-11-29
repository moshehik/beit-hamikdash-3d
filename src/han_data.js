/* ===== חנוכה: נתונים משותפים טהורים (בלי three.js ובלי DOM) =====
   מצבי המקדש T0..T8 (docs/chanukah-plan.md סעיף 6) ומקום הפרצות בסורג. טקסטי הסיורים עצמם בקבצים src/svc/chanukah-*.js.
   ב<עמ'> = "ימי החנוכה בהלכה ובאגדה"; ח.. / י.. = קודי docs/chanukah/sources.md. */
const HAN_NOTE='צורת הבית בימים ההם אינה ידועה לנו';
const HAN_ASK='לפי החוברת "ימי החנוכה בהלכה ובאגדה"; למעשה יש לשאול רב';

/* המראה הרגיל של הדגם – אליו חוזרים ביציאה מהסיור */
const HAN_DEFAULT={soreg:'whole',altar:'normal',fire:1,ash:1,menorah:'gold',table:1,goldAlt:1,parochet:1,doors:'normal',ruin:0,stones:0,flask:0,hour:10.5};
const T6_ST={soreg:'broken',altar:'normal',fire:1,ash:0,menorah:'spits',table:1,goldAlt:1,parochet:1,doors:'normal',ruin:0,stones:1};
const T4_ST={soreg:'broken',altar:'covered',fire:0,ash:0,menorah:'none',table:0,goldAlt:0,parochet:0};
/* period = בורר התקופות הקיים (0 פרס, 1 אלכסנדר, 2 תלמי, 3 סלווקי: החקרא מוצגת; בכולן מוסתרים הסטווים, אנטוניה והעיר העליונה ההרודיאנית) */
const HAN_ERAS={
 T0:{name:'סוף ימי פרס ואלכסנדר מוקדון',period:1,st:{}},
 T1:{name:'שלטון תלמי',period:2,st:{}},
 T2:{name:'המעבר לשלטון סוריה',period:2,st:{}},
 T3:{name:'ימי המתייוונים',period:3,st:{}},
 T4:{name:'הגזירות וחילול המקדש',period:3,st:T4_ST},
 T5:{name:'הבית השומם',period:3,st:Object.assign({},T4_ST,{doors:'burnt',ruin:1})},
 T6:{name:'טיהור המקדש וחנוכת המזבח',period:3,st:T6_ST},
 T7:{name:'אחרי החנוכה',period:3,st:{ash:1,menorah:'spits',stones:1}},
 T8:{name:'ימי שמעון',period:3,st:{stones:1}}};

/* ערכים מותרים ב-state (נבדק ב-han-check) */
const HAN_VALUES={soreg:['whole','broken','breaking','fixing','fixed'],altar:['normal','covered','gone','build'],fire:[0,1],ash:[0,1],
 menorah:['gold','none','building','spits','lighting'],flask:[0,1],table:[0,1],goldAlt:[0,1],parochet:[0,1],doors:['normal','burnt'],ruin:[0,1],stones:[0,1,'filling']};

/* 13 פרצות בסורג: מול השערים (לפי החוברת, ב39). side = צלע הסורג; c = מרכז הפתח שמולו (x בצפון ובדרום, z במזרח).
   המשנה (ח10) לא אומרת היכן. בדגם 14 פתחים; הושמט אחד (בדרום, x≈3) – בחירה שלנו, משוער. */
const HAN_BREACH=[
 {side:'n',c:-165.8},{side:'n',c:-151},{side:'n',c:-121},{side:'n',c:-76},{side:'n',c:-35.5},{side:'n',c:-15.5},{side:'n',c:84.5},
 {side:'s',c:-116},{side:'s',c:-43},{side:'s',c:-27},{side:'s',c:-11},{side:'s',c:84.5},
 {side:'e',c:-57.5}];

const hanPeriod=step=>(HAN_ERAS[step.era]||HAN_ERAS.T6).period;
/* המצב המלא של שלב: ברירת המחדל ← המצב (era) ← שינויי השלב */
function hanState(step){const e=step&&HAN_ERAS[step.era];return Object.assign({},HAN_DEFAULT,e?e.st:null,step?step.state:null,step&&step.hour!=null?{hour:step.hour}:null)}
