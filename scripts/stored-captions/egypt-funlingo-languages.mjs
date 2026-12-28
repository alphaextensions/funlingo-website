// Writes a run in collect.js's format holding the 9 Funlingo languages YouTube
// cannot translate the Egypt landing video into (an ast ckb ia nn rm sh tw wa),
// on the English track's 36-cue timeline, for split.mjs:
//   node scripts/stored-captions/egypt-funlingo-languages.mjs public/captions/qDu-OyKGC_E qDu-OyKGC_E-funlingo-1229.json
// - an ast ia nn rm wa: Google Translate has none of them (HTTP 400); written
//   by Claude, one line per English cue, 2026-12-29.
// - ckb, tw: Google Translate (the engine the extension uses at runtime),
//   clause by clause, each clause's line spanning its English cues.
// - sh: Serbo-Croatian in Latin script, a copy of YouTube's Bosnian (bs).
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const [dir, outFile] = process.argv.slice(2);
if (!dir || !outFile) throw new Error("usage: node egypt-funlingo-languages.mjs <public/captions/qDu-OyKGC_E> <out.json>");
const read = (file) => JSON.parse(readFileSync(path.join(dir, file), "utf8"));
const videoId = "qDu-OyKGC_E";
const en = read("tracks/en.json").json3.events.filter((event) => event.segs?.some((seg) => seg.utf8.trim()));
if (en.length !== 36) throw new Error(`English has ${en.length} cues, not 36`);
const englishText = (i) => en[i].segs.map((seg) => seg.utf8).join("").replace(/\s+/g, " ").trim();

