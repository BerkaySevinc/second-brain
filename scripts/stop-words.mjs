// Words that say nothing about the subject of a message, in Turkish and English. recall.mjs
// ignores them. Written as fold() in recall.mjs leaves them: lower case, without accents.
// Words shorter than three letters are ignored there anyway.

const TURKISH = `
  ben beni bana bende benden benim bence benimle benimki bensiz
  sen seni sana sende senden senin sence seninle seninki sensiz
  onu ona onda ondan onun onunla onca onsuz
  biz bizi bize bizde bizden bizim bizce bizimle bizimki bizler
  siz sizi size sizde sizden sizin sizce sizinle sizinki sizler
  onlar onlari onlara onlarda onlardan onlarin onlarla onlarca
  kendi kendim kendin kendisi kendimiz kendiniz kendileri kendime kendine kendimi kendini
  kendisini kendisine kendisinin kendinden kendisinden kendiliginden
  bunu buna bunda bundan bunun bununla bunca bunsuz bunlar bunlari bunlara bunlarda bunlardan
  bunlarin bunlarla sunu suna sunda sundan sunun sununla sunca sunlar sunlari sunlara sunlarda
  sunlardan sunlarin sunlarla
  bura buraya burada buradan burayi buranin burasi buralar buralarda buradaki burdaki burda burdan
  sura suraya surada suradan surayi surasi suradaki surda surdan surdaki
  ora oraya orada oradan orayi oranin orasi oralar oralarda oradaki ordaki orda ordan
  boyle boylesi boylece boylelikle soyle soylesi soylece oyle oylesi oylece oyleyse
  sey seyi seye seyde seyden seyin seyle seyler seyleri seylere seylerde seylerden seylerin seysi
  seyini seyine herhangi hersey herseyi herseye herseyin birsey birseyi birseyler
  kim kimi kime kimde kimden kimin kiminle kimler kimse kimseyi kimseye kimsenin kimisi
  hangi hangisi hangisini hangisine hangisinde hangisinin hangileri
  nasil nasildi nasilsa nasilsin nasilsiniz neden nedeni nedir neydi neymis neyse neyi neye neyde
  neyden neyin neyle neler neleri nelere nelerden nere nereye nerede nereden nereyi neresi neresini
  neresinde nerde nerden neredeyse nerdeyse nice nicin niye niyeyse niyedir
  kac kaci kacta kactan kacinci kacar kadar kadari kadarini
  misin misiniz miyim miyiz miydi miymis musun musunuz muyum muyuz muydu muymus

  acaba ama amma ancak artik aslinda ayni aynisi aynisini aynen ayrica ayriyeten bari bazen bazi
  bazilari bazisi belki belkide beri berisi bile bilhassa bir bira biraz birazcik birazdan birakin
  birbiri birbirine birbirini birbirinden birbirleri birbirlerine biri birisi birini birine birinin
  birinde birkac birkaci birlikte birden birdenbire bircok bircogu bircogunu bitane birtane buna
  bununsa butun butunu buyuzden cogu cogunlukla cogunu cok coklari cokca cunku
  daha dahasi dahi dahil dair defa defalarca degil degildi degildir degilim degiliz degilmis degilse
  degin dek derhal derken deyince diger digeri digerini digerine digerleri digerlerini diye dogru
  dolayi dolayisiyla dogrusu eger elbet elbette epey epeyce esasen esnasinda etraf evet evvel evvela
  eyvah fakat falan falanca felan filan filanca fazla fazlasi fazlaca gayet gayri gene genel genelde
  genellikle gerci gercekten gerek gerekli gerekirse gerekiyor gerekiyordu gerekmez gerekmiyor gibi
  gibisi gibisinden gibiler gore hadi haydi hakeza hakikaten hala halbuki hani hanisi hatta hayir hele
  helede hem hemde hemen hemencecik henuz hep hepsi hepsini hepsine hepsinde hepsinden hepsinin hepimiz
  hepiniz her herkes herkesi herkese herkesin herkeste herbiri herbirini herbirine herhalde hic hicbir
  hicbiri hicbirini hicbirine hosca iken ila ile ilen ilgili ilgilisi ilaveten illa illaki inan
  icin icinde icinden icine icindeki icindekini icindekiler icindekileri icerde icerisinde ise isede
  iste itibaren itibariyle iyice iyi iyisi kah karsin karsilik keske keza kisaca kisacasi kesin
  kesinlikle ki lakin lazim lazimdi leh lutfen maalesef madem mademki mamafih meger megerki megerse
  meselam mesela mumkun mumkunse muhakkak muhtemelen mutlaka mutlak nadiren nazaran neticede nihayet
  nihayetinde nitekim normalde olsun otekisi oteki oteye otomatikman oysa oysaki ozellikle ozetle
  pardon pek pekala peki pekiyi peyderpey rastgele ragmen sadece sahi sahiden sakin sanki sanirim
  sayet sayesinde sebebiyle sebep simdi simdiki simdiden simdilik sirf sonra sonradan sonrasi sonrasinda
  sonraki sonrakini sonuc sonucta sonunda sozde suan suanda suanki surekli susturen tabi tabii tabiki
  tamam tamamdir tamamen tamamiyla tam tamda tane tanesi tanesini taneler tek tekrar tekrardan
  tumden tum tumu tumunu tumuyle uzere uzerinde uzerinden uzerine var vardi vardir varmi varmis varsa
  varken ve velev velhasil vesaire vesair veya veyahut vs yada yahu yahut yakinda yalniz yalnizca yani
  yaninda yanina yanindan yanisira yine yinede yok yokmu yoktu yoktur yokmus yoksa yoksun yoluyla yuzden
  yuzunden zaten zati ziyade zira zannedersem zannediyorum galiba gelgelelim oncelikle once onceden
  oncesi oncesinde onceki oncekini ondan ote karsi karsisinda arada arasi arasinda arasindaki arasindan
  altinda altindan altina ustunde ustunden ustune onunde onunden onune arkasinda arkasindan disinda
  disindan disina disari disarida iceri icerde yukari yukarida yukaridaki asagi asagida asagidaki
  hakkinda hakkindaki konusunda konusundaki konuda konuyla konudaki tarafindan tarafinda tarafi
  bakimindan acisindan sekilde seklinde sekli sekil bicimde turlu cesit tur turde turden
  zaman zamani zamanda zamanlar zamanlarda zamandir vakit an anda andan anlik ara arasira
  bugun bugunku bugunluk dun dunku yarin yarinki sabah aksam gece ogle ogleden hafta haftaya
  gun gunu gunler gunde ay yil saat dakika saniye bidakika sefer seferde seferlik seferinde
  kez kere ilk ilki ilkini ikinci ucuncu sonuncu sonuncusu sonuncusunu ikisi ikisini ikisinin ikiside
  iki uc dort bes alti yedi sekiz dokuz on yirmi otuz kirk elli yuz bin tanedir bircogunun
  buyuk kucuk guzel kotu yeni eski az azicik azcik biazcik bol basit kolay zor hizli yavas ayri baska
  baskasi baskasini baskalari baskaca farkli benzer benzeri uygun olumlu olumsuz onemli gercek
  merhaba merhabalar selam selamlar gunaydin hosbulduk hosgeldin hoscakal gorusuruz naber napiyorsun
  nbr eyvallah sagol sagolasin saol tesekkur tesekkurler ederim rica ricaederim kusura affedersin
  hocam abi abicim kanka kardes kardesim canim dostum usta lan ulan yaa yav aynen hah hihi haha hmm
  hmmm himm eee eeh aaa ooo ohh uff off vay valla vallahi billahi insallah masallah allah allahim
  okay okey oki tmm tmam evt hyr bisey bisi biseyler biseyi bidaha bikac bide birde napalim napiyim
  noldu nolur noluyor nolacak niyeki demin deminki hazir hazirda cidden ciddi harbi harbiden sahi
  soru sorum soruyu sorunun sorular cevap cevabi cevaplar yardim yardimci fikrin fikrince
  not notu nota notta nottan notun notlar notlari notlara notlarda notlardan notlarin notlarim
  notlarimi notlarimda notum notumu
  anlatabildim anlatabiliyor anlamadim ornek ornegin ornegi atiyorum misal
`

