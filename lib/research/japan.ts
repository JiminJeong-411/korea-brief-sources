import filings from './label-filings.json';
const japanLetter='https://hybecorp.com/archive/20WV489ETCG3frn4HF5XycszZ8B0xzl82AyrT88YIQ8vGF9Y1Th3TZIoqJ6dfP91QlwYrfPlCtGTEEejtOjXOqCT9fxsSDxgMQYrRs45WfmPbJni9U9q3K7wQgnFubHq.pdf';

// KRX FY2025, SM consolidated segment note, "지역에 대한 공시".
// Keep the published thousands of KRW intact and round only at rendering time.
export const japanSales=[
 {year:2024,japan:143577547,total:989725343},
 {year:2025,japan:158627110,total:1174934814}
].map(r=>({...r,share:r.japan/r.total*100}));
const [a,b]=japanSales;
export const change={japan:100*(b.japan/a.japan-1),total:100*(b.total/a.total-1),points:b.share-a.share,increment:100*(b.japan-a.japan)/(b.total-a.total)};
const jpGrowth=change.japan.toFixed(1),totalGrowth=change.total.toFixed(1),increment=change.increment.toFixed(1);
export const japanStudy={
 id:'japan',sector:'culture',firms:['hybe','sm'],
 title:['演唱会散场之后，谁还留在日本？','After the encore, what stays in Japan?'],
 lead:['HYBE 与 SM 的日本市场进入策略：从 &TEAM、NCT DREAM 和 NCT WISH，看一家韩国娱乐公司如何把一次海外发行变成可以重复经营的生意。','How HYBE and SM enter Japan: what &TEAM, NCT DREAM and NCT WISH reveal about turning an overseas release into a repeatable business.'],
 sections:[
 ['一场比出道更早的巡演','A tour before the debut',
 '2023 年 10 月 8 日，东京涩谷的 LINE CUBE 同一天排了两场演出。海报上的组合还叫 NCT NEW TEAM。直到第二年 1 月，SM 才正式公布 NCT WISH 这个名字。2 月 21 日，组合在日韩两地同时出道。[1][2]\n\n如果把“日本出道日”当成进入市场的第一天，整段出道前的售票、排期和观众接触就会从研究中消失。即便是同一家公司的 NCT DREAM，也在 2022 年 11 月开始日本巡演，早于 2023 年 2 月的日本正式出道。不同的是，他们在韩国出道已经六年多。[2]\n\n这两个项目引出了一个更有用的问题：一家韩国公司去日本，哪些工作可以留在首尔，哪些值得交给一支常驻日本的团队？',
 'On 8 October 2023, LINE CUBE SHIBUYA in Tokyo listed two shows by a group still billed as NCT NEW TEAM. SM announced the name NCT WISH the following January. The group debuted in Korea and Japan on 21 February 2024. [1][2]\n\nTreating the Japanese debut as the entry date would erase months of scheduling, ticket sales and audience contact. NCT DREAM also began touring Japan in November 2022, before its Japanese debut in February 2023. But that group already had more than six years of experience since its Korean debut. [2]\n\nThe contrast suggests a practical question. Which functions can a Korean label run from Seoul, and which justify a permanent team in Japan?'],
 ['日本市场的两种时间表','Two commercial calendars',
 '日本唱片协会估算，2025 年日本实体音乐产品和数字音乐的合计销售额为 3,988 亿日元，其中 CD 约 1,686 亿日元，订阅流媒体约 1,377 亿日元。这是包含非会员公司估算值的录制音乐市场口径，不包括整个演出和周边市场。[3]\n\n实体发行需要围绕发售日协调制作、零售渠道和宣传；会员服务则要在两张唱片之间持续提供订阅理由。前一项工作可以按项目与当地伙伴合作。后一项工作如果每次巡演都重新找人接手，就很难知道去年的购票者今年是否还愿意回来。',
 'The Recording Industry Association of Japan estimates 2025 domestic physical and digital music sales at ¥398.8 billion, including about ¥168.6 billion in CDs and ¥137.7 billion in subscription streaming. Its estimate includes non-members and does not measure the full live or merchandise market. [3]\n\nA release ties manufacturing, retail distribution and publicity to one date. Membership needs a reason to renew between releases. A label can contract out a launch. If the team handling fans changes on every tour, finding out whether last year’s buyers returned becomes harder.'],
 ['HYBE：把培养新人的工作带进日本','HYBE: building a local talent pipeline',
 'HYBE 在给股东的战略信中回顾，&TEAM 于 2022 年 12 月出道，早期通过地方小型演出等方式接触日本观众，约一年七个月后走上了体育馆巡演的舞台。这是管理层对项目历程的叙述，无法单独证明小型演出带来了后续的票房增长。[4]\n\n更值得看的是第二份材料。HYBE 的 2025 年报把日本的 YX LABELS 和 JCONIC 列在艺人培养和音乐制作业务下，HYBE JAPAN 则统筹当地唱片、内容、周边、演出和粉丝俱乐部业务。两份文件合在一起，说明公司在日本安排了从培养新人到组织销售的多项职能。[5]\n\n对下一组新人而言，这种安排的潜在价值在于复用。比如，首轮小型演出中积累的场地方联系、不同城市的售票节奏以及媒体合作经验，能否让第二个项目更快找到合适的观众？如果每换一个团都得从头开始，设立当地公司的好处就小得多。',
 'HYBE describes &TEAM’s December 2022 debut, early appearances in smaller Japanese towns and an arena tour about nineteen months later. That is management’s account of the sequence. It does not isolate the effect of small shows on later ticket sales. [4]\n\nA separate filing clarifies the division of work. HYBE’s FY2025 report lists YX LABELS and JCONIC in Japan under artist development and music production. HYBE JAPAN coordinates recorded music, content, merchandise, concerts and fan clubs. Together the documents identify several functions that the company has placed in Japan. [5]\n\nThe potential return is clearest for the next act. Could the next team reuse venue relationships, city-level booking experience and media contacts to reach an audience faster? A subsidiary adds less if each act has to start again.'],
 ['SM：同一个品牌，两条进入路径','SM: one brand, two routes',
 'NCT DREAM 可以带着已有曲目和知名度进入日本。NCT WISH 则从出道前节目《LASTART》、巡演安排一路走向日韩同步出道。两组都能借用 NCT 品牌，但日本观众接触它们的时间点不同。对后者而言，观众甚至可以在组合正式命名之前参与第一轮购票。[1][2]\n\nSM 日本公司列出的业务包括在日艺人管理、粉丝俱乐部网站运营、日本原创音乐产品的策划制作与发行。它有能力把一次演出之后的宣传、发片和会员活动排进同一张日历。公开资料却没有说明每个项目的预算由谁批准，或日本团队能否独立决定选曲。[6]\n\n因此，用“HYBE 培养新人、SM 输出成熟艺人”来区分两家公司会误读 SM。差别更适合放到具体项目上考察：项目开始时已经有多少可借用的品牌声誉？日本团队从哪个阶段开始接触观众？',
 'NCT DREAM arrived with an established catalogue. NCT WISH moved from the pre-debut programme LASTART and a tour schedule to a simultaneous launch in Japan and Korea. Both could draw on the NCT brand, but their audience in Japan met them at different stages. Fans of the latter could apply for tickets before the group had its permanent name. [1][2]\n\nSM Entertainment Japan lists artist management, fan club websites and the planning, production and distribution of Japanese music products. Those functions can connect a show to the next release and membership cycle. The public description does not identify who approves each budget or who has final say on songs. [6]\n\nCalling HYBE a developer and SM an exporter would miss variation within SM. A closer comparison asks how much brand recognition each project inherits and when the local team begins interacting with fans.'],
 ['一张会员票，能证明什么？','What does a presale prove?',
 '两个项目都留下了可直接核对的交易规则。NCT WISH 的日本会员在 2025 年 8 月底获得追加场次的第二轮优先申请资格，受理期内新入会并付款的人也可以参加。&TEAM 的 2026 年 9 月会员抽选公告则说明了会员资格有效期和演出当日核验要求。[7][8]\n\n这让我们看到了两种可能的收入。想买票的观众可能为了抽选临时入会，也可能在演出结束后继续订阅。售票期里，两种人的行为看起来几乎一样。真正能区分他们的，是下一次没有热门演出可抢时的续费记录。公告只证明会员权益存在，不能告诉我们有多少人留下来。',
 'Two published ticket rules show what membership buys. In August 2025, NCT WISH offered Japanese members a second presale for additional shows. New members who paid during the application window could enter. A September 2026 &TEAM notice set out membership validity and show-day checks. [7][8]\n\nA fan might join just for a ticket lottery or keep paying after the concert. During the sale, both behaviours look much the same. Renewal when there is no sought-after presale would separate them. The notices establish access rules, not retention rates.'],
 ['日本收入增长了，占比为什么反而下降？','Why did sales rise while Japan’s share fell?',
 'SM 将日本单列在合并财报的地区收入表中。2025 年日本收入同比增长 '+jpGrowth+'%，集团总收入同期增长 '+totalGrowth+'%。日本业务仍在扩大，只是其他市场加起来增长得更快。按两年的收入差额计算，集团每新增 100 韩元收入，约有 '+increment+' 韩元来自日本。[9]\n\n这组数既不能证明日本战略失败，也不能把全部增量记在 NCT WISH 名下。财报没有把各组合、日本会员和演出的利润拆开。HYBE 在同年年报的地区收入表中将韩国单列，另列“亚洲”，该项占 40.62%。把这个百分比当作日本占比去和 SM 比较，会把其他亚洲市场也算进去。[5]',
 'SM reports Japan separately. Its Japanese revenue grew '+jpGrowth+'% in FY2025, while consolidated revenue grew '+totalGrowth+'%. The Japanese business expanded, but the rest of the group grew faster in aggregate. Japan accounted for about KRW '+increment+' of every KRW 100 in incremental group revenue. [9]\n\nThe change neither demonstrates a failed strategy nor identifies NCT WISH as the source of growth. The table does not isolate act-level profit, membership or touring. HYBE reports Korea separately and an Asia category representing 40.62% of sales. Treating that category as Japan would include other markets in the comparison. [5]'],
 ['下一笔预算该投在哪里？','Where should the next investment go?',
 '如果一家韩国厂牌只有一组成熟艺人准备赴日，我会先与当地伙伴做发行和演出，合同中明确谁负责会员服务、谁能取得匿名的续订与复购汇总。演唱会结束后的第一份复盘，除了票房，还应列出新入会者在下一续订期的留存率。\n\n如果厂牌有第二组新人即将推出，再评估常驻制作团队。可把两组艺人在日本首次售票后的十二个月作为同长窗口，分别记录获客开支、复购人数和扣除场租、渠道分成、营销及常驻团队成本后的贡献。比较时还要单列出道前已有粉丝规模、演出场次和团体品牌，避免把既有知名度的作用误算成当地团队的功劳。\n\n什么结果会改变判断？如果第二组新人沿用同一团队后，每名留存用户的成本仍未下降，而且在没有预售的月份，会员续订也没有改善，就应推迟扩编。对现有公开证据，最有把握的判断是两家公司都把多个业务环节放进了日本。至于哪种组织方式更赚钱，公开材料还无法回答。',
 'For a label with one established act, I would start with a distribution and touring partner. The agreement should specify who serves members and who receives anonymised renewal and repeat-purchase totals. The first post-tour review should include the share of new members retained at the next renewal.\n\nWhen a second act is ready, test the case for a permanent production team. Compare each act over twelve months following its first ticket sale in Japan. Track acquisition spending, repeat buyers and contribution after venues, distribution, marketing and local team costs. Record pre-existing audiences, show counts and shared branding to avoid crediting the local team for inherited demand.\n\nWhat would change that decision? If reusing the team fails to reduce cost per retained fan and renewals do not improve outside presales, postpone additional hiring. The documents show that both groups operate several functions in Japan. They do not establish which structure earns more.'],
 ['研究口径与局限','Scope and limitations',
 '本文以艺人项目为比较单位，用公司文件核查组织职能，用官网日程和票务条款核查市场活动，用年报核查收入规模。排期包含取消场次，因此不按排期推算实际观众人数。&TEAM、NCT DREAM 与 NCT WISH 的品牌积累、出道时期和艺人构成不同，案例可用于识别经营方式，不能据此估计本土化对利润的因果效应。下方滚动新闻与集团季报单独更新，不改写本文的年度比较。',
 'The unit of comparison is the artist project. Corporate disclosures identify functions, official schedules and ticket terms identify market activity, and annual reports establish revenue scale. Schedules include cancellations, so no attendance is inferred. The acts differ in brand history, launch timing and composition. These cases identify operating choices, not a causal effect on profit. The live tracker below updates separately from this annual comparison.']
 ],
 refs:[
  ['NCT · LASTART pre-debut tour, 2023 schedule','https://nct-jp.net/en/live/tour.php?id=1002368'],
  ['NCT Japan · NCT DREAM / NCT WISH profiles','https://nct-jp.net/ja/profile/'],
  ['RIAJ · 2025 domestic recorded music market, sales estimates','https://www.riaj.or.jp/news/press/94d112e4-697a-4990-9f80-a721d1f5a921/'],
  ['HYBE · Letter to shareholders, HYBE 2.0, pp. 4–5',japanLetter],
  ['HYBE · FY2025, subsidiaries and geographic sales (KRX)',filings[0].url],
  ['SM Entertainment Japan · Management, fan clubs and music','https://smej.co.jp/english/company/business/'],
  ['NCT WISH · 2025 Japan presale eligibility','https://nct-jp.net/news/detail.php?id=1127712'],
  ['&TEAM · LUNÉ presale terms, September 2026','https://www.andteam-official.jp/ticket/8daee3c24e09'],
  ['SM Entertainment · FY2025, consolidated notes / 지역에 대한 공시 (KRX)',filings[1].url]
 ]
};