const WRITTEN = {
  nn: [
    "Eg heiter dr. Monica Hanna",
    "Eg er mor, arkeolog og forskar,",
    "og eg brukar Google til å hjelpe med å ta vare på kulturarven til Egypt.",
    "Egyptarar er interesserte i fortida si,",
    "men forsking på egyptisk kulturarv",
    "har hovudsakleg vorte gjord i Vesten.",
    "95 prosent av studentane",
    "har aldri vore i eit tempel før.",
    "Og om vi ikkje knyter",
    "folket i notida til fortida si,",
    "vil ikkje denne fortida leve.",
    "Eg hugsar at då eg var student,",
    "fanst bøker stundom ikkje i Egypt i det heile.",
    "Men no har Google gjort",
    "alle kjeldene tilgjengelege",
    "rett ved fingertuppane våre.",
    "Noko som før tok tre månader,",
    "tek no tre sekund eller tre minutt.",
    "Studentane mine kan besøkje",
    "stader dei ikkje har tilgang til.",
    "Og vi kan sjå på",
    "moglege arkeologiske stader",
    "frå verdsrommet.",
    "Du kan sjå grensene,",
    "du kan sjå stadene,",
    "sjølv om dei ligg under sanden.",
    "Så vi driv med romarkeologi.",
    "Teknologi i dag kan hjelpe oss",
    "å ta vare på kulturarven vår",
    "gjennom dokumentasjon, gjennom tilgjenge,",
    "gjennom virtuelle besøk.",
    "Og eg trur dette vil knyte folk tettare saman.",
    "Om vi kan gje folk tilgang,",
    "har vi betre sjansar",
    "til å ta vare på denne kulturarven",
    "for dei komande generasjonane.",
  ],
  ast: [
    "Llámome la doctora Monica Hanna",
    "Soi madre, arqueóloga y investigadora,",
    "y uso Google p'ayudar a caltener el patrimoniu d'Exiptu.",
    "Los exipcios tán interesaos nel so pasáu,",
    "pero la investigación sobre'l patrimoniu exipciu",
    "fízose sobre too n'Occidente.",
    "El 95 per cientu de los estudiantes",
    "enxamás tuvieron enantes nun templu.",
    "Y si nun coneutamos",
    "la xente del presente col so pasáu,",
    "esti pasáu nun va vivir.",
    "Alcuérdome de cuando yera estudiante:",
    "dacuando los llibros nun taben n'Exiptu en dengún llau.",
    "Pero agora Google punxo",
    "toles referencies al algame",
    "de la punta de los nuestros deos.",
    "Daqué que enantes llevaba tres meses",
    "agora lleva tres segundos o tres minutos.",
    "Los mios estudiantes puen visitar",
    "llugares a los que nun puen aportar.",
    "Y podemos ver",
    "posibles xacimientos arqueolóxicos",
    "dende l'espaciu.",
    "Puedes ver les llendes,",
    "puedes ver los llugares,",
    "anque tean baxo l'arena.",
    "Asina que facemos arqueoloxía espacial.",
    "La teunoloxía de güei pue ayudanos",
    "a salvar el nuestru patrimoniu",
    "per aciu de la documentación, de l'accesibilidá,",
    "de les visites virtuales.",
    "Y creo qu'esto va xunir más a la xente.",
    "Si podemos da-y accesu a la xente,",
    "tenemos más posibilidaes",
    "de caltener esti patrimoniu",
    "pa les xeneraciones futures.",
  ],
  an: [
    "Me clamo a doctora Monica Hanna",
    "Soi mai, arqueologa e investigadora,",
    "e emplego Google ta aduyar a preservar o patrimonio d'Echipto.",
    "Os echipcios son interesaus en o suyo pasau,",
    "pero a investigación sobre o patrimonio echipcio",
    "s'ha feito prencipalment en Occident.",
    "O 95 per cient d'os estudiants",
    "no han estau nunca antes en un templo.",
    "E si no connectamos",
    "a chent d'o present con o suyo pasau,",
    "iste pasau no vivirá.",
    "Me'n alcuerdo de quan yera estudiant:",
    "bellas vegadas os libros no yeran en Echipto, ni de luen.",
    "Pero agora Google ha meso",
    "todas as referencias a l'alcance",
    "d'a punta d'os nuestros didos.",
    "Bella cosa que antes costaba tres meses",
    "agora costa tres segundos u tres minutos.",
    "Os míos estudiants pueden visitar",
    "puestos a os que no pueden accedir.",
    "E podemos veyer",
    "posibles chacimientos arqueolochicos",
    "dende l'espacio.",
    "Puetz veyer as mugas,",
    "puetz veyer os puestos,",
    "encara que sían baixo l'arena.",
    "Asinas que femos arqueolochía espacial.",
    "A tecnolochía d'hue puede aduyar-nos",
    "a salvar o nuestro patrimonio",
    "a traviés d'a documentación, de l'accesibilidat,",
    "d'as visitas virtuals.",
    "E creigo que isto fará que a chent siga mas connectada.",
    "Si podemos dar acceso a la chent,",
    "tenemos mas posibilidaz",
    "de preservar iste patrimonio",
    "ta las cheneracions futuras.",
  ],
  ia: [
    "Mi nomine es Dr. Monica Hanna",
    "Io es matre, archeologa e erudita,",
    "e io usa Google pro adjutar a preservar le patrimonio de Egypto.",
    "Le egyptianos es interessate in lor passato,",
    "ma le recerca super le patrimonio egyptian",
    "ha essite facite principalmente in le occidente.",
    "95 pro cento del studentes",
    "nunquam ha essite in un templo antea.",
    "E si nos non connecte",
    "le gente del presente con lor passato,",
    "iste passato non vivera.",
    "Io me recorda que quando io esseva studente,",
    "a vices le libros non esseva del toto in Egypto.",
    "Ma ora Google ha rendite",
    "tote le referentias disponibile",
    "al puncta de nostre digitos.",
    "Alique que antea prendeva tres menses",
    "ora prende tres secundas o tres minutas.",
    "Mi studentes pote visitar",
    "locos a que illes non pote acceder.",
    "E nos pote reguardar",
    "possibile sitos archeologic",
    "ab le spatio.",
    "Tu pote vider le frontieras,",
    "tu pote vider le locos,",
    "mesmo si illos es sub le arena.",
    "Assi nos face archeologia spatial.",
    "Le technologia de hodie pote adjutar nos",
    "a salvar nostre patrimonio",
    "per le documentation, per le accessibilitate,",
    "per le visitas virtual.",
    "E io crede que isto connectera plus le gente.",
    "Si nos pote dar accesso al gente,",
    "nos ha un melior possibilitate",
    "de preservar iste patrimonio",
    "pro le generationes futur.",
  ],
  rm: [
    "Jau sun la doctora Monica Hanna",
    "Jau sun mamma, archeologa e scienziada,",
    "ed jau dovr Google per gidar a mantegnair l'ierta da l'Egipta.",
    "Ils Egipzians èn interessads en lur passà,",
    "ma la perscrutaziun davart l'ierta egipziana",
    "è vegnida fatga surtut en il vest.",
    "95 pertschient dals students",
    "n'èn anc mai stads en in tempel.",
    "E sche nus na colliain betg",
    "la glieud dal preschent cun lur passà,",
    "na vegn quest passà betg a viver.",
    "Jau ma regord che cura che jau era student,",
    "n'eran ils cudeschs mintgatant insumma betg en l'Egipta.",
    "Ma ussa ha Google rendì",
    "tut las referenzas accessiblas",
    "sin la piz da noss dets.",
    "Insatge che durava pli baud trais mais",
    "dura ussa trais secundas u trais minutas.",
    "Mes students pon visitar",
    "lieus nua ch'els na pon betg ir.",
    "E nus pudain guardar",
    "lieus archeologics pussaivels",
    "da l'univers.",
    "Ti pos vesair ils cunfins,",
    "ti pos vesair ils lieus,",
    "er sch'els èn sut il sablun.",
    "Uschia faschain nus archeologia spaziala.",
    "La tecnologia d'oz po gidar nus",
    "a salvar nossa ierta",
    "cun documentaziun, cun accessibladad,",
    "cun visitas virtualas.",
    "E jau crai che quai collia dapli la glieud.",
    "Sche nus pudain dar access a la glieud,",
    "avain nus ina meglra schanza",
    "da mantegnair quest'ierta",
    "per las generaziuns futuras.",
  ],
  wa: [
    "Dji m' lome li doctoresse Monica Hanna",
    "Dji so mere, årkeyolodjisse eyet professeuse,",
    "eyet dj' eploye Google po aidî a wårder l' eritaedje di l' Edjipe.",
    "Les Edjipsyins s' interessèt a leu passé,",
    "mins les etudes so l' eritaedje edjipsyin",
    "ont stî fwaites sortot e l' Ouwess.",
    "95 pocint des studiants",
    "n' ont måy stî dins on tempe divant.",
    "Eyet si nos n' raloyans nén",
    "les djins d' audjourdu avou leu passé,",
    "ci passé la n' vikrè nén.",
    "Dji m' rapele cwand dj' esteu studiant,",
    "des côps les lives n' estént nén do tot e l' Edjipe.",
    "Mins asteure, Google a metou",
    "totes les referinces a pougneye",
    "so l' pointe di nos doegts.",
    "Ene sacwè ki prindeut trwès moes",
    "prind asteure trwès segondes ou trwès munutes.",
    "Mes studiants polèt vizitî",
    "des plaeces k' i n' polèt nén aler.",
    "Eyet nos polans waitî",
    "des sites årkeyolodjikes possibes",
    "dispoy l' espåce.",
    "Vos poloz vey les frontires,",
    "vos poloz vey les plaeces,",
    "minme s' ele sont dizo l' såvlon.",
    "Dabôrd nos fjhans di l' årkeyolodjeye di l' espåce.",
    "Li tecnolodjeye d' asteure pout nos aidî",
    "a sôver nosse eritaedje",
    "avou l' documintåcion, l' accessibilité,",
    "les vizites virtuweles.",
    "Eyet dji pinse ki çoula va mete les djins pus ensemble.",
    "Si nos polans diner l' accès ås djins,",
    "nos avans ene meyeuse tchance",
    "di wårder ci eritaedje la",
    "po les djeneråcions ki vegnèt.",
  ],
};