// Very common verbs. The endings below add the inflected forms: yaptim, yapiyoruz, yapacagiz...
const TURKISH_VERBS = `
  yap et ed ol gel git gid de di soyle bak ver al kal iste bil gor koy anla anlat konus basla bit
  bitir dene kullan bekle sor cevapla ac kapat cal calis calistir goster bul dusun san zannet hatirla
  unut devam dur durdur gec gecir gerek getir gotur gir cik cikar ekle sil degistir degis duzelt
  duzenle guncelle hallet hazirla kaydet yolla gonder oku yaz tut at sev begen say
  birak incele acikla ozetle listele olustur ayarla tasi bas cek don dondur
`

const VERB_ENDINGS = [
  '', // yap
  '[iu]n(?:[iu]z)?|y[iu]n(?:[iu]z)?|s[iu]n(?:l[ae]r)?|s[ae]n[ae]', // yapin, yapsin, yapsana
  'y?[ae]l[iu]m|y?[ae]y[iu]m', // yapalim, yapayim
  '[dt][iu](?:m|n|k|n[iu]z|l[ae]r|r|ys[ae])?', // yapti, yaptim
  '[iuae]?yor(?:um|sun|uz|sunuz|lar|du|dum|dun|duk|dunuz|lardi|mus|sa|san|sak)?', // yapiyor
  'y?[ae]c[ae](?:k|g)(?:[iu]m|[iu]z|s[iu]n|s[iu]n[iu]z|l[ae]r|t[iu]|t[iu]m|t[iu]k|s[ae]|[iu]n[iu]?)?', // yapacak
  '[aeiu]?r(?:[iu]m|[iu]z|s[iu]n|s[iu]n[iu]z|l[ae]r|d[iu]|d[iu]m|d[iu]k|m[iu]s|s[ae]|s[ae]m|s[ae]n|s[ae]k|s[ae]n[iu]z|k[ae]n)?', // yapar
  'm[iu]s(?:[iu]m|s[iu]n|[iu]z|l[ae]r|t[iu]|t[iu]m|t[iu]k|s[ae])?', // yapmis
  's[ae](?:m|n|k|n[iu]z|l[ae]r|yd[iu]|yd[iu]k)?', // yapsa
  'm[ae]k(?:t[ae]|t[ae]n|s[ae])?|m[ae](?:y[ae]|y[iu]|d[ae]n|s[iu]|s[iu]n[iu]|s[iu]n[ae]|n[iu]?|n[iu]z|k|m[iu]z|l[iu])', // yapmak, yapmasi
  'y?[ae]n(?:[iu]|[ae]|l[ae]r|l[ae]r[iu]|d[ae]n)?', // yapan
  '[dt][iu](?:g|k)[iu]?(?:m|n|n[iu]|n[ae]|n[iu]n|n[iu]z|m[iu]z|m[iu]|nd[ae]|nd[ae]n)?', // yaptigini
  'y?[iu]p|y?[ae]r[ae]k|y?[iu]nc[ae]|m[ae]d[ae]n|r[ck][ae]', // yapip, yaparak
].join('|')
const NEGATIVE_ENDINGS =
  'z(?:s[iu]n|s[iu]n[iu]z|l[ae]r|d[iu]|s[ae]|s[ae]k|s[ae]n)?|m|y[iu]z' // yapmaz, yapmam, yapmayiz

