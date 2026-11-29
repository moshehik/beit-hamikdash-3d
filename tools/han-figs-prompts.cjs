// פרומפטים לדמויות ולאיקונים של סיורי חנוכה (אותו מנוע ואותה טכניקה כמו tools/people-prompts.json ו-tools/icons-catalog.cjs).
//   node tools/gen-han-figs.mjs <id>...   ->  assets/han-figs/raw/<id>.jpg   ->   python -I tools/pack-han-figs.py
const COMMON = 'Photorealistic character turnaround sheet for a historical documentary reconstruction of the land of Israel in the Hasmonean period (2nd century BCE), for a religious family and children audience. Real-looking living people photographed in a studio with soft neutral daylight, NOT illustrations, NOT cartoons, NOT 3D renders. Only men and boys, never a woman or a girl. Everyone is fully and very modestly clothed: closed neckline, long sleeves down to the wrists, garment reaching well below the knees. No weapons of any kind, empty hands. No idols, no religious emblems, no pictures or figures on clothing or armour. No text, no labels, no captions, no numbers, no watermark anywhere. The background is one flat, perfectly uniform, pure bright green (#00FF00) with no shadows, no floor, no gradient, and no green anywhere in the clothing.';
const QUAD = 'Layout: a grid of exactly TWO ROWS (an upper row and a lower row) and 4 columns = 8 figures. Each ROW is ONE single person shown 4 times, with the same face, the same body and exactly the same clothes and colours in every column. Column 1: front view, facing the camera, standing, arms relaxed at the sides. Column 2: exact side profile facing the RIGHT edge of the image, WALKING with a long stride, one foot far forward and the other far back. Column 3: exact side profile facing the RIGHT edge of the image, standing straight with both feet together side by side. Column 4: back view, the back to the camera, no face visible. The two rows are two different people. Wide empty green gaps between all figures, no figure touches another figure or the image edge, every figure is complete from the top of the head to the soles of the feet, all at the same scale.';
const PEYOT = 'Hair style of a boy or man: the hair on the head and at the back is cut very SHORT (the neck is clearly visible from behind, no long hair on the back or shoulders); only in front of each ear a narrow straight unbraided sidelock hangs down from the temple past the cheek.';
const REFNOTE = ' The attached picture is only an example of the side hair style in front of the ears: copy ONLY that hair style, not the faces or the clothing.';
const peyot = ['assets/han-figs/ref-peyot.jpg'];
const q = (who, refs) => ({ common: COMMON, refs: refs || [], prompt: QUAD + ' ' + who + (refs ? REFNOTE : '') });

