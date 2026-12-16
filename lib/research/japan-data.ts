import filings from './label-filings.json';
import {japanStudy} from './japan';

export const revision='2026-12-16';
type Cell=string|number|null;
type Sheet={name:string;fields:string[];rows:Cell[][]};
type Figure={section:number;title:string;unit:string;legend:string[];bars:[string,...(number|null)[]][];note:string;refs:number[];limit?:number};
const months=[
 // Source [1]: each dated row once, including cancellations.
 ["2023-10-08","Tokyo",2,false],
 ["2023-10-09","Tokyo",2,false],
 ["2023-10-25","Hyogo",1,false],
 ["2023-10-26","Hyogo",1,false],
 ["2023-10-28","Chiba",1,true],
 ["2023-10-29","Chiba",2,true],
 ["2023-10-30","Chiba",1,true],
 ["2023-11-09","Aichi",1,false],
 ["2023-11-10","Aichi",1,false],
 ["2023-11-16","Osaka",1,false],
 ["2023-11-17","Osaka",1,false],
 ["2023-11-25","Ishikawa",2,false],
 ["2023-11-26","Ishikawa",2,false],
 ["2023-12-03","Fukuoka",2,false],
 ["2023-12-04","Fukuoka",1,false],
 ["2023-12-07","Hiroshima",1,false],
 ["2023-12-09","Okayama",2,false],
 ["2023-12-10","Okayama",2,false],
 ["2023-12-19","Hokkaido",1,false],
 ["2023-12-20","Hokkaido",1,false],
] as const;
export const tour=months.map(([day,place,slots,cancelled])=>({day,place,slots,cancelled}));
const active=tour.filter(x=>!x.cancelled);
const intervals=[
 ['TWICE','announcement','2017-02-24','JP debut','2017-06-28',36],
 ['NiziU','digital','2020-06-30','debut','2020-12-02',25],
 ['NEXZ','global debut','2024-05-20','JP debut','2024-08-21',26],
 ['NCT WISH','first listed tour date',tour[0].day,'debut','2024-02-21','1;2'],
 ['&TEAM','preorder','2022-09-04','debut','2022-12-07',29],
 ['&TEAM','membership','2022-10-20','debut','2022-12-07','29;30']
] as const;
export const lags=intervals.map(r=>(Date.parse(r[4])-Date.parse(r[2]))/86400000);
const memberSeries=[[2020,194400,78255],[2021,193638,89538],[2022,202349,105018],[2023,220722,116498],[2024,205151,123301]];
const mix=[
 ['CD','CD',168619],['黑胶','Vinyl',8847],['其他音频','Other audio',605],['实体音乐影像','Video discs',50715],
 ['下载','Downloads',11410],['订阅','Subscriptions',137736],['广告','Advertising',20220],['其他数字','Other digital',601]
] as const;
export const totalMix=mix.reduce((s,r)=>s+r[2],0);
const shipments=[['2024',89.8,291.8,17],['2025',80.6,301.7,18],['2026 H1',45.61,257.48,19]] as const;
const shows={previous:29,misamo:2,niziu:12,day6:4,concertPct:-52.7,merchPct:32.8};
const showIndex=100*(shows.misamo+shows.niziu+shows.day6)/shows.previous;
const legacy:Record<string,[number,number|null,number][]>={
 HYBE:[[1255926,null,190248],[1776154,594926,236908]],
 SM:[[701563172,521635471,67520136],[850769309,636212156,91007611]],
 JYP:[[193899562,102714696,57903761],[345892110,180849268,96631540]]
};
const smJapan:Record<number,number>={2021:75526258,2022:100987770,2023:130176427,2024:143577547,2025:158627110};
const source:Record<string,number[]>={HYBE:[15,15,5,5,5],SM:[10,10,11,9,9],JYP:[12,12,13,14,14]};
export const groups=filings.filter(f=>Object.hasOwn(legacy,f.company)).flatMap(f=>{
 const first=legacy[f.company].map(([sales,domestic,profit],i)=>({year:i+2021,sales,domestic,profit}));
 return [...first,...f.years.filter(y=>y.year>=2023&&y.year<=2025)].map(({year,sales,domestic,profit})=>({
  firm:f.company,year,sales,domestic,profit,unit:f.divisor===1000?'KRW million':'KRW thousand',
  foreign:domestic===null?null:100*(1-domestic/sales),margin:100*profit/sales,
  japan:f.company==='SM'?smJapan[year]:null,ref:source[f.company][year-2021]
 }));
});
export const smRows=groups.filter(r=>r.firm==='SM').map(r=>({...r,share:100*r.japan!/r.sales,foreignShare:100*r.japan!/(r.sales-r.domestic!)}));
export const sheets:Sheet[]=[
 {name:'timing',fields:['project','from','date1','to','date2','days','refs'],rows:intervals.map(([a,b,c,d,e,f],n)=>[a,b,c,d,e,lags[n],f])},
 {name:'RIAJ_members',fields:['year','physical_production_JPY_m','digital_sales_JPY_m','ref'],rows:memberSeries.map(r=>[...r,16])},
 {name:'RIAJ_2025',fields:['category','sales_JPY_m','pct','ref'],rows:mix.map(r=>[r[1],r[2],100*r[2]/totalMix,3])},
 {name:'tour',fields:['date','prefecture','slots','marked_cancelled','retained_slots','ref'],rows:tour.map(r=>[r.day,r.place,r.slots,Number(r.cancelled),r.cancelled?0:r.slots,1])},
 {name:'JYP_Q1_2025',fields:['metric','value','ref'],rows:Object.entries(shows).map(([k,v])=>[k,v,32])},
 {name:'financials',fields:['firm','FY','unit','sales','domestic','operating_profit','Japan','foreign_pct','margin_pct','ref'],rows:groups.map(r=>[r.firm,r.year,r.unit,r.sales,r.domestic,r.profit,r.japan,r.foreign,r.margin,r.ref])},
 {name:'HYBE_2021',fields:['unit','domestic_contract','domestic_rent','unassigned_online','sales','ref'],rows:[['KRW million',214292,365,360278,1255926,15]]},
 {name:'SM',fields:['FY','Japan_KRW_thousand','Japan_pct_of_total','Japan_pct_of_foreign','ref'],rows:smRows.map(r=>[r.year,r.japan,r.share,r.foreignShare,r.ref])},
 {name:'exports',fields:['period','Japan_USD_m','world_USD_m','Japan_pct','ref'],rows:shipments.map(([p,j,w,r])=>[p,j,w,100*j/w,r])},
 {name:'references',fields:['ref','citation','url'],rows:japanStudy.refs.map(([s,url],n)=>[n+1,s,url])}
];
export function figures(en:boolean):Figure[]{
 const t=(z:string,e:string)=>en?e:z;
 const tags=en?['Announcement','Digital','Global','Tour','Preorder','Membership']:['预告','先行','全球','巡演','预订','入会'];
 const prefectures:Record<string,string>={Tokyo:'东京',Hyogo:'兵库',Chiba:'千叶',Aichi:'爱知',Osaka:'大阪',Ishikawa:'石川',Fukuoka:'福冈',Hiroshima:'广岛',Okayama:'冈山',Hokkaido:'北海道'};
 return [
 {section:3,title:t('发行之前，哪些行动已经开始？','What began before release?'),unit:t('日','days'),legend:[],
  bars:intervals.map((r,n)=>[r[0]+' · '+tags[n],lags[n]]),
  note:t('从各行所列行动到出道日。NEXZ 为全球与日本出道间隔。各行起点不同，不能据此判断优劣。','Intervals end at debut. NEXZ measures global to Japanese debut. Different starting events preclude ranking.'),refs:[1,2,25,26,29,30,36]},
 {section:4,title:t('日本会员企业的两条历史序列','Japan: RIAJ member series'),unit:t('十亿日元','JPY bn'),legend:[t('实体生产','Physical production'),t('数字销售','Digital sales')],
  bars:memberSeries.map(([y,p,d])=>[String(y),p/1000,d/1000]),note:t('实体含音乐影像。生产与销售不可视为同一种交易。','Physical includes music video. Production and sales measure different activities.'),refs:[16]},
 {section:4,title:t('2025 年日本录制音乐销售结构','Japan’s recorded music sales in 2025'),unit:'%',legend:[],
  bars:mix.map(r=>[r[en?1:0],100*r[2]/totalMix]),note:t('含非会员估算。分母为八个分项之和 398,753 百万日元。','Includes nonmember estimates. Eight components sum to ¥398,753 million.'),refs:[3]},
 {section:5,title:t('NCT 出道前巡演：公告与取消','NCT pre-debut tour: advertised and retained'),unit:t('场次','slots'),legend:[t('原定','Listed'),t('扣除取消','Excluding cancellations')],
  bars:[...new Set(tour.map(x=>x.place))].map(p=>[en?p:prefectures[p],... [tour,active].map(rows=>rows.reduce((v,x)=>v+(x.place===p?x.slots:0),0))]),
  note:t('一日两演计两场。未标记取消不表示已核实举办。','Double bills count twice. An unmarked slot is not confirmation of performance.'),refs:[1]},
 {section:8,title:t('JYP 日本：收入和确认场数的分歧','JYP Japan: recognition and sales diverge'),unit:'Q1 2024 = 100',legend:[],
  bars:[[t('确认场次','Shows'),showIndex],[t('演出收入','Concerts'),100+shows.concertPct],[t('每确认场次','Per show'),100*(100+shows.concertPct)/showIndex],[t('周边收入','Merchandise'),100+shows.merchPct]],
  note:t('2025 年首季。每确认场次指数 = 演出收入指数 ÷ 场数指数 × 100。非票价。','Q1 2025. Per show = concert index ÷ count index × 100. Not ticket prices.'),refs:[32]},
 {section:9,title:t('集团境外业务与盈利能力','Foreign intensity and profitability'),unit:'%',legend:[t('境外占比','Foreign sales proxy'),t('营业利润率','Operating margin')],limit:100,
  bars:groups.map(r=>[r.firm+' '+r.year,r.foreign,r.margin]),note:t('短横线为不可比值，非零。集团境外占比不等于日本收入占比。','Dash: not comparable, not zero. Overseas revenue covers more than Japan.'),refs:[5,9,10,11,12,13,14,15]},
 {section:9,title:t('SM：日本占比随分母变化','SM: two denominators for Japanese revenue'),unit:'%',legend:[t('占合并收入','Of consolidated sales'),t('占境外收入','Of foreign sales')],
  bars:smRows.map(r=>[String(r.year),r.share,r.foreignShare]),note:t('境外收入 = 合并收入 − 韩国收入。金额见财务底稿。','Foreign sales = consolidated sales less domestic sales. See financials for amounts.'),refs:[9,10,11]},
 {section:10,title:t('韩国实体专辑出口：日本和其他目的地','Korean album exports by destination'),unit:t('百万美元','USD m'),legend:[t('日本','Japan'),t('其余目的地','All others')],
  bars:shipments.slice(0,2).map(([p,j,w])=>[p,j,w-j]),note:t('按韩联社报道的年度值。2026 半年数据只在底稿和补充观察中列出。','Full years as reported by Yonhap. The ledger retains H1 2026 separately.'),refs:[17,18]}
 ];
}
export function japanMarkdown(en:boolean){
 const i=Number(en),s=japanStudy,charts=figures(en);
 const line=(cells:Cell[])=>'| '+cells.map(v=>v??'—').join(' | ')+' |';
 const sections=s.sections.map((a,k)=>[
  '## '+a[i],a[i+2],...charts.flatMap((c,n)=>{
   if(c.section!==k)return [];
   const header=[c.unit,...(c.legend.length?c.legend:[en?'Value':'数值'])];
   return ['### '+(en?'Fig. ':'图 ')+(n+1)+' · '+c.title,[line(header),line(header.map(()=>':---')),...c.bars.map(([label,...nums])=>line([label,...nums.map(x=>x==null?null:+x.toFixed(2))]))].join('\n'),c.note+' '+c.refs.map(r=>'['+r+']').join(' ')];
  })
 ].join('\n\n'));
 return ['# '+s.title[i],revision+(en?' · AI-assisted working paper · Not peer reviewed':' · AI 辅助研究工作稿 · 未经同行评审'),s.lead[i],...sections,'## '+(en?'References':'参考资料'),...s.refs.map(([name,url],n)=>'['+(n+1)+'] '+name+' <'+url+'>')].join('\n\n');
}