const ENGLISH = `
  a able about above absolutely according accordingly across actually after afterwards again against
  ago ahead ain all allow allows almost alone along already alright also although altogether always am
  among amongst an and another any anybody anyhow anymore anyone anything anyway anyways anywhere
  apart apparently appear are aren around as aside ask asked asking asks at available away awfully
  back barely basically be became because become becomes becoming been before beforehand began begin
  behind being believe below beside besides best better between beyond big bit both briefly brief but
  by bye came can cannot cant cause certain certainly clearly come comes coming completely consider
  considering could couldn course currently decided definitely described despite did didn different
  do does doesn doing don done dont down due during each earlier early easily easy eight either else
  elsewhere enough entirely especially etc even eventually ever every everybody everyone everything
  everywhere exactly example except explain far feel few fifth finally find fine first five followed
  following follows for forth found four from further furthermore gave general generally get gets
  getting give given gives giving glad go goes going gone gonna good goodbye got gotta gotten great
  guess guys had hadn half happen happened happens hard hardly has hasn have haven having he hello help
  hence her here hereby herself hey hi him himself his hopefully how howbeit however hundred idea if
  ignore immediately in inasmuch indeed inside instead into is isn it its itself just keep keeps kept
  kind kinda knew know known knows large last lately later latter least leave left less lest let lets
  like liked likely little long look looked looking looks lot lots made main mainly make makes making
  many may maybe me mean means meanwhile meant merely might mightn mine minute moment more moreover
  most mostly much must mustn my myself name namely near nearly necessary need needed needn needs
  neither never nevertheless new next nice nine no nobody none nonetheless nope nor normally not note noted notes
  nothing now nowhere obviously of off often oh ok okay old on once one ones only onto open or other
  others otherwise ought our ours ourselves out outside over overall own part particular particularly
  per perhaps please plenty possible possibly presumably pretty previous previously probably provide
  put question questions quick quickly quite rather really reasonably recent recently regarding
  regardless relatively remember respectively right said same saw say saying says second secondly see
  seeing seem seemed seeming seems seen sent serious seriously seven several shall shan she should
  shouldn show showed shown shows side similar similarly simple simply since six small so some
  somebody somehow someone something sometime sometimes somewhat somewhere soon sorry sort sorta
  specified specifically start started still stop stuff such suggest sure take taken takes taking talk
  tell tells ten tend than thank thanks that thats the their theirs them themselves then thence there
  thereafter thereby therefore these they thing things think thinking third this thorough thoroughly
  those though thought three through throughout thus till time times to today together told tomorrow
  tonight too took toward towards tried tries true truly try trying turn twice two under unfortunately
  unless unlikely until unto up upon us use used useful uses using usually various very via wait wanna
  want wanted wanting wants was wasn way ways we welcome well went were weren what whatever when whence
  whenever where whereas whereby wherein wherever whether which whichever while who whoever whole whom
  whose why will willing wish with within without won wonder wont work worked working works would
  wouldn yeah year years yep yes yesterday yet you your yours yourself yourselves zero
`

