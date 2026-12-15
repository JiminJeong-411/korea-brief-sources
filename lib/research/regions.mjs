// Event geography only. Do not use publisher location, language, a legacy AI
// region, strategic commentary, or another story in the cluster as evidence.
export const REGION_IDS=['east-asia','southeast-asia','europe','north-america','south-america','africa','oceania','middle-east'];
export const REGION_LABELS=['东亚','东南亚','欧洲','北美','南美','非洲','大洋洲','中东'];
const codes={
 kr:0,kp:0,cn:0,jp:0,tw:0,hk:0,mo:0,mn:0,sg:1,vn:1,ph:1,th:1,my:1,id:1,
 eu:2,uk:2,ru:2,de:2,fr:2,es:2,it:2,us:3,ca:3,mx:3,br:4,ar:4,cl:4,pe:4,co:4,za:5,eg:5,ng:5,au:6,nz:6,ae:7,sa:7,il:7
};
// Names include capital cities, institutions and unambiguous actors. Separate
// Hangul from Han script and Latin, so "일본과" works but plain "us" does not.
const places=[
 [
 /东亚|東亞|东北亚|韩国|韓國|韩企|韩元|朝鲜|北韩|南韩|首尔|釜山|仁川|济州|中国|中國|中华区|北京|深圳|上海|香港|澳门|台湾|臺灣|台北|台积电|日本|东京|大阪|冲绳|日元|京都市|横滨|熊本|札幌|九州|北海道|蒙古国|乌兰巴托|习近平|李在明|尹锡悦|金正恩|赵熙大|闵熙珍|科斯达克|国民力量党|共同民主党|青瓦台|访韩|三星钱包|韩华海洋|微信支付|三星电子|三星电机|三星集团|三星生物|海力士|现代汽车|起亚汽车|中日韩|中美(?:关系|会谈|峰会|贸易|关税|谈判|两国|双方)|(?:韩美|美韩|美日|日美|美中|美俄中|韩日|日韩|中韩|中日|中欧|欧中|日欧|韩欧|韩中|韩巴|中巴)(?=两国|双方|首脑|领导人|外长|总统|国防部长|贸易|谈判|关系|举行|峰会|合作|签署|达成|联合|共同|会谈|关税)/,
 /동아시아|동북아|대한민국|한국|서울|부산|제주도|인천|북한|중국|베이징|상하이|홍콩|대만|일본|도쿄|오사카|몽골|이재명|윤석열|시진핑|김정은|대통령실|국민의힘|더불어민주당|청와대|방한(?:객|한|해|을| 중)|(?:李|李|이) ?대통령|국정감사|당정협의|당정,|현대자동차|방탄소년단|블랙핑크|카카오뱅크|금융감독원|공정거래위원회|과학기술정보통신부|과기정통부|산업통상자원부|코레일|삼성월렛|삼성전자|현대차|기아차|하이닉스|코스피|코스닥|카카오톡|하이브|뉴진스|네이버|대법원|헌법재판소|국회 본회의|한국은행|(?:^|[^가-힣])(?:한미|한일|한중|미중|중미|미일|한·미|한·일|한·중)(?:[^가-힣]|정상|회담|관계|협상|팩트시트|$)/,
 /\b(?:east asia[n]?|northeast asia|korea(?:ns?)?|seoul|busan|incheon|jeju|pyongyang|china|chinese|chines|chinesa|beijing|shanghai|guangzhou|shenzhen|japan(?:ese)?|tokyo|osaka|okinawa|hokkaido|kyoto|kumamoto|yokohama|sapporo|kyushu|taiwan(?:ese)?|taipei|hong kong|maca[ou]|mongolia[n]?|ulaanbaatar|coreia|coreana?s?|coreanos?|japao|japon|pequim|toquio|xi jinping|lee jae[- ]?myung|kim jong[- ]?un|bank of korea|bok monetary|kospi|kosdaq|bts|blackpink|g-dragon|hanwha ocean|k-pop|kpop|k-beauty|lg innotek|lg electronics|lg energy solution|khnp|hanwha aerospace|samsung sdi|bithumb|weverse|hybe|sk hynix|samsung(?: electronics)?|hyundai motor|kia motors|kakao(?:talk)?|naver|sm entertainment|jyp entertainment|yg entertainment|newjeans|tsmc|nikkei 225|pboc|dprk)\b/i,
 /\b(?:stray kids|enhypen|aespa|new jeans|le sserafim|p1harmony|plave|ateez|babymonster|nct (?:wish|dream|127)|wakeone|pledis|c9 entertainment|starship entertainment|jyp|younha|hanroro)\b/i,
 /\b(?:twice|seventeen)(?:['’]s|成员|\s+member)\b/i,/\b(?:twice|seventeen)\b.{0,20}\b(?:nayeon|jeonghan|tzuyu|joshua)\b/i
 ],
 [
 /东南亚|東南亞|东盟|新加坡|越南|河内|胡志明市|印尼|印度尼西亚|雅加达|马来西亚|吉隆坡|泰国|曼谷|菲律宾|马尼拉|缅甸|柬埔寨|老挝|文莱|东帝汶|淡马锡/,
 /동남아|아세안|싱가포르|베트남|인도네시아|태국|필리핀|말레이시아|미얀마|캄보디아|라오스|브루나이|동티모르/,
 /\b(?:south[- ]?east asia[n]?|asean|singapore(?:ans?)?|vietnam(?:ese)?|hanoi|ho chi minh city|indonesia(?:ns?)?|jakarta|malaysia(?:ns?)?|kuala lumpur|thailand|thai|bangkok|philippines?|filipinos?|manila|myanmar|burma|cambodia[n]?|laos|brunei|timor[- ]leste|east timor|temasek|vnvc|ho chi minh|phnom penh|surabaya|chiang mai)\b/i
 ],
 [
 /欧洲|欧盟|欧元区|英国|英格兰|苏格兰|威尔士|伦敦|爱尔兰|德国|柏林|法国|巴黎|意大利|罗马尼亚|西班牙|马德里|葡萄牙|荷兰|比利时|布鲁塞尔|卢森堡|瑞士|瑞典|挪威|丹麦|芬兰|波兰|乌克兰|基辅|俄罗斯|莫斯科|普京|泽连斯基|冯德莱恩|捷克|匈牙利|奥地利|希腊|塞尔维亚|保加利亚|白俄罗斯|克罗地亚|冰岛|斯洛伐克|斯洛文尼亚|立陶宛|拉脱维亚|爱沙尼亚|阿尔巴尼亚|摩尔多瓦|欧央行|欧足联|欧冠|英超|西甲|德甲|意甲|法甲|英足总|普特利亚斯|中欧(?:关系|贸易|谈判|合作|峰会|签署)/,
 /유럽|독일|영국|프랑스|이탈리아|스페인|네덜란드|스웨덴|우크라이나|러시아|체코|폴란드|헝가리|스위스|런던|모스크바/,
 /\b(?:europe(?:ans?)?|eurozone|ecb|uk|united kingdom|britain|british|england|english premier league|scotland|scottish|wales|welsh|london|ireland|irish|dublin|glasgow|von der leyen|german(?:y|s)?|berlin|france|franca|french|paris|italy|italian|rome|spain|spanish|madrid|barcelona|portugal|portuguese|netherlands|dutch|belgi(?:um|an)|brussels|luxembourg|switzerland|swiss|sweden|swedish|norway|norwegian|denmark|danish|finland|finnish|poland|polish|ukrain(?:e|ian|ians)|kyiv|russia(?:ns?)?|moscow|kremlin|putin|zelenskyy?|czech(?:ia)?|hungar(?:y|ian)|austria[n]?|greece|greek|serbia|romania|bulgaria|belarus|croatia|iceland|slovakia|slovenia|lithuania|latvia|estonia|albania|moldova|espanha|espanol|alemanha|reino unido|ucrania|bundesliga|la liga|serie a|uefa|harry kane|alexia putellas|ballon d['’]or|arsenal fc|bayern munich|real madrid|manchester city|manchester united|liverpool fc|man city|serie a tim)\b/i,/\bEU\b/
 ],
 [
 /北美|美国|美國|美方|美联储|美军|华盛顿|白宫|纽约|加州|加利福尼亚|德克萨斯|得克萨斯|迈阿密|纳什维尔|纽交所|洛杉矶|硅谷|加拿大|渥太华|多伦多|墨西哥|特朗普|川普|(?:韩美|美韩|美日|日美|中美|美中|美俄中|美欧|欧美)(?=两国|双方|首脑|领导人|外长|总统|国防部长|贸易|谈判|关系|举行|峰会|合作|签署|达成|联合|共同|会谈|关税)/,
 /북미|미국|뉴욕|워싱턴|트럼프|캐나다|멕시코|(?:^|[^가-힣])(?:한미|미중|미일|한·미)(?:[^가-힣]|정상|회담|관계|협상|팩트시트|$)/,
 /\b(?:north[ _]america(?:ns?)?|united states|america(?:ns?)?|usa|washington dc|white house|federal reserve|homeland security|nashville|nasdaq|nyse|new york|california|texas|miami|los angeles|chicago|silicon valley|canad(?:a|ian|ians)|ottawa|toronto|ontario|mexic(?:o|an|ans)|estados unidos|eua|trump|pentagon)\b/i,
 /\b(?:FDA|FBI|NASA|SEC filings?)\b/,/\bU\.?S(?:\.A)?\b(?!\.?\s*(?:\$|dollars?\b|[0-9]))/
 ],
 [
 /南美|巴西|圣保罗|里约热内卢|累西腓|卢拉|博索纳罗|米莱总统|阿根廷比索|雷亚尔|阿根廷|布宜诺斯艾利斯|智利|秘鲁|哥伦比亚|乌拉圭|巴拉圭|厄瓜多尔|委内瑞拉|玻利维亚|圭亚那|苏里南|南方共同市场/,
 /남미|브라질|아르헨티나|칠레|페루|콜롬비아|우루과이|파라과이|에콰도르|베네수엘라|볼리비아/,
 /\b(?:south[ _]america(?:ns?)?|america do sul|america del sur|bra[sz]il(?:ia|ians?|eir[oa]s?|en[ao]s?)?|sao paulo|rio de janeiro|recife|brasilia|lula|bolsonaro|javier milei|argentin(?:a|os?|e|ean|ian)|buenos aires|chile(?:ans?)?|peru(?:vian)?|colombi(?:a|ans?)|uruguay|paraguay|ecuador|venezuela[n]?|bolivia[n]?|guyana|suriname|mercosur|mercosul)\b/i
 ],
 [
 /非洲|南非|尼日利亚|肯尼亚|加纳|埃及|摩洛哥|阿尔及利亚|埃塞俄比亚|苏丹|塞内加尔|达喀尔|刚果|卢旺达|乌干达|坦桑尼亚|津巴布韦|毛里求斯|索马里|突尼斯|利比亚|喀麦隆|莫桑比克|纳米比亚|马拉维|塞拉利昂|几内亚比绍|尼日尔|博茨瓦纳|布基纳法索|马里政府|马里共和国|马达加斯加|赞比亚|安哥拉|非盟|内罗毕|约翰内斯堡|开普敦|开罗/,
 /아프리카|남아공|이집트|나이지리아|케냐|에티오피아|모로코|세네갈/,
 /\b(?:africa(?:ns?)?|nigeria[n]?|kenya[n]?|ghana|egypt(?:ian)?|morocco|moroccan|algeria|ethiopia|sudan(?:ese)?|senegal|dakar|congo|drc|rwanda|uganda|tanzania|zimbabwe|mauritius|somalia|tunisia|libya|cameroon|mali|madagascar|zambia|angola|nairobi|johannesburg|cape town|cairo|mozambique|benin|botswana|burkina faso|burundi|chad|gabon|gambia|(?<!new )guinea|ivory coast|liberia|malawi|namibia|niger|sierra leone|togo|afrique|sudafrica)\b/i
 ],
 [
 /大洋洲|澳大利亚|澳洲|新西兰|斐济|巴布亚新几内亚|悉尼|墨尔本|堪培拉|澳储行|阿尔巴尼斯|布里斯班|维州|新南威尔士|梅宁迪湖|昆士兰|奥克兰市|惠灵顿|萨摩亚|所罗门群岛|汤加|瓦努阿图|太平洋岛国/,
 /오세아니아|호주|뉴질랜드|피지|시드니/,
 /\b(?:oceania|australia(?:ns?)?|aussie|new zealand(?:ers?)?|kiwis?|fiji|papua new guinea|sydney|melbourne|canberra|brisbane|queensland|menindee lakes?|new south wales|victorian election|victoria election|angus taylor|anthony albanese|gina rinehart|auckland|wellington|samoa|solomon islands|tonga|vanuatu|pacific islands?)\b/i
 ],
 [
 /中东|沙特|阿联酋|以色列|伊朗|伊拉克|卡塔尔|土耳其|黎巴嫩|约旦|阿曼|科威特|巴林|也门|叙利亚|巴勒斯坦|加沙|西岸定居点|迪拜|阿尔艾因|阿布扎比|德黑兰|特拉维夫|耶路撒冷|利雅得|贝鲁特|霍尔木兹|哈马斯/,
 /중동|사우디|아랍에미리트|이스라엘|(?:^|[^가-힣])이란|이라크|카타르|튀르키예|레바논|요르단|팔레스타인|가자지구|두바이/,
 /\b(?:middle east(?:ern)?|saudi(?:s| arabia[n]?)?|united arab emirates|uae|israel(?:is?)?|iran(?:ian)?|iraq[i]?|qatar[i]?|turkey|turkish|turkiye|lebanon|lebanese|jordan|oman[i]?|kuwait|bahrain|yemen[i]?|syria[n]?|palestin(?:e|ians?)|gaza|west bank|dubai|abu dhabi|al ain|tehran|tel aviv|jerusalem|riyadh|beirut|hormuz|hamas|oriente medio|gulf cooperation council)\b/i
 ]
];

// Normalize only the Latin portions: decomposing Hangul would break its matches.
function clean(text){
 return String(text??'').normalize('NFKC').replace(/\p{Script=Latin}+/gu,s=>s.normalize('NFD').replace(/\p{M}/gu,''))
  .replace(/https?:\/\/\S+|<[^>]+>|&\w+;/gi,' ')
  .replace(/\s+/g,' ').trim()
  .replace(/^(?:according to |as reported by )(?:the )?[^,]{1,52},\s*/i,'')
  .replace(/^(?:据|根据)[^，,:：]{1,20}(?:报道|消息|称)[，,:： ]+/,'')
  .replace(/^(?:unlike|compared (?:with|to)|in contrast (?:with|to)) [^,]{1,40},\s*/i,'')
  .replace(/^与[^,，]{1,15}相比[,，]\s*/,'')
  .replace(/^(?:the )?(?:korea herald|korea times|japan times|agencia brasil|bbc news|korea joongang daily|yonhap news agency|south china morning post)(?: reports?(?: that)?\s+|\s*[|:–—-]\s*)/i,'')
  .replace(/\b(?:south[\s-]+east|southeast)[\s-]+asia/ig,'southeast asia')
  .replace(/\b(?:south|central|latin|north)[ -]america(?:ns?)?\b/ig,m=>m.toLowerCase().replace('-',' ').replace(' ','_'))
  .replace(/\bamerica (?:do sul|del sur)\b/ig,'south_america')
  .replace(/([南北拉])美国家/g,'$1美各国').replace(/中?东欧/g,'欧洲').replace(/发展中国家/g,'发展中各国')
  .replace(/^(?:据|根据)?(?:韩国|中国|日本|美国|英国|法国|德国|巴西)(?:[《「].{1,18}[》」]|媒体|记者|通讯社|日报)(?:称|消息|报道|透露)[,，:： ]*/,'')
  .replace(/(?:^|\s)(?:据)?(?:韩联社|新华社|共同社|美联社|法新社|路透社|Agence France-Presse|Yonhap|Reuters|AP\b|Xinhua|Kyodo)(?:电|报道|消息)?(?:\s*[：:，,–—-])?/gi,' ')
  .replace(/^(?:【|\[)(?:快讯|快报|速报|独家|综合|속보|단독|종합|breaking|update \d+)(?:】|\])\s*/i,'')
  .replace(/\s+(?:[|｜]|[-–—])\s+(?:the )?(?:korea herald|korea times|japan times|agencia brasil|bbc news|korea joongang daily|yonhap news agency|south china morning post)$/i,'')
  .replace(/(?:[（(][^（）()]{0,40}(?:记者|通讯员|연합뉴스|特派员|记者站)[^（）()]{0,45}[）)]|(?:SEOUL|TOKYO|BEIJING|WASHINGTON|LONDON|PARIS|NEW YORK|BRASILIA)[, ]+[^–—\n]{0,40}\((?:Yonhap|AP|AFP|Reuters)\)\s*[-–—]+)/gi,' ')
  .replace(/(?:[,，;；]?\s*(?:unlike |second only to |仅次于|compared (?:with|to) |in contrast (?:with|to) |according to |as reported by |据.{0,15}(?:媒体|日报|通讯社)报道|相比之下|与.{1,10}相比|不同于|另据|参见|相关阅读|相关报道|延伸阅读|read more|related stories|also read|veja tambem|leia tambem|saiba mais|함께 읽기|관련 기사)).*$/i,'')
  .replace(/\b(?:UK|US|EU|U\.S\.)\s*(?:dollars?|currency|dollar-equivalent|[$£€])\s*(?=\d)/gi,' ')
  .replace(/\bJordan (?:Smith|Peterson|Poole|Henderson|Spieth|Chiles|Clarkson|Bardella)\b|\b(?:Michael|Air) Jordan\b|迈克尔·?乔丹/gi,' ')
  .trim();
}
function ids(s){
 return places.flatMap((rules,i)=>rules.some(rule=>rule.test(s))?[REGION_IDS[i]]:[]);
}
const outside=/印度(?!尼西亚)|新德里|不丹|孟加拉国|巴基斯坦|尼泊尔|斯里兰卡|阿富汗|哈萨克斯坦|乌兹别克斯坦|吉尔吉斯斯坦|塔吉克斯坦|土库曼斯坦|中亚|(?<!东)南亚(?!洲)|古巴|海地|牙买加|哥斯达黎加|巴拿马|加勒比|\b(?:india[n]?|pakistan[i]?|afghanistan|nepal|sri lanka|bangladesh|central asia|south asia|caribbean|cuba|jamaica|panama|haiti|costa rica)\b/i;
export function regionId(raw){
 const id=String(raw||'').trim().toLowerCase();
 if(REGION_IDS.includes(id))return id;
 if(Object.hasOwn(codes,id))return REGION_IDS[codes[id]];
 const index=REGION_LABELS.indexOf(id);
 if(index>=0)return REGION_IDS[index];
 if(!id||id.length>48)return undefined;
 const [one,...rest]=ids(clean(id));
 return !rest.length?one:undefined;
}
export function eventRegions(original,translated='',excerpt=''){
 // Headlines decide. A secondary mention in an RSS footer, country of
 // publication or AI analysis cannot expand the scope of a localized headline.
 const raw=clean(original),localized=clean(translated);
 const direct=ids(raw);
 if(direct.length)return direct;
 if(outside.test(raw))return [];
 const translatedIds=ids(localized);
 if(translatedIds.length)return translatedIds;
 if(outside.test(localized))return [];
 // Use only the lead, and abstain if it lists competing locations.
 const lead=clean(String(excerpt||'').slice(0,500)).replace(/\bU\.S\./g,'US').split(/[。！？!?]|[.]\s/)[0].slice(0,240);
 if(!lead||outside.test(lead))return [];
 const indirect=ids(lead);
 return indirect.length===1?indirect:[];
}