// Clauses that read alone, as English cue ranges (inclusive), for the two
// languages Google translates: a clause's line spans its cues.
const CLAUSES = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 5], [6, 7], [8, 9], [10, 10], [11, 12], [13, 15], [16, 17], [18, 19],
  [20, 22], [23, 23], [24, 24], [25, 25], [26, 26], [27, 28], [29, 30], [31, 31], [32, 32], [33, 35]];

const cueEvent = (startMs, endMs, text) => ({ tStartMs: startMs, dDurationMs: endMs - startMs, segs: [{ utf8: text }] });
const endOf = (i) => en[i].tStartMs + en[i].dDurationMs;

async function google(text, tl) {
  const url = `https://translate.googleapis.com/translate_a/single?client=dict-chrome-ex&sl=en&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${tl} HTTP ${response.status}`);
  const data = await response.json();
  // Google leaves " ." after a clause that ends in a comma.
  const out = data[0].map((part) => part[0]).join("").trim().replace(/,\s*\.$/, ",").replace(/\s+\.$/, ".");
  if (!out || out === text) throw new Error(`${tl}: no translation of "${text}"`);
  return out;
}

const translations = {};
for (const [code, lines] of Object.entries(WRITTEN)) {
  if (lines.length !== 36) throw new Error(`${code} has ${lines.length} lines`);
  translations[code] = {
    kind: "translation",
    fromTrack: `.en>${code} (Funlingo)`,
    json3: { events: lines.map((text, i) => cueEvent(en[i].tStartMs, endOf(i), text)) },
  };
}
for (const code of ["ckb", "tw"]) {
  const events = [];
  for (const [first, last] of CLAUSES) {
    const english = Array.from({ length: last - first + 1 }, (_, k) => englishText(first + k)).join(" ");
    events.push(cueEvent(en[first].tStartMs, endOf(last), await google(english, code)));
  }
  translations[code] = { kind: "translation", fromTrack: `.en>${code} (Google)`, json3: { events } };
}
const bosnian = read("translations/bs.json");
translations.sh = { kind: "translation", fromTrack: bosnian.fromTrack, json3: bosnian.json3 };

const run = { videoId, generatedAt: new Date().toISOString(), rootLanguage: "en", tracks: {}, translations, failures: [] };
writeFileSync(outFile, JSON.stringify(run));
console.log(Object.entries(translations).map(([code, entry]) => `${code}:${entry.json3.events.length}`).join(" "));
