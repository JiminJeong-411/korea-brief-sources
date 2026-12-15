# Korea Brief｜研究与数据维护

**不需要运行迁移或改变 Vercel 的数据库。** 继续使用已有的公开读取接口和 GitHub Actions 定时任务。新闻、公司、舆情和日报沿用原表及记录类型。运营者可在 Actions 的 Korea Brief data update 中选择 companies 或 community 加快单个模块刷新；check 不写数据。新英文字段只在新评估时随中文一起生成，不强制重评全部历史。

- 公开研究：/?view=research&study=resilience&lang=en 或 /?view=research&study=japan&lang=zh。简报：/?view=briefs。工作稿公开，个人笔记只在当前浏览器本地保存。不要把私人笔记提交到公共仓库。
- 在专题下打开个人笔记，核对原始披露、重写论证，按需要插入动态证据，保存 Markdown 或 JSON 备份。署名并确认后导出审阅稿。仅在决定公开时，由维护者把导出的单条对象加入 lib/research/reviewed.json 数组，同一 id + language 只保留一条，提交前核对日期、作者、出处、引用和保密信息。合入 main 部署后对应语言显示作者版本。纯文本展示，其他语言仍保留草稿；撤回则从数组移除。网页不能直接改公开署名和状态。
- 固定研究样本：lib/research/label-filings.json，2023–2025 为完整财年，HYBE、SM 与 YG 使用 KRX 年报，JYP 可在 DART 的 2025 年报核对地区附注（2023 年取前一年度报告比较栏），货币统一为 KRW，divisor 是换算为十亿韩元所需除数。SM 和 JYP 的原始单位为千韩元，HYBE 和 YG 为百万韩元。核对 KRX 年报中的地区销售（YG 出口与内需）、合并经营成果和比较期间。更新样本时同时复核 lib/research/studies.ts 正文与来源。
- 数据中心的自定义截止日按韩国时间同时限制入库和事件时间，历史查询展示该截止日已入库的最近 2,000 条新闻记录中符合当前判定的事件。不是历史状态回放。事件按合并后的最近报道日计，重复发布不会逐条相加。图表点击下钻；财报期独立选择，CSV 金额字段见列头。无财报时不补零。
- 政策里的已知节点和原始文件维护在 lib/research/policy.ts。自动匹配只生成相关报道线索。更新节点必须核对主文、修订与适用日期。
- X 韩国榜是可选官方数据源。只有在有访问权限且接受相应 API 计费后才在仓库 Actions secrets 中添加 X_BEARER_TOKEN。每次舆情采集最多一次榜单请求，不检索帖文和评论。YouTube、Naver 和 DART 继续使用原有独立的授权配置。无密钥时跳过。
- 验证（已有 tsx 的开发环境）：node --import tsx tests/observatory.mjs 与 node --import tsx tests/ingest-resilience.mjs。两组均使用本地模拟请求，不写生产数据。