const FIGS = {
  'boy-quad-a': q('Both are religious Jewish BOYS about 10 years old, child proportions. ' + PEYOT + ' A plain cloth cap on the head. Clothing: a long-sleeved wool tunic reaching to the shins, a cloth belt, white knotted fringes at the sides, simple sandals. Row 1: faded blue tunic, dark brown hair. Row 2: olive-ochre tunic, lighter brown hair.', peyot),
  'soldier-quad-a': q('Both are religious Jewish men, volunteer defenders from the villages of Judea (farmers). ' + PEYOT + ' Full beard. A cloth headcloth tied with a cord, worn in ALL four views. Clothing, identical in all four views: a rough long-sleeved wool tunic with a closed neckline reaching below the knees, a wide leather belt, a short wool cloak of the same colour on the shoulders, white knotted fringes, leather sandals with leg wraps. No armour, no white shawl. All figures perfectly sharp, no motion blur. Row 1: about 30 years old, olive-brown clothing. Row 2: about 45 years old, rust-brown clothing.', peyot),
  'soldier-quad-b': q('Both are religious Jewish men, leaders of village defenders of Judea. ' + PEYOT + ' Full beard. A cloth headcloth tied with a cord. Clothing: a long-sleeved wool tunic reaching below the knees, a wide leather belt, a plain leather vest, a short cloak, white knotted fringes, leather sandals with leg wraps. Row 1: about 40 years old, tall and strong, deep blue tunic and blue cloak. Row 2: about 35 years old, mustard-ochre tunic and brown cloak.', peyot),
  'greek-quad-a': q('Both are foreign Hellenistic-era soldiers (Seleucid army, 2nd century BCE), clean-shaven. Clothing: a plain smooth bronze helmet with a short red horsehair crest, a long-sleeved deep red tunic reaching well BELOW the knees to the middle of the shins, long dark brown trousers down to the ankles so that no bare leg shows anywhere, over the tunic a FLAT plain linen armour vest with a completely smooth surface (no moulded muscles, no body shapes), a leather belt, closed leather boots. No shield, no sword, no spear, empty hands. Row 1: about 25 years old. Row 2: about 40 years old, darker red tunic.'),
  'king-quad-a': q('Both are Hellenistic kings of the 2nd century BCE. Clothing: a crown that is a smooth plain gold band with only a few simple straight triangular points (absolutely no crosses, no fleur-de-lis, no ornaments, no jewels), an ankle-length long-sleeved royal robe with a plain woven gold border and closed neckline, a long cloak fastened with a small smooth plain gold button, a gold-coloured cloth belt, closed leather shoes. Row 1: about 40 years old, short brown beard, deep PURPLE robe with a crimson cloak. Row 2: about 45 years old, brown beard with some grey, CRIMSON red robe with a dark purple cloak.'),
  'official-quad-a': q('Both are court officials / noblemen of the Hellenistic period, clean-shaven. Clothing: an ankle-length long-sleeved fine wool robe with closed neckline, a broad woven belt, a draped mantle over one shoulder, closed leather shoes. Head: bare short hair with a thin plain cloth headband (no cap, no hat). No jewellery. Row 1: about 35 years old, plum-purple robe and mantle. Row 2: about 50 years old, dark teal-blue robe and mantle.'),
  'official-quad-b': q('Both are scholars / dignitaries of the Hellenistic period, clean-shaven or very short beard. Clothing: an ankle-length long-sleeved wool robe with closed neckline, a draped mantle, a cloth belt, closed leather shoes. Row 1: about 60 years old, white-cream robe and white mantle, grey hair. Row 2: about 40 years old, brown robe with a tan mantle.'),
  'messenger-quad-a': q('Both are royal couriers / messengers of the ancient Near East. Clothing: a long-sleeved tunic reaching below the knees, a short travel cloak, a leather belt with a small plain leather satchel on a strap across the chest, a headcloth band, sturdy closed leather boots. Short beard. Row 1: about 30 years old, dusty blue tunic and brown cloak. Row 2: about 40 years old, brown tunic and dusty blue cloak.'),
  'messenger-quad-b': q('Both are royal couriers / messengers of the ancient Near East. Clothing, IDENTICAL in all four views including the side views: a long-sleeved tunic reaching below the knees, a short travel cloak worn on the shoulders and clearly visible in EVERY view, a leather belt, a headcloth band, sturdy closed leather boots. Short beard. Row 1: about 30 years old, dusty blue tunic and brown cloak. Row 2: about 40 years old, brown tunic and dusty blue cloak.'),
};