// Real words that look like an inflected common verb: "gelir" is also income, "alan" a field.
const KEEP = new Set(
  (
    'alan alani alanlar anlam anlami gelir gelirler gider giderler gelecek gecmis cikti ciktilar ' +
    'tutar okuma okur yazma yazar yazarlar calisma deneme basari demir sorun sorunu sorunlar ' +
    'aciklama aciklamalar inceleme anlati basin dondurma gitar koyun'
  ).split(' '),
)

const list = (text) => text.trim().split(/\s+/)
const WORDS = new Set([...list(TURKISH), ...list(ENGLISH)])
const stems = list(TURKISH_VERBS)
// A final vowel narrows before -yor: iste, istiyor.
const narrowed = stems.filter((stem) => /[ae]$/.test(stem)).map((stem) => stem.slice(0, -1))
const ABILITY = '(?:y?[ae]bil|y?[ae]m[aei])?'
const VERB = new RegExp(
  `^(?:(?:${stems.join('|')})(?:${ABILITY}(?:m[aeiu])?(?:${VERB_ENDINGS})|(?:y?[ae])?m[ae](?:${NEGATIVE_ENDINGS}))` +
    `|(?:${narrowed.join('|')})[iu]yor[a-z]*)$`,
)

/** Whether a folded word is too common to search for. */
export const isStopWord = (word) => !KEEP.has(word) && (WORDS.has(word) || VERB.test(word))
