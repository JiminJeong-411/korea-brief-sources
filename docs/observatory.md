# Korea Brief｜研究与数据维护

**不需要运行迁移或改变 Vercel 的数据库。** 继续使用已有的公开读取接口和 GitHub Actions 定时任务。新闻、公司、舆情和日报沿用原表及记录类型。运营者可在 Actions 的 Korea Brief data update 中选择 companies 或 community 加快单个模块刷新；check 不写数据。新英文字段只在新评估时随中文一起生成，不强制重评全部历史。

- 公开研究：/?view=research&study=resilience&lang=en 或 /?view=research&study=japan&lang=zh。简报：/?view=briefs。自动观察和 AI 解读公开，个人笔记只在当前浏览器本地保存。不要把私人笔记提交到公共仓库。
- 可选的署名版本（不影响自动更新）：在专题下打开个人笔记，核对原始披露、重写论证，按需要插入动态证据，保存 Markdown 或 JSON 备份。署名并确认后导出审阅稿。仅在决定公开时，由维护者把导出的单条对象加入 lib/research/reviewed.json 数组，同一 id + language 只保留一条，提交前核对日期、作者、出处、引用和保密信息。合入 main 部署后对应语言显示作者版本。纯文本展示，其他语言仍保留自动跟踪；撤回则从数组移除。网页不能直接改公开署名和状态。
- 固定研究样本：lib/research/label-filings.json，2023–2025 为完整财年，HYBE、SM 与 YG 使用 KRX 年报，JYP 可在 DART 的 2025 年报核对地区附注（2023 年取前一年度报告比较栏），货币统一为 KRW，divisor 是换算为十亿韩元所需除数。SM 和 JYP 的原始单位为千韩元，HYBE 和 YG 为百万韩元。核对 KRX 年报中的地区销售（YG 出口与内需）、合并经营成果和比较期间。更新样本时同时复核 lib/research/studies.ts 正文与来源。
- 数据看板的自定义截止日按韩国时间同时限制入库和事件时间，历史查询展示该截止日已入库的最近 2,000 条新闻记录中符合当前判定的事件。不是历史状态回放。事件按合并后的最近报道日计，重复发布不会逐条相加。图表点击下钻；财报期独立选择，CSV 金额字段见列头。无财报时不补零。
- 政策里的已知节点和原始文件维护在 lib/research/policy.ts。自动匹配只生成相关报道线索。更新节点必须核对主文、修订与适用日期。
- X 韩国榜是可选官方数据源。只有在有访问权限且接受相应 API 计费后才在仓库 Actions secrets 中添加 X_BEARER_TOKEN。每次舆情采集最多一次榜单请求，不检索帖文和评论。YouTube、Naver 和 DART 继续使用原有独立的授权配置。无密钥时跳过。
- 验证（已有 tsx 的开发环境）：node --import tsx tests/observatory.mjs 与 node --import tsx tests/ingest-resilience.mjs。以及 node --import tsx tests/study-dashboard.mjs。三组均使用本地模拟请求，不写生产数据。

## 自动研究与采集

- 默认分支的 Korea Brief data update 每天 UTC 00:23、12:23 计划启动（北京时间 08:23、20:23）。成功采集后，与日报一起自动更新六个专题。手动选择 daily 只读取已有新闻和公司快照，不发起 RSS 或 DART 采集；仍会使用 AI 额度。
- 公开页面按 90 个韩国自然日内、当前读取范围的去重事件计算；标题与报告期财务指标分开。对照表选择最新有至少两家合并口径营收与利润率的期间，没有时显示单家。固定年报基准不推算下一财年。样本量不等于行业规模，财务对照不作因果推断。
- 自动解读最多从每题最新 8 个事件和所列财报取证。证据变化才请求一次生成（网络重试与故障切换另计）。核对至少两个来源域名或不同公司披露、引用片段及数字；校验失败沿用上期。校验不等于人工确认，转载也可能来自同一稿件。每题保留最近 4 期，由 /api/public/studies 读取。专用记录沿用已有表，排除于新闻、聚类与重评之外。
- 9 条新增频道仅接收有日期、有原文链接的报道，媒体 7 天内，韩国银行 30 天内。每条 4–6 篇候选，仍受总预算、筛选和聚类限制。Korea Brief coverage and research checks 是按需执行的只读诊断，含未上线候选频道的状态；不会使用模型或生产凭据。

## 模型选择

GitHub 仓库 Settings → Secrets and variables → Actions。密钥只放在 Repository secrets。自动任务不需要 Vercel 端的模型密钥。

| Repository variables / AI_PROVIDER | 有效配置 |
| --- | --- |
| auto（默认） | 只有一把密钥时使用对应模型；均有时，日常采集等优先 DeepSeek，专题优先 Gemini。认证、余额、限流及指定服务错误才尝试另一方。 |
| deepseek | 仅使用 DEEPSEEK_API_KEY，模型 deepseek-flash。 |
| gemini | 仅使用 GEMINI_API_KEY，模型 gemini-3.1-flash-lite。 |

Google 密钥可从 https://aistudio.google.com/apikey 建立；仅当你希望使用该项目的 API 配额时加入。AI_DAILY_CALLS（默认 900）及 AI_DAILY_FEN（默认 1000 分人民币）跨模型、按韩国日期共享。每次尝试先预留，成功按返回用量以保守单价修正。无用量数据保留预留值。估算按每百万 token：DeepSeek 2/8 元、Gemini 2/12 元（美元按 8 折算）；并非实际账单。可在 Actions Summary 检查分模型尝试次数、估算费用和专题更新数量。未添加新密钥时可沿用原配置，余额不足则新闻暂存，公开研究统计与底稿仍可浏览。