// איקוני כרטיסי הסיור והשלבים: אותו סגנון בדיוק כמו tools/icon-sheet.cjs
const STYLE = "Shiny 3D claymation, Pixar-like children's app icons, vivid saturated colors, warm soft lighting, glossy, rounded chunky shapes, one consistent style across the whole sheet, in the same style as a cute golden menorah icon. Only men and boys may appear, never a woman or girl; everyone is fully and modestly dressed with long sleeves. No idols, no statues of people or animals, no blood, nobody is hurt, no weapon is pointed at or used on anyone.";
const LAYOUT = (n, rows, cols) => 'Create ONE single image containing a clean grid of exactly ' + n + ' separate stylized clay-like icons, arranged in ' + rows + ' rows and ' + cols + ' columns, in reading order (left to right, top to bottom). ' + STYLE + '\nLAYOUT RULES: every icon is an isolated object centered in its own cell, about 70 percent of the cell size, with a WIDE empty margin of at least 15 percent of the cell between icons so that nothing touches or overlaps. The ENTIRE background of the whole image is ONE SOLID PURE GREEN #00FF00 with no gradient, no vignette, no shadows on the ground, no cell borders, no frames. No text, no letters, no numbers, no captions anywhere. Do not use green or near-green colors inside the icons (draw leaves in olive-yellow or brown). Draw ONLY the object itself: no rounded-square tile, plate, circle, card or any background shape behind the object.\nThe icons, in order:\n';
const ref = (n) => 'assets/ui-refs/' + n + '.jpg';
const REFTXT = {
  styleref: 'shows FINISHED example icons of the exact target style (soft glossy claymation) that every new icon must match',
  heichal: 'is a render of the outside of the Temple sanctuary building (shape and colors only)',
  menorah: 'is a render of the inside of the sanctuary with the small golden seven-branched menorah (shape and colors only)',
  altar: 'is a render of the big white outdoor altar with its ramp (shape and colors only)',
  'altar-top': 'is the same altar seen from above',
};
const ALTAR = ' Wherever the big altar appears it must match the reference renders: a whitewashed WHITE stepped altar with a wide low lower block with a thin red line, a narrower upper block, a small horn at each top corner and a long white ramp; never brick, brown or red.';
const sheet = (refs, items) => {
  const cols = 4, rows = Math.ceil(items.length / cols);
  const head = 'The provided reference images: ' + refs.map((r, i) => 'image ' + (i + 1) + ' ' + REFTXT[r]).join('; ') + '. Use the renders as the EXACT reference for the shape and colors of the model objects that appear in the icons, but draw every icon in the cute claymation style of image 1. Do not make photorealistic images.' + (refs.includes('altar') ? ALTAR : '') + '\n\n';
  return { icons: true, cols, rows, keys: items.map((i) => i[0]), refs: refs.map(ref), common: head + LAYOUT(items.length, rows, cols), prompt: items.map((it, i) => (i + 1) + ') ' + it[1]).join('\n') };
};

