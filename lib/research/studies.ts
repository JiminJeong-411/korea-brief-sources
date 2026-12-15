import filings from './label-filings.json';
import {policies} from './policy';

export const benchmarks=filings.flatMap(f=>f.years.map(y=>({
 company:f.company,year:y.year,sales:y.sales/f.divisor,domestic:y.domestic/f.divisor,
 operating:y.profit/f.divisor,share:100*(1-y.domestic/y.sales),margin:100*y.profit/y.sales,url:("url" in y&&y.url)||f.url
})));
const japanLetter='https://hybecorp.com/archive/20WV489ETCG3frn4HF5XycszZ8B0xzl82AyrT88YIQ8vGF9Y1Th3TZIoqJ6dfP91QlwYrfPlCtGTEEejtOjXOqCT9fxsSDxgMQYrRs45WfmPbJni9U9q3K7wQgnFubHq.pdf';
const policy=(id:string)=>policies.find(p=>p.id===id)!;
export const studies=[
 {id:'resilience',sector:'culture',firms:['hybe','sm','jyp','yg'],
  title:['海外收入占比上升，营业利润率就更稳吗？','Does a larger overseas share protect K-pop margins?'],
  lead:['对比四家韩国音乐公司三年合并报表。2025 年，HYBE 和 SM 的海外占比都上升，营业利润率却走向相反。','Three fiscal years, four Korean music companies. In 2025 HYBE and SM both earned more of their sales abroad, yet their operating margins moved in opposite directions.'],
  sections:[
  ['问题与机制','Question and mechanism','海外业务可能分散单一市场的需求冲击，但制作、巡演与当地团队的先期成本也可能放大利润波动。先检验一个较弱的命题：海外占比提高时，企业当年的营业利润率是否至少维持不变？','Entering more markets could diversify demand. Production commitments, touring and local staffing could also amplify costs. A first test asks whether a larger share abroad coincided with a stable or higher operating margin.'],
  ['案例与口径','Cases and measures','取 HYBE、SM、JYP、YG 合并口径的 2023 至 2025 财年，先逐家公司比较，再看方向是否一致。将非韩国收入占比作为国际化代理变量，营业利润率代表当期经营表现。YG 披露的是出口口径，不将其与按客户所在地划分的收入等同。','Compare each firm with itself in FY2023–FY2025 before comparing directions across firms. Non-domestic revenue share proxies for internationalization. Operating margin captures current performance. YG reports exports, which need not track the location of the final customer.'],

  ['2023 → 2024：共同回落','2023 → 2024: a common decline','HYBE 的海外占比从 63.8% 升至 66.3%，营业利润率从 13.6% 降至 8.2%。JYP 和 SM 也出现方向相反的变化。YG 的出口占比从 47.3% 降至 38.9%，且营业利润转负。这一组对照不支持用海外占比单独预测利润率的方向。','At HYBE the overseas share rose from 63.8% to 66.3% while operating margin fell from 13.6% to 8.2%. JYP and SM show the same divergence. At YG the export share fell from 47.3% to 38.9% and operating income turned negative. Overseas share alone does not sort these cases by the direction of margin change.'],
  ['2024 → 2025：相同方向，不同结果','2024 → 2025: a divergence','HYBE 的海外占比升至 72.7%，营业利润率却从 8.2% 降至 1.9% [1]。同期，SM 的海外占比从 32.6% 升至 35.9%，营业利润率从 8.8% 回升至 15.6% [2]。YG 出口比重和利润率同时反弹 [4]，JYP 的海外占比则基本持平 [3]。据此，更值得追问的是各家公司承担了哪些进入成本、何时确认收入，以及谁保留版权和分销收益。','HYBE’s non-domestic share reached 72.7%, but its operating margin fell from 8.2% to 1.9% [1]. At SM the share rose from 32.6% to 35.9%, while margin recovered from 8.8% to 15.6% [2]. YG recovered on both measures [4]. JYP’s overseas share was roughly flat [3]. A more useful comparison asks who bears entry costs, when revenue is recognized and who retains rights and distribution income.'],
  ['反例与替代解释','Alternative explanations','以 2023 至 2024 年为例，比例上升也可能来自本土销售下降。HYBE 的韩国收入从 788.3 降至 759.1 十亿韩元；JYP 同期从 250.9 增至 256.0 十亿韩元，不能用同一原因解释两家公司。还应核对回归排期、巡演结算时点、并购和汇率。','In 2023–24 a rising overseas share could also reflect falling domestic sales. HYBE’s domestic revenue fell from KRW 788.3bn to 759.1bn; JYP’s rose from 250.9bn to 256.0bn. The same explanation cannot cover both. Check release cycles, tour settlement dates, acquisitions and exchange rates.'],
  ['下一步验证','Limits and next test','三个年度、两次变化不足以衡量长期财务韧性，更不足以做因果推断。下一步固定会计口径，补齐至少五个财年，以营业利润率波动、经营现金流与负债率交叉验证；将分散到多个市场与集中于单一海外市场分别编码。','Three annual observations per firm cannot establish resilience or causality. Extend to at least five fiscal years on a consistent accounting basis. Compare margin volatility, operating cash flow and leverage. Code geographic diversification separately from dependence on a single foreign market.']
  ],refs:filings.map(f=>[f.company+' · '+(f.company==='JYP'?'DART':'KRX')+' FY2025',f.url]).concat([['JYP · KRX FY2024','https://kind.krx.co.kr/external/2025/03/17/000723/20250317003160/11011.htm']])},
 {id:'japan',sector:'culture',firms:['hybe','sm'],
  title:['进入日本市场：输出艺人，还是在当地建立能力？','Exporting artists or building local capabilities in Japan?'],
  lead:['HYBE 与 SM 的公开材料说明，本土化可以发生在人才培养、版权运营和粉丝服务等不同环节。','HYBE and SM describe localization at different points in talent development, rights management and fan services.'],
  sections:[
  ['比较设计','Design','将本土化定义为由当地机构持续承担的业务职能。面向日本发行一张专辑属于市场进入，但仅凭发行地点不认定团队在当地培养。将战略意图、实际运营和财务结果分开编码。','Define localization as an ongoing business function performed locally. A release in Japan counts as market entry, but does not establish local talent development. Code stated intent, operating activity and financial outcomes separately.'],
  ['两种一手证据','Two kinds of primary evidence','HYBE 2.0 股东信提出在日本培育本地人才 [1]，这是管理层的计划。SM 日本公司业务页列出艺人管理和粉丝俱乐部等业务 [2]，这是企业自述的职能。文件性质不同，不能据此断言哪家公司本土化更深。','HYBE’s 2.0 letter discusses developing local talent in Japan [1]. That is management intent. SM Japan lists management and fan clubs among its activities [2]. These are self-described operations. The documents serve different purposes and cannot rank the firms.'],

  ['可以量化到哪一步','A measurable boundary','SM 的地区披露显示，2024 年日本收入约为 143.58 十亿韩元，占合并营收约 14.5% [3]。这个数包含不同业务，不能当作当地培养艺人的直接收益。若另一家公司只披露亚洲合计，不能把整个区域填到日本一栏。','SM disclosed about KRW 143.58bn of Japanese revenue for FY2024, around 14.5% of consolidated sales [3]. The number covers multiple activities. It cannot isolate returns on locally trained talent. An Asia total for another firm cannot substitute for Japan sales.'],
  ['反证与决策','What would change the assessment','对同一时期的本地出道项目、韩国艺人的日本发行和续订会员分别记录合作方、运营方与可比收入。若单纯引进成熟艺人也能实现相近留存，则需要重新评估建设本地团队的边际价值。','Match local debuts and imported releases over the same period. Record operators, partners, comparable sales and membership renewals. If imported acts sustain similar retention, reassess the incremental value of a local team.']
  ],refs:[['HYBE 2.0 · Letter to shareholders',japanLetter],['SM Entertainment Japan · Business','https://smej.co.jp/english/company/business/'],['SM · KRX FY2025, geographic revenue',filings[1].url]]},
 {id:'markets',sector:'culture',firms:['hybe','sm','jyp','yg','cj-enm'],
  title:['中韩文化交流变化与市场分散','Cultural exchange and market diversification'],
  lead:['日本和北美的新增业务是在分散风险，还是由全球巡演周期推动？','Do new activities in Japan and North America diversify exposure or reflect a touring cycle?'],
  sections:[['观察单位','Unit of analysis','按公司、市场和季度编码已确认的演出、授权和本地制作项目。把政策文件与商业公告分开核对，不以缺少报道推断市场关闭。','Code confirmed shows, licenses and local productions by firm, market and quarter. Check policy and business announcements separately. News silence is not evidence of market closure.'],
  ['验证','Test','将有中国业务披露的公司与无可比披露者分组，控制艺人排期；若只有亚洲合计，标为无法识别。','Separate firms disclosing China revenue and adjust for artist schedules. Mark Asia-only totals as unidentifiable.']],
  refs:[['MCST · International cultural policy',policy('culture').url],['JYP · DART FY2025',filings[2].url]]},
 {id:'platforms',sector:'culture',firms:['hybe','sm'],
  title:['Weverse 与 bubble：两种粉丝关系','Weverse and bubble: two models of fan engagement'],
  lead:['比较商品交易与艺人消息服务的用户路径，区分产品功能和盈利能力。','Compare merchandise and artist messaging without equating product design with profitability.'],
  sections:[['对照方法','Comparison','以同一市场可见的官方商品页面与消息服务为起点，记录支付频率、平台角色、语言支持及退款规则。','Start with official storefronts and messaging services in the same country. Record billing frequency, platform role, languages and refunds.'],
  ['局限','Limits','用户访问和下载量都不能代替付费留存，缺少可比的分部利润则不做盈利排序。','Visits and downloads cannot establish paid retention. Do not rank profits without comparable segment results.']],
  refs:[['Weverse Shop','https://weverse.co/weverseshop'],['DearU · bubble','https://www.dear-u.co/en/pages/business_bubble.php']]},

 {id:'autos',sector:'cars',firms:['hyundai-motor','kia'],
  title:['关税与韩系车的美国生产布局','Tariffs and US production by Korean automakers'],
  lead:['如何区分关税后的投资与早已计划的产能扩建？','How can we distinguish new investment from previously committed capacity?'],
  sections:[['时间线','Timing','以实施通知中列明的适用日为时间节点，逐项核对董事会决定和工厂投产时间。公告日不能代替实际投资日。','Use the applicability date in the notice. Cross-check board decisions and plant openings. Announcement dates are not investment dates.'],
  ['对照','Comparison','按车型原产地比较，区分价格、销量和产品组合。排除事前已承诺的扩建项目，再检查结论是否改变。','Match models by origin. Separate prices, volumes and mix. Test sensitivity to excluding previously committed projects.']],
  refs:[['Federal Register · 2025-21940',policy('autos').url],['Hyundai Motor · IR','https://www.hyundai.com/worldwide/en/company/ir']]},
 {id:'rules',sector:'chips',firms:['samsung','sk-hynix','samsung-sdi','lg-energy','naver','kakao'],
  title:['产业政策怎样传导到企业？','How does industrial policy reach firms?'],
  lead:['对照芯片、电池和 AI：将一项制度变化追踪到可核实的企业行为。','Trace chip, battery and AI policy to independently verifiable business decisions.'],
  sections:[['方法','Method','每项政策分别记录提案、通过、生效、适用范围和首次相关公告。不要混用自愿投资与强制义务。','Separate proposals, adoption, effective dates, scope and the first relevant disclosure. Distinguish voluntary investment from obligations.'],
  ['替代解释','Alternative','将相同产业中适用范围不同的企业作比较，记录全球需求周期、技术替代与补贴到期。','Compare firms facing different coverage in the same sector. Record demand, technology substitution and expiring subsidies.']],
  refs:['chips','batteries','ai'].map(id=>[policy(id).source,policy(id).url])}
];