// מפתח: svc_<מזהה> לכרטיס סיור; מפתח אחר = תגית השלב (tag) בדיוק כמו בקובץ הסיור; spare_* = ממלא תא (לא נארז)
const ICONS = {
  'ic-cards': sheet(['styleref', 'heichal', 'menorah'], [
    ['svc_chan-a-before', 'the tall white Temple sanctuary building from image 2 standing peacefully with a warm sun behind it and two small olive-yellow branches'],
    ['svc_chan-b-gzera', 'a royal decree: a half-rolled blank parchment scroll with a dark red wax seal and a dark grey storm cloud above it'],
    ['svc_chan-c-gvura', 'a round bronze and leather shield standing upright with a curved ram horn shofar resting in front of it'],
    ['svc_chanukah-taharah', 'the golden seven-branched menorah with seven bright flames, and a tiny sealed clay oil flask beside it'],
    ['svc_chan-e-after', 'a friendly cute grey elephant carrying a small wooden tower on its back over a red blanket, no riders'],
    ['svc_chan-f-mesirut', 'a small clay oil lamp with a bright warm flame sheltered inside a dark brown rocky cave opening'],
    ['svc_chan-g-sippurim', 'a thick open story book with completely blank cream pages and a few golden sparkles rising from it'],
    ['spare_flask', 'a small clay oil jug with a cord and a seal'],
  ]),
  'ic-a1': sheet(['styleref', 'heichal'], [
    ['🏛️ ארץ יוון', 'a small white marble columned portico on a rocky hill by a blue sea, with no statues'],
    ['🐎 אלכסנדר והסוס', 'a proud black horse with a simple red saddle cloth, rearing slightly, no rider'],
    ['🏙️ ירושלים', 'an ancient walled city of light stone houses on a hill, with the white sanctuary building of image 2 at the top'],
    ['⚔️ מסע אלכסנדר', 'a rolled-out blank parchment map with a red dotted route line and a bronze helmet standing on it'],
    ['🔥 הפגישה בהנץ', 'a rising sun over hills with two lit wooden torches in front of it'],
    ['📜 בהר הבית', 'an old closed parchment scroll with two wooden handles tied with a blue ribbon, in front of a low light stone wall'],
    ['🏛️ אלכסנדריה', 'a large elegant hall with rows of columns and a few small golden chairs'],
    ['📜 תרגום התורה', 'an open blank parchment scroll with a feather quill and a small clay ink pot'],
    ['🗺️ ארבע מלכויות', 'a blank parchment map divided into four areas of four different colors (red, blue, yellow, purple)'],
    ['💰 המוכס', 'an open brown leather money bag overflowing with plain gold coins next to a small balance scale'],
    ['✋ המלך נעצר', 'a raised open adult hand in a stop gesture, with a small golden crown tipping over beside it'],
    ['👑 שלטון סוריה', 'a golden royal crown resting on a red cushion'],
  ]),
  'ic-a2': sheet(['styleref', 'heichal', 'menorah'], [
    ['🕎 שמירת הבית', 'the golden seven-branched menorah standing in front of the white sanctuary building of image 2'],
    ['🪙 כהונה בכסף', 'a stack of plain silver coins next to a folded white priestly sash with red and blue threads'],
    ['⚠️ המלך חוזר', 'a golden royal crown under a small dark storm cloud with a yellow lightning bolt'],
    ['🏺 הכלים נלקחים', 'a rough brown sack holding golden cups and golden bowls, one golden cup lying beside it'],
    ['🧱 פרצות בסורג', 'a few broken wooden planks and splinters lying in a small heap'],
    ['📜 הגזירות', 'a royal decree: an open blank parchment with a dark red wax seal, hanging from a wooden post'],
    ['✨ קידוש השם', 'an elderly bearded Jewish man with a white headcloth and a long robe, standing tall and calm, surrounded by golden sparkles'],
    ['🌫️ הבית השומם', 'the white sanctuary building of image 2 in grey mist with dry brown weeds around it'],
    ['⛰️ יוצאים להרים', 'brown rocky mountains with a winding path and a wooden walking staff with a tied travel bundle'],
    ['🕯️ שבת במערה', 'two small clay oil lamps with warm flames inside a dark rocky cave'],
    ['🏘️ מודיעים', 'a small village of light stone houses with flat roofs and one olive-yellow tree'],
    ['📯 תקיעת שופר', 'a large curved ram horn shofar with golden sound waves coming out of it'],
  ]),
  'ic-c': sheet(['styleref', 'heichal'], [
    ['🫒 משיחת יהודה', 'a curved animal horn flask pouring golden olive oil, with two black olives beside it'],
    ['⚔️ ניצחון ראשון', 'a round shield and a sheathed sword leaning quietly against a rock with a small blank banner'],
    ['⛰️ מעלה בית חורון', 'a narrow steep mountain pass: a thin path climbing between two high brown cliffs'],
    ['👑 המלך לפרס', 'a golden chariot with two wheels and a golden crown placed on it, no people and no horses'],
    ['🙏 תפילה במצפה', 'three Jewish men seen from behind wearing white prayer shawls with dark stripes, standing together on a hilltop'],
    ['🔥 מחנה אמאוס', 'a few army tents at dusk with a large campfire'],
    ['🏹 קרב בית צור', 'a wooden bow and a leather quiver of arrows resting against a stone tower'],
    ['🏛️ המקדש השומם', 'the white sanctuary building of image 2 with dry brown weeds growing in front and a few fallen stones'],
    ['🛡️ משמר', 'a tall round shield standing next to a lit torch on a stone wall'],
    ['🪨 גניזת האבנים', 'a neat stack of large light stones placed carefully inside a small stone storeroom with an open arched doorway'],
    ['⛏️ אבנים שלמות', 'three large perfectly smooth white stones with a wooden basket, and no iron tools'],
    ['🕎 מנורה מברזל', 'a simple lamp stand made of seven thin straight dull grey metal rods (roasting spits) in a row on one base, each topped with a small flame'],
  ]),
  'ic-d': sheet(['styleref', 'altar', 'altar-top', 'menorah'], [
    ['🧱 בונים מזבח', 'the white altar and ramp of images 2 and 3 being built, with a trowel and a bucket of white plaster beside it'],
    ['🏺 הפך החתום', 'a small clay oil flask with a cord and a red wax seal, glowing softly'],
    ['🫒 שמן מאשר', 'an olive branch with black olives (leaves olive-yellow) and a clay jug filled with golden oil'],
    ['🔥 המנורה דולקת', 'the golden seven-branched menorah of image 4 with all seven flames burning brightly'],
    ['🎺 הלל והודאה', 'two silver trumpets crossed with golden music notes around them'],
    ['🧱 גודרים פרצות', 'a wooden mallet, a few new wooden planks and iron nails'],
    ['🚪 נר בפתח', 'an open wooden doorway in a stone wall with a small clay oil lamp burning beside the door post'],
    ['🕎 בבית הכנסת', 'a long stone shelf holding a straight row of eight small burning clay oil lamps plus one more lamp set higher'],
    ['🗺️ ארץ רחוקה', 'a blank parchment map with far brown mountains and a golden compass'],
    ['🐘 קרב הפילים', 'a cute grey elephant with a small wooden tower on its back, no riders'],
    ['🕊️ מצור ושלום', 'a white dove holding an olive branch (olive-yellow leaves) above a small stone city wall'],
    ['🎺 יום ניקנור', 'a silver trumpet with a festive bunch of colorful ribbons'],
  ]),
  'ic-e': sheet(['styleref'], [
    ['🧱 חומה מול החקרא', 'a new tall stone wall under construction with wooden scaffolding and a trowel'],
    ['⛏️ החקרא נסתרת', 'a pickaxe and a wooden basket full of stones next to a half-dug rocky mound'],
    ['🌿 שביתת סוכות', 'a small wooden sukkah booth covered with palm branches (palm leaves olive-yellow)'],
    ['⛵ שליחים לרומא', 'an ancient wooden sailing ship with a big plain cream sail on blue waves'],
    ['🕯️ נצח ישראל', 'a golden clay oil lamp with a tall bright flame above deep blue water'],
    ['🏰 החקרא', 'a small plain stone hill fortress with two square towers and a closed wooden gate'],
    ['spare_lamp', 'a small clay lamp'],
    ['spare_coin', 'a plain gold coin'],
  ]),
};
// תיקונים אחרי בדיקה בעין (צורת צלב, כיתוב, אנכרוניזם, נאמנות למזבח) + סיורים ו, ז. מפתח "<סיור>|<תגית>" = רק לסיור הזה.
const NOX = 'Draw ONLY the objects themselves with a transparent-keyable green around them: never a square tile, card, frame or sky background behind an icon. Never draw a cross shape, never two bars crossing each other, no letters and no emblems anywhere.';
const x = (refs, items) => { const s = sheet(refs, items); s.common = s.common.replace('The icons, in order:', NOX + '\nThe icons, in order:'); return s; };
Object.assign(ICONS, {
  'ic-x1': x(['styleref', 'altar', 'altar-top', 'heichal'], [
    ['svc_chan-c-gvura', 'a round bronze shield decorated only with concentric circles and a round centre knob, with a curved ram horn shofar resting in front of it'],
    ['🧱 בונים מזבח', 'the white altar of images 2 and 3 with its flat solid top, four small white square horns at the corners, the thin red line and the long white ramp, next to a trowel, a bucket of white plaster and a few rough white field stones; no bricks'],
    ['🧱 פרצות בסורג', 'a low heap of short broken wooden pieces and splinters lying flat side by side'],
    ['📜 הגזירות', 'one flat rectangular sheet of blank parchment nailed to a single upright wooden post, with a dark red wax seal; no scroll rollers'],
    ['✨ קידוש השם', 'an elderly Jewish man with a long white beard and sidelocks, a white prayer shawl with dark stripes over his head and shoulders, long plain robe, standing calm with golden sparkles around him'],
    ['🏺 הכלים נלקחים', 'a rough brown sack holding wide golden bowls and a golden ladle, one golden bowl lying beside it, no goblets'],
    ['⚔️ ניצחון ראשון', 'a round shield with concentric circles leaning on a rock next to a small blank cloth banner on its own pole standing apart; no sword'],
    ['🛡️ משמר', 'a tall oval shield with a single round centre knob and no stripes, next to a lit torch on a stone wall'],
    ['⛏️ אבנים שלמות', 'three smooth rectangular cut white building blocks stacked, with square corners, next to a wooden basket'],
    ['🔥 מחנה אמאוס', 'three army tents around a campfire, standing alone without any ground disc or sky background'],
    ['🏺 הפך החתום', 'a small completely plain smooth clay oil flask with a cord and a smooth round blob of red wax with nothing stamped on it'],
    ['🚪 נר בפתח', 'an open wooden doorway in a stone wall, with one small clay oil lamp burning on the LEFT side of the doorway (left half of the picture); the right side post has no lamp'],
  ]),
  'ic-x2': x(['styleref', 'heichal'], [
    ['🎺 הלל והודאה', 'two long straight ancient silver trumpets with flared bells standing side by side, not touching, with golden music notes; no valves, no loops'],
    ['🎺 יום ניקנור', 'one long straight ancient silver trumpet with a flared bell and colorful ribbons; no valves, no loops'],
    ['🕎 בבית הכנסת', 'a long stone shelf with exactly eight identical small burning clay oil lamps in one single straight row with clear gaps, and one more lamp on a small raised block at the end, nine lamps altogether'],
    ['🗺️ ארץ רחוקה', 'a blank parchment map with small brown mountains drawn in one corner and a wooden walking staff lying beside it, no compass'],
    ['🌿 שביתת סוכות', 'a small wooden sukkah booth with an open doorway, roofed with palm branches (olive-yellow), with no sign and no writing at all'],
    ['🧱 חומה מול החקרא', 'a new tall stone wall under construction with a simple wooden ladder leaning on it and a trowel with white mortar'],
    ['chan-f-mesirut|✨ קידוש השם', 'seven small clay oil lamps with bright flames arranged in a gentle arc with golden sparkles'],
    ['🕯️ ששת האחים', 'six small clay oil lamps with bright flames in two rows of three'],
    ['🌅 הבט בשמים', 'a golden sunrise with soft clouds and rays in an open sky'],
    ['🕊️ ברית במסירות', 'a white dove flying in a warm ray of light'],
    ['🏰 עיר במצור', 'a small walled stone town surrounded by a ring of tiny brown army tents'],
    ['💧 המים אוזלים', 'an almost empty round stone water cistern with a small puddle at the bottom and an empty clay jug beside it'],
  ]),
  'ic-y1': x(['styleref', 'heichal'], [
    ['🙏 תפילה ובטחון', 'a stone house window at evening with a small burning oil lamp on the sill, no people'],
    ['🌙 יוצאת בלילה', 'a crescent moon above a winding path, with a clay jug and a tied cloth bundle beside the path, no people'],
    ["🌌 ישועת ה'", 'a deep blue night sky full of golden stars above an open stone city gate'],
    ['📯 האויב נס', 'an abandoned collapsed brown army tent with an overturned pot, and a ram horn shofar in front'],
    ['🏺 הקדש לבית', 'a pile of golden and silver bowls in front of the white sanctuary building of image 2'],
    ['🧀 מאכלי חלב', 'a wheel of yellow cheese, a clay jug of white milk and a round loaf of bread'],
    ['🕯️ נר בסתר', 'a tiny candle burning in a small tin cup sheltered under a simple wooden bench in the dark'],
    ['🫙 פך שמן', 'a small glass jar of golden oil standing on a wooden attic beam'],
    ['🍶 שברים יקרים', 'a few broken pieces of a fine glass bottle gently glowing with golden sparkles'],
    ['🕯️ נר ועוד נר', 'a glass bottle of golden oil next to two small burning oil lamps'],
    ['🌙 ביקור בלילה', 'a small house at night with one warmly lit window and a crescent moon above it'],
    ['📖 תלמיד חדש', 'an open book with completely blank pages next to a small brown school satchel'],
  ]),
  'ic-y2': x(['styleref'], [
    ['✨ אור לדורות', 'one golden oil lamp with a bright flame sending out long rays of light'],
    ['🌑 בחושך', 'a small red toy-like train entering a dark rocky tunnel'],
    ['💡 באור', 'a glowing lantern lighting up a few painted wooden boards and old rags'],
    ['🕳️ צעד לפני', 'a stone path with a deep round pit in the middle and a small warning rope on two posts before it'],
    ['👉 מעשה קטן', 'one adult hand with a long sleeve pointing with the index finger'],
    ['🏺 שפע שמן', 'a golden cup overflowing with golden oil'],
    ['👑 משל המלך', 'a grand golden chandelier beside a very small clay oil lamp and a small golden crown'],
    ['🏃 למצוה', 'a pair of leather shoes with motion lines running toward a small burning oil lamp'],
    ['🧽 מנקה בשמחה', 'a shiny brass oil lamp being polished by a cloth, with sparkles'],
    ['🧵 קודם הנרות', 'a wooden spool of thread with a needle and a measuring tape next to a burning oil lamp'],
    ['🕎 הידור מצוה', 'a small festive table with a white cloth and a row of burning silver oil lamps'],
    ['🕯️ חצי שעה', 'one tall thick burning candle next to a wooden sand hourglass'],
  ]),
  'ic-z1': x(['styleref', 'heichal'], [
    ['🏛️ ארץ יוון', 'an ancient seaside town of small white houses with flat roofs, two plain standing stone columns and an olive-yellow tree beside a blue sea; no temple and no triangular roof'],
    ['🏙️ ירושלים', 'an ancient walled city of light stone houses on a hill with the sanctuary building of image 2 exactly (a tall flat white front with three rows of narrow golden windows) at the top, no columns on it'],
    ['⚔️ ניצחון ראשון', 'a round bronze shield with concentric circles leaning against a large rock with two small olive-yellow sprigs; nothing else'],
    ['🌅 הבט בשמים', 'a golden sun rising out of a few puffy white clouds'],
    ['🕊️ ברית במסירות', 'a white dove flying with spread wings'],
    ['🙏 תפילה ובטחון', 'a small arched stone window opening with no bars and no panes, with a burning clay oil lamp on its sill'],
    ['🌙 ביקור בלילה', 'a small stone house with one round warmly lit window and a golden crescent moon above the roof'],
    ['💡 באור', 'a simple brass lantern with a smooth clear glass and a bright flame, no wires over the glass'],
    ['🏺 שפע שמן', 'a wide smooth plain golden bowl overflowing with golden oil, no decoration at all'],
    ['👑 משל המלך', 'a golden hanging chandelier with several small oil cups, next to one tiny plain clay oil lamp; no faces'],
    ['🌙 יוצאת בלילה', 'a winding sandy path with a clay jug and a tied cloth bundle, under a golden crescent moon'],
    ["🌌 ישועת ה'", 'an open arched stone city gate with a cluster of golden five-pointed stars above it'],
  ]),
});
module.exports = { FIGS, ICONS, sheets: Object.assign({}, FIGS, ICONS) };
