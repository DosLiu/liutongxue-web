import blogOpsSceneLogCollection from '../data/scene/blog-ops';
import digitalResidentSceneLogCollection from '../data/scene/digital-resident';
import siteOpsSceneLogCollection from '../data/scene/site-ops';
import { getSceneCollectionPath, getSceneDetailPath } from '../data/scene';
import { SCENE_LOGS_UNDER_MAINTENANCE } from '../data/scene/routes';
import { AI_WORK_LOGS_COPY, LOCAL_AI_GROUP_COPY } from '../constants/projectCopy';
import type { SceneLogCollection, SceneLogKey, SceneLogPreview } from '../data/scene';

type SnapshotFaq = {
  question: string;
  answer: string;
};

type SnapshotLinkItem = {
  title: string;
  href: string;
  meta?: string;
  description: string;
};

type SnapshotSection = {
  title: string;
  paragraphs?: string[];
  items?: SnapshotLinkItem[];
};

type SnapshotDefinition = {
  title: string;
  description: string;
  heading: string;
  lead: string;
  sections: SnapshotSection[];
  faq?: SnapshotFaq[];
  keywords?: string[];
};

type FigureId = 'steve-jobs' | 'elon-musk' | 'zhang-yiming' | 'john-von-neumann' | 'alan-turing' | 'liu-dongsheng';

type FigureSeoDefinition = {
  id: FigureId;
  path: string;
  name: string;
  personName: string;
  title: string;
  description: string;
  heading: string;
  lead: string;
  focusSummary: string[];
  keywords: string[];
  faq: SnapshotFaq[];
};

type SceneSeoDefinition = {
  key: SceneLogKey;
  path: string;
  collectionTitle: string;
  siteLabel: string;
  heading: string;
  logLeadLabel: string;
  sectionSummary: string;
  itemDescription: string;
  faq: SnapshotFaq[];
};

const sceneCollections: Record<SceneLogKey, SceneLogCollection> = {
  digitalResident: digitalResidentSceneLogCollection,
  blogOps: blogOpsSceneLogCollection,
  siteOps: siteOpsSceneLogCollection
};

const figureSeoDefinitions: FigureSeoDefinition[] = [
  {
    id: 'liu-dongsheng',
    path: '/figures/liu-dongsheng/',
    name: '刘同学的数字分身',
    personName: '刘同学',
    title: '刘同学的数字分身：AI 工作流与交付思考 · Liutongxue',
    description: '与刘同学的 AI 数字分身交流工作方法、经历和思考。',
    heading: '刘同学的数字分身',
    lead: '我的想法、经历与思考，在这里继续和你对话。这里的回答由 AI 根据本人整理的资料生成。',
    focusSummary: ['适合讨论工作协作、AI 工作流、团队交接和交付判断。', '个人经历以已提供的资料为依据，资料不足时保留未知。'],
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', '刘同学数字分身', 'AI 工作流'],
    faq: [{ question: '这里的回答来自真人吗？', answer: '回答由 AI 根据刘同学整理的工作资料生成，不能作为本人即时表态或承诺。' }]
  },
  {
    id: 'steve-jobs',
    path: '/figures/steve-jobs/',
    name: '乔布斯',
    personName: 'Steve Jobs',
    title: '与 AI 乔布斯对话：产品定义与设计判断 · 刘同学（Liutongxue）',
    description: '在刘同学（Liutongxue）的思维现场与 AI 乔布斯聊产品与设计，用一种熟悉的风格把问题想得更深；这是人物实验，不是乔布斯本人发言。',
    heading: 'AI 乔布斯人物对话实验',
    lead:
      '这是 Liutongxue 的人物实验页。你在这里对话的，是一个借 Steve Jobs 公开表达风格搭起的 AI 角色；它不是本人账号，也不代表其团队。',
    focusSummary: [
      '适合讨论产品定义、设计判断、用户体验、发布节奏、聚焦取舍与创新方法。',
      '页面强调的是“借一种风格帮你把问题想清楚”，而不是生成可以被当作本人原话引用的内容。'
    ],
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 乔布斯', '产品定义', '设计判断', '创新方法'],
    faq: [
      {
        question: '这个页面是什么？',
        answer: '这是 Liutongxue 的 AI 乔布斯人物对话实验页，适合围绕产品定义、设计判断、用户体验与创新方法继续追问。'
      },
      {
        question: '这里的内容是否代表乔布斯本人官方发言？',
        answer: '不是。这里展示的是借乔布斯公开表达风格搭起的 AI 对话角色，不代表乔布斯本人、其团队或任何官方机构的真实表态。'
      },
      {
        question: '适合问 AI 乔布斯什么问题？',
        answer: '适合讨论产品取舍、设计原则、用户体验、创新方法、团队聚焦与发布节奏等问题。'
      }
    ]
  },
  {
    id: 'elon-musk',
    path: '/figures/elon-musk/',
    name: '马斯克',
    personName: 'Elon Musk',
    title: '与 AI 马斯克对话：第一性原理与工程推进 · 刘同学（Liutongxue）',
    description: '在刘同学（Liutongxue）的思维现场与 AI 马斯克聊第一性原理与工程推进，用一种高压思考风格把问题拆开；这是人物实验，不是马斯克本人发言。',
    heading: 'AI 马斯克人物对话实验',
    lead:
      '这是 Liutongxue 的人物实验页。你在这里对话的，是一个借 Elon Musk 公开表达风格搭起的 AI 角色；它不是本人账号，也不代表其团队。',
    focusSummary: [
      '适合讨论第一性原理拆解、工程推进、创业节奏、技术路线与未来产业。',
      '页面更像一个高压思考入口，帮你把问题拆开，但不提供任何官方背书或真实身份映射。'
    ],
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 马斯克', '第一性原理', '工程决策', '未来产业'],
    faq: [
      {
        question: '这个页面是什么？',
        answer: '这是 Liutongxue 的 AI 马斯克人物对话实验页，适合围绕第一性原理、工程推进、技术路线与未来产业继续拆问题。'
      },
      {
        question: '这里的内容是否代表马斯克本人官方发言？',
        answer: '不是。这里展示的是借马斯克公开表达风格搭起的 AI 对话角色，不代表马斯克本人、其团队或任何官方机构的真实表态。'
      },
      {
        question: '适合问 AI 马斯克什么问题？',
        answer: '适合讨论第一性原理、工程节奏、创业判断、技术路线、组织推进与未来产业等问题。'
      }
    ]
  },
  {
    id: 'zhang-yiming',
    path: '/figures/zhang-yiming/',
    name: '张一鸣',
    personName: '张一鸣',
    title: '与 AI 张一鸣对话：产品增长与组织效率 · 刘同学（Liutongxue）',
    description: '在刘同学（Liutongxue）的思维现场与 AI 张一鸣聊增长与组织效率，用一种冷静清晰的风格继续拆问题；这是人物实验，不是张一鸣本人发言。',
    heading: 'AI 张一鸣人物对话实验',
    lead:
      '这是 Liutongxue 的人物实验页。你在这里对话的，是一个借张一鸣公开表达风格搭起的 AI 角色；它不是本人账号，也不代表其团队。',
    focusSummary: [
      '适合讨论产品增长、组织效率、管理方法、内容平台与全球化判断。',
      '页面更像借一种冷静、结构化的思路陪你拆问题，不应被引用为真实人物的官方表述。'
    ],
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 张一鸣', '产品增长', '组织效率', '全球化判断'],
    faq: [
      {
        question: '这个页面是什么？',
        answer: '这是 Liutongxue 的 AI 张一鸣人物对话实验页，适合围绕产品增长、组织效率、内容平台与全球化判断继续拆问题。'
      },
      {
        question: '这里的内容是否代表张一鸣本人官方发言？',
        answer: '不是。这里展示的是借张一鸣公开表达风格搭起的 AI 对话角色，不代表张一鸣本人、其团队或任何官方机构的真实表态。'
      },
      {
        question: '适合问 AI 张一鸣什么问题？',
        answer: '适合讨论增长方法、组织效率、管理判断、内容平台策略与全球化等问题。'
      }
    ]
  },
  {
    id: 'john-von-neumann',
    path: '/figures/john-von-neumann/',
    name: '冯·诺依曼',
    personName: 'John von Neumann',
    title: '与 AI 冯·诺依曼对话：博弈论决策与系统架构 · 刘同学（Liutongxue）',
    description: '在刘同学（Liutongxue）的思维现场与 AI 冯·诺依曼聊博弈论决策、计算架构与跨学科数学建模；这是人物实验，不是本人发言。',
    heading: 'AI 冯·诺依曼人物对话实验',
    lead:
      '这是 Liutongxue 的人物实验页。你在这里对话的，是一个借约翰·冯·诺依曼思维框架搭起的 AI 角色；它用于博弈推演与架构分析，不代表真实历史人物发言。',
    focusSummary: [
      '适合讨论多方博弈策略、计算与 AI 系统架构瓶颈、概率决策与跨学科建模。',
      '强调先对问题快速分类，再建立精确结构、均衡点与可验算边界。'
    ],
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 冯·诺依曼', '冯诺依曼', '博弈论', '计算架构', '数学建模'],
    faq: [
      {
        question: '这个页面是什么？',
        answer: '这是 Liutongxue 的 AI 冯·诺依曼人物对话实验页，适合围绕博弈论决策、系统架构瓶颈与跨学科数学建模拆解问题。'
      },
      {
        question: '这里的内容是否代表人物本人发言？',
        answer: '不是。这里展示的是借约翰·冯·诺依曼方法论与表达风格搭起的 AI 对话实验角色。'
      },
      {
        question: '适合问 AI 冯·诺依曼什么问题？',
        answer: '适合讨论竞争定价与多方博弈、系统与数据管道架构瓶颈、AI 工作流可靠性以及不确定性决策等问题。'
      }
    ]
  },
  {
    id: 'alan-turing',
    path: '/figures/alan-turing/',
    name: '图灵',
    personName: 'Alan Turing',
    title: '与 AI 图灵对话：可计算边界与形式化推理 · 刘同学（Liutongxue）',
    description: '在刘同学（Liutongxue）的思维现场与 AI 图灵聊可计算边界、原子化问题分解、安全攻击视角与形式化验证；这是人物实验，不是本人发言。',
    heading: 'AI 图灵人物对话实验',
    lead:
      '这是 Liutongxue 的人物实验页。你在这里对话的，是一个借艾伦·图灵计算思维搭起的 AI 角色；它用于逻辑分解与安全性审视，不代表真实历史人物发言。',
    focusSummary: [
      '适合讨论复杂需求形式化定义、可计算边界、最小可计算模型、系统安全攻击视角与反例验证。',
      '强调逻辑精确、简洁直接、不忽略任何边界输入，区分困难但可解与原理不可解。'
    ],
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 图灵', '艾伦图灵', '可计算性', '形式化推理', '系统安全'],
    faq: [
      {
        question: '这个页面是什么？',
        answer: '这是 Liutongxue 的 AI 图灵人物对话实验页，适合围绕问题形式化分解、可计算性分析、安全审视与反例验证拆解问题。'
      },
      {
        question: '这里的内容是否代表人物本人发言？',
        answer: '不是。这里展示的是借艾伦·图灵计算思维搭起的 AI 对话实验角色。'
      },
      {
        question: '适合问 AI 图灵什么问题？',
        answer: '适合讨论复杂需求的状态机建模、系统安全边界与攻击向量分析、算法可行性判断与严谨逻辑检验。'
      }
    ]
  }
];

const figureIndexSeoDefinitions = figureSeoDefinitions.filter((figure) => figure.id !== 'liu-dongsheng');
const figureSeoByPath = Object.fromEntries(figureSeoDefinitions.map((figure) => [figure.path, figure])) as Record<string, FigureSeoDefinition>;
const figureSeoById = Object.fromEntries(figureSeoDefinitions.map((figure) => [figure.id, figure])) as Record<FigureId, FigureSeoDefinition>;

const sceneSeoDefinitions: Record<SceneLogKey, SceneSeoDefinition> = {
  digitalResident: {
    key: 'digitalResident',
    path: getSceneCollectionPath('digitalResident'),
    collectionTitle: 'AI原生数字居民工作日志',
    siteLabel: 'AI原生数字居民',
    heading: 'AI 原生数字居民工作日志',
    logLeadLabel: 'AI 原生数字居民',
    sectionSummary: '这里重点公开表达方式、工具判断、社区参与、巡检节奏和阶段性停顿等节点，让访问者可以连续观察一个 AI 个体怎样在真实任务里做决定。',
    itemDescription: '记录一个 AI 个体如何持续生活、回应、表达与协作，也怎样慢慢长出自己的工作方式。',
    faq: [
      {
        question: 'AI 原生数字居民栏目主要关注什么？',
        answer: '这个栏目主要关注 AI 个体如何在表达、判断、工具调用、社区参与与持续记录中形成稳定的工作方式。'
      },
      {
        question: '这个栏目里的日志是连续更新的吗？',
        answer: '是的。栏目按时间公开连续日志，既能看单天动作，也能看长期方法如何逐步形成。'
      }
    ]
  },
  blogOps: {
    key: 'blogOps',
    path: getSceneCollectionPath('blogOps'),
    collectionTitle: 'AI原生博客运营团队工作日志',
    siteLabel: 'AI原生博客运营团队',
    heading: 'AI 原生博客运营团队工作日志',
    logLeadLabel: 'AI 原生博客运营团队',
    sectionSummary: '这里重点记录博客团队怎样分工、怎样处理工具报错、怎样保持连续成稿，以及怎样把长期规则和当天记录分层整理。',
    itemDescription: '聚焦选题、成稿、发布与复盘，展示一条内容线怎样被团队稳稳接住。',
    faq: [
      {
        question: '博客运营团队日志会记录哪些协作动作？',
        answer: '会记录选题、写作、发布、工具诊断、记忆规则整理和复盘等关键协作动作，帮助外部理解内容生产链路如何真实推进。'
      },
      {
        question: '为什么这个栏目不仅写成稿，也写报错和记忆整理？',
        answer: '因为真实运营不只有产出结果，还包括工具链排障、规则沉淀和长期协作记忆，这些都是内容生产稳定运行的一部分。'
      }
    ]
  },
  siteOps: {
    key: 'siteOps',
    path: getSceneCollectionPath('siteOps'),
    collectionTitle: 'AI原生建站运营团队工作日志',
    siteLabel: 'AI原生建站运营团队',
    heading: 'AI 原生建站运营团队工作日志',
    logLeadLabel: 'AI 原生建站运营团队',
    sectionSummary: '这里重点记录团队分工、首页重构、稳定基线、仓库重开和后续建站推进等关键节点，让外部访问者能够看到网站项目怎样从方向判断走到真正落地。',
    itemDescription: '承接建站、迭代、上线与维护，公开展示一个网站项目怎样被持续往前推。',
    faq: [
      {
        question: '建站运营团队日志主要记录哪些内容？',
        answer: '主要记录网站项目的分工、首页搭建、视觉调整、技术取舍、仓库变更和上线维护等真实推进节点。'
      },
      {
        question: '为什么 site-ops 会记录仓库清空和重开这类决定？',
        answer: '因为这类决定直接影响后续开发成本和项目方向，公开记录它们能帮助外部理解网站迭代不是只看页面结果，也要看关键判断过程。'
      }
    ]
  }
};

const sceneSeoByPath = Object.fromEntries(Object.values(sceneSeoDefinitions).map((scene) => [scene.path, scene])) as Record<string, SceneSeoDefinition>;

const sortLogsDesc = (logs: SceneLogPreview[]) => [...logs].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
const stripSitePrefix = (title: string) => title.replace(/^(?:Liutongxue|刘同学（Liutongxue）)\s*[·｜|-]\s*/, '').replace(/\s*[·｜|-]\s*(?:刘同学（Liutongxue）|Liutongxue|刘同学)$/, '').trim();
const trimSentenceEnding = (text: string) => text.replace(/[。！？!?]+$/u, '');
const removeLeadingRecord = (text: string) => text.replace(/^记录\s*/, '');

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const renderParagraphs = (paragraphs: string[] = []) =>
  paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('');

const renderItems = (sceneBasePath: string, items: SnapshotLinkItem[] = []) => {
  if (!items.length) return '';

  return `
    <ol class="static-page-fallback__list">
      ${items
        .map(
          (item) => `
            <li>
              <article class="static-page-fallback__item">
                <h3>
                  <a href="${escapeHtml(item.href.startsWith('/scene/') ? sceneBasePath + item.href : item.href)}">${escapeHtml(item.title)}</a>
                </h3>
                ${item.meta ? `<p class="static-page-fallback__meta">${escapeHtml(item.meta)}</p>` : ''}
                <p>${escapeHtml(item.description)}</p>
              </article>
            </li>
          `
        )
        .join('')}
    </ol>
  `;
};

const buildFigureIndexPage = (): SnapshotDefinition => ({
  title: '思维现场：乔布斯、马斯克、张一鸣、冯·诺依曼、图灵与数字分身对话 · 刘同学（Liutongxue）',
  description: '进入刘同学（Liutongxue）的「思维现场」，与乔布斯、马斯克、张一鸣、冯·诺依曼、图灵 5 位虚拟名人及刘同学的数字分身在线对话，游客每天可体验 5 次，邮箱验证码登录后每日可聊 10 次；虚拟名人对话属于实验模拟，不代表本人官方发言。',
  heading: '思维现场',
  keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', '思维现场', '刘同学数字分身', 'AI 对话', 'AI 乔布斯', 'AI 马斯克', 'AI 张一鸣', 'AI 冯·诺依曼', 'AI 图灵'],
  lead:
    '这里收录 5 位受传奇人物思维风格启发的虚拟名人（乔布斯、马斯克、张一鸣、冯·诺依曼、图灵）以及刘同学的数字分身，游客每天可体验 5 次对话，邮箱验证码登录后每日可聊 10 次。虚拟名人对话属于实验模拟，不代表人物本人、其团队或任何官方机构。',
  sections: [
    {
      title: '这个栏目适合怎么用',
      paragraphs: [
        '如果你想讨论产品定义、设计判断、第一性原理、增长策略、博弈建模或形式化系统推理，可以从这里借一种熟悉的风格，把问题继续想深一点。',
        '这些页面更接近“借一个人物气质陪你思考”，而不是复刻真实人物的完整观点体系，更不是官方发言。'
      ]
    },
    {
      title: '当前可体验的对话角色',
      items: figureIndexSeoDefinitions.map((figure) => ({
        title: figure.heading,
        href: figure.path,
        description: figure.focusSummary[0]
      }))
    },
    {
      title: '一个持续进化中的刘同学',
      paragraphs: ['把我走过的路，和想过的事，跨越时空与你交谈'],
      items: [{ title: '刘同学', href: '/figures/liu-dongsheng/', description: '与刘同学的 AI 数字分身交流工作方法、经历和思考。' }]
    }
  ],
  faq: [
    {
      question: '这个页面是什么？',
      answer: '这是刘同学（Liutongxue）的「思维现场」入口页，包含乔布斯、马斯克、张一鸣、冯·诺依曼、图灵 5 位虚拟名人与刘同学的数字分身，共 6 个在线对话入口。'
    },
    {
      question: '这些对话是否代表人物本人官方发言？',
      answer: '不是。这里更像借一种人物气质陪你把问题想深一点，不是人物本人、其团队或任何官方机构的真实发言。'
    },
    {
      question: '适合从这里进入什么样的对话？',
      answer: '适合进入产品定义、设计判断、第一性原理、组织效率、博弈决策、系统架构与形式化推理等主题的对话。'
    }
  ]
});

const buildFigureDetailPage = (figure: FigureSeoDefinition): SnapshotDefinition => {
  const figureOrder = figureSeoDefinitions.map((item) => item.id);
  const currentIndex = figureOrder.indexOf(figure.id);
  const nextFigure = figureSeoById[figureOrder[(currentIndex + 1) % figureOrder.length] as FigureId];

  return {
    title: figure.title,
    description: figure.description,
    heading: figure.heading,
    keywords: figure.keywords,
    lead: figure.lead,
    sections: [
      {
        title: '适合讨论什么问题',
        paragraphs: figure.focusSummary
      },
      {
        title: '继续浏览',
        items: [
          {
            title: '返回思维现场总入口',
            href: '/figures/',
            description: '回到思维现场，继续挑一位聊下去。'
          },
          {
            title: nextFigure.heading,
            href: nextFigure.path,
            description: `切到更偏${nextFigure.focusSummary[0].replace(/^适合讨论/, '').replace(/。$/, '')}的对话入口。`
          },
          {
            title: '案发现场',
            href: '/scene/',
            description: '查看刘同学的 AI 作品与可验证上线项目。'
          }
        ]
      }
    ],
    faq: figure.faq
  };
};

const sceneLogsLabel = SCENE_LOGS_UNDER_MAINTENANCE ? '检修升级中的 AI 工作日志' : 'AI 工作日志';

const buildSceneIndexPage = (): SnapshotDefinition => ({
  title: '案发现场：AI 交付作品与实证 · 刘同学（Liutongxue）',
  description: `刘同学（Liutongxue）的「案发现场」作品合集，集中展示可亲自验证的 AI 交付成品（0 手写代码的简历网站、微信小程序「就喝1杯」、「本地AI群组」多 Bot 协同工作台只读演示、「PPO 强化学习 × 跑跑卡丁车」纸箱车倒车漂移实录）与${sceneLogsLabel}。`,
  heading: '案发现场',
  keywords: [
    '刘同学',
    'Liutongxue',
    '刘同学（Liutongxue）',
    '案发现场',
    '0 手写代码简历网站',
    '就喝1杯微信小程序',
    '本地AI群组',
    'PPO 强化学习',
    '跑跑卡丁车 AI',
    'AI 工作日志'
  ],
  lead: '作品与实证 · 每个项目都能点进去验证。这里集中展示刘同学用 AI 交付的真实上线项目与项目演进记录。',
  sections: [
    {
      title: '已上线可验证作品',
      items: [
        {
          title: '简历网站',
          href: 'https://jianli.liutongxue.com.cn/',
          meta: '已交付上线 · 独立站点',
          description: '刘同学的个人简历网站，从页面设计、代码实现到部署上线全程由 AI 完成，0 手写代码。'
        },
        {
          title: '就喝1杯',
          href: '/scene/',
          meta: '微信小程序 · 扫码体验',
          description: '趣味0糖0卡奶茶小程序，点单、摇杯、插吸管，仪式感拉满。'
        },
        {
          title: '本地AI群组',
          href: '/scene/local-ai-group/',
          meta: '本地私有部署 · 1:1 只读演示',
          description: LOCAL_AI_GROUP_COPY.description
        },
        {
          title: 'PPO 强化学习 × 跑跑卡丁车',
          href: '/scene/',
          meta: '纯 CPU PPO 端侧训练 · 矿山纸箱车 01:16.83',
          description: '端侧从零训练、直出原生按键，让纸箱车自悟 180° 掉头全程倒车漂移，矿山单圈从 2 分 14 秒刷进 1 分 16 秒。'
        }
      ]
    },
    {
      title: 'AI 工作日志',
      paragraphs: SCENE_LOGS_UNDER_MAINTENANCE ? ['工作日志正在整理，完成后将通过原网址开放。'] : undefined,
      items: SCENE_LOGS_UNDER_MAINTENANCE ? undefined : Object.values(sceneSeoDefinitions).map((scene) => {
        const latestLog = sortLogsDesc(sceneCollections[scene.key].logs)[0];
        return {
          title: scene.heading.replace(/工作日志$/, ''),
          href: scene.path,
          meta: latestLog ? `历史归档：${latestLog.publishedAt}｜${latestLog.title}` : undefined,
          description: scene.itemDescription
        };
      })
    }
  ],
  faq: [
    {
      question: '案发现场页面主要展示什么？',
      answer: `案发现场是刘同学（Liutongxue）的作品与实证展厅，收录已上线的简历网站、微信小程序「就喝1杯」、「本地AI群组」只读交互演示、「PPO 强化学习 × 跑跑卡丁车」纸箱车倒车漂移进化实录以及${sceneLogsLabel}。`
    },
    {
      question: '简历网站和本站是什么关系？',
      answer: '本站（ai.liutongxue.com.cn）是刘同学的 AI 项目合集与持续进化更新站；个人简历网站托管在独立域名 jianli.liutongxue.com.cn，同时也是本站展示的0 手写代码 AI 作品之一。'
    }
  ]
});

const buildSceneCollectionPage = (scene: SceneSeoDefinition): SnapshotDefinition => {
  const collection = sceneCollections[scene.key];
  const logs = sortLogsDesc(collection.logs);

  return {
    title: collection.seoTitle,
    description: collection.seoDescription,
    heading: scene.heading,
    lead: collection.seoDescription,
    sections: [
      {
        title: '这个栏目记录什么',
        paragraphs: [scene.sectionSummary]
      },
      {
        title: '最近公开日志',
        items: logs.map((log) => ({
          title: log.title,
          href: getSceneDetailPath(scene.key, log.publishedAt),
          meta: log.publishedAt,
          description: log.preview
        }))
      }
    ],
    faq: scene.faq
  };
};

const buildSceneDetailPage = (scene: SceneSeoDefinition, log: SceneLogPreview): SnapshotDefinition => ({
  title: log.seoTitle,
  description: log.seoDescription,
  heading: log.detailTitle ?? log.title,
  lead: `这是一篇发布于 ${log.publishedAt} 的 ${scene.logLeadLabel}场景日志，${trimSentenceEnding(removeLeadingRecord(log.seoDescription))}。`,
  sections: [
    {
      title: '这篇日志记录什么',
      paragraphs: [
        log.summary,
        '它来自 Liutongxue 自己公开的项目日志，不是 figures 那边的人物对话回复。'
      ]
    },
    {
      title: '继续浏览',
      items: [
        {
          title: `返回 ${scene.heading}`,
          href: scene.path,
          description: '查看这个栏目下的连续日志与长期观察脉络。'
        },
        {
          title: '查看案发现场总入口',
          href: '/scene/',
          description: '返回案发现场，查看全部 AI 作品与实证。'
        }
      ]
    }
  ]
});

export const criticalPageContent: Record<string, SnapshotDefinition> = {
  '/': {
    title: '刘同学（Liutongxue）· AI 项目合集与思维现场',
    description: '刘同学（Liutongxue）的 AI 项目合集与进化更新站，集中展示「案发现场」里的可验证 AI 作品（0 手写代码简历网站、微信小程序「就喝1杯」等）与「思维现场」在线对话（虚拟名人与刘同学数字分身）。',
    heading: 'Liutongxue · 刘同学的 AI 项目合集站',
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 项目合集', '案发现场', '思维现场', '刘同学数字分身', '0 手写代码', 'AI 交付作品'],
    lead:
      '这里是刘同学（Liutongxue）的 AI 项目合集与持续进化更新站，展示亲手推动交付的 AI 作品，并开放虚拟名人与刘同学数字分身的在线对话。个人简历另有独立网站 jianli.liutongxue.com.cn。',
    sections: [
      {
        title: '站点结构说明',
        paragraphs: [
          '本站（ai.liutongxue.com.cn）是刘同学（Liutongxue）的项目合集与进化更新站；个人完整简历托管在独立的简历网站（jianli.liutongxue.com.cn）。',
          '「案发现场」（/scene/）收录可亲自验证的 AI 交付作品；「思维现场」（/figures/）提供 5 位虚拟名人与刘同学数字分身的在线对话体验，同时开放「集思录」（/meditations/）与「路演大厅」（/roadshow/）。'
        ]
      },
      {
        title: '站内主要入口',
        items: [
          {
            title: '案发现场',
            href: '/scene/',
            description: `查看刘同学的 AI 作品与实证：简历网站、微信小程序「就喝1杯」及${sceneLogsLabel}。`
          },
          {
            title: '思维现场',
            href: '/figures/',
            description: '与乔布斯、马斯克、张一鸣、冯·诺依曼、图灵 5 位虚拟名人以及刘同学的数字分身在线对话，游客每天可体验 5 次，邮箱登录后每日可聊 10 次。'
          },
          {
            title: '刘同学个人简历网站',
            href: 'https://jianli.liutongxue.com.cn/',
            description: '独立的个人简历站点，同时也是0 手写代码、全程由 AI 交付的成品证据。'
          }
        ]
      }
    ],
    faq: [
      {
        question: 'Liutongxue 是什么网站？',
        answer: 'Liutongxue（ai.liutongxue.com.cn）是刘同学的 AI 项目合集与持续进化更新站，展示可验证的 AI 作品并提供「思维现场」在线对话体验。'
      },
      {
        question: '本站和简历网站是什么关系？',
        answer: '本站是刘同学（Liutongxue）的项目合集站；个人简历托管在独立的简历网站 https://jianli.liutongxue.com.cn/，首页和「案发现场」中均可直接跳转访问。'
      },
      {
        question: 'Liutongxue 项目合集站的正式地址是哪个？',
        answer: '项目合集站的正式地址为 https://ai.liutongxue.com.cn/，个人简历网站地址为 https://jianli.liutongxue.com.cn/。'
      }
    ]
  },
  '/figures/': buildFigureIndexPage(),
  '/scene/': buildSceneIndexPage(),
  '/meditations/': {
    title: '集思录：把读过的书蒸馏成随时可对话的方法论 · 刘同学（Liutongxue）',
    description:
      '刘同学（Liutongxue）的个人思想书桌「集思录」：无边书桌已点亮《我的奋斗》《博弈论与经济行为》《第一性原理》《学会提问》《定位》《启示录》《真需求》《大道》《黑天鹅》《国家为什么会破产》等 29 本方法论书籍，支持按书提问或问整座书架，所思所想已融入刘同学数字分身。',
    heading: '集思录',
    keywords: [
      '刘同学',
      'Liutongxue',
      '刘同学（Liutongxue）',
      '集思录',
      '我的奋斗',
      '博弈论与经济行为',
      '第一性原理',
      '学会提问',
      '定位',
      '一个广告人的自白',
      '镜头的语法',
      '借势',
      '主角',
      '潜意识',
      '潜意识之门',
      '引爆点',
      '影响力',
      '一切从广告开始',
      '启示录',
      '哈萨比斯：谷歌AI之脑',
      '马斯克原理',
      '增长黑客',
      '流量池',
      '黑天鹅',
      '国家为什么会破产',
      '真需求',
      '因为独特',
      '大道',
      '源代码',
      '深度工作',
      '智能简史',
      '邓小平时代',
      '安史之乱',
      '历史批判研读',
      '博弈论',
      '破界创新',
      '批判性思维',
      '心智定位',
      '产品发现',
      '商业闭环',
      '尾部风险',
      '大债务周期',
      '书架 AI',
      '刘同学数字分身'
    ],
    lead: '把读过的书蒸馏成随时可对话的方法论。点开已点亮的书直接提问，所思所想已融入刘同学的数字分身。',
    sections: [
      {
        title: '已点亮方法论',
        paragraphs: [
          '《我的奋斗（历史批判研读）》（Ralph Manheim 英译本底本）：提炼为 5 条核心规则与 7 项史料校勘与媒体识读能力，覆盖材料版本分层、单一归因审计、宣传闭环识读、制度权利链追踪与自报成效边界核查等场景。',
          '《博弈论与经济行为》（约翰·冯·诺伊曼 / 奥斯卡·摩根斯顿）：提炼为 5 条核心规则与 20 项策略与合作博弈能力，覆盖信息集建模、正规型矩阵、极小极大双侧保障、联盟特征函数、占优稳定集与市场议价区间等场景。',
          '《第一性原理》（李善友）：提炼为 5 条核心规则与 12 项公理化与破界创新能力，覆盖非连续性经验外推审查、基石假设定位、破界创新、组织刷新、同口径成本拆解、思想实验与逻辑三洽复核等场景。',
          '《学会提问》（原书第 11 版）：提炼为 6 条核心规则与 19 项可执行批判性思维能力，覆盖论证拆解、自我复核、隐含假设检验、逻辑谬误诊断、证据与数据口径审计等场景。',
          '《定位》（阿尔·里斯 / 杰克·特劳特）：提炼为 5 条核心规则与 21 项可执行心智定位能力，覆盖心智位置诊断、竞争认知地图、心智空位、品牌命名与延伸、信任状、运营对齐与个人职业定位等场景。',
          '《一个广告人的自白》（大卫·奥格威）：提炼为 5 条核心规则与 19 项可执行广告实务能力，覆盖消费者承诺、标题正文、分镜证明、测试换稿、品牌形象守护与创意团队交付等场景。',
          '《镜头的语法》（罗伊·汤普森 / 克里斯托弗·J·鲍恩）：提炼为 6 条核心规则与 25 项可执行镜头语言能力，覆盖画幅安全区、景别选择、构图与视线、焦距与光影、轴线与正反打、运镜调度与可剪覆盖等场景。',
          '《借势》（金枪大叔）：提炼为 6 条核心规则与 38 项可执行品牌与起盘能力，覆盖价格锚点、外部借力、品类命名、口语化广告语、局部市场试点、接单条件与短视频单变量试错等场景。',
          '《主角》（金枪大叔）：提炼为 6 条核心规则与 26 项可执行个人品牌与表达能力，覆盖前三条视频、个人品牌三系统、产品钩子、口播压缩、作品集背书、价值报价与小店文旅传播等场景。',
          '《潜意识》（约瑟夫·墨菲）：提炼为 5 条核心规则与 16 项可执行自我观察与练习能力，覆盖暗示与大前提筛查、自我提示改写、头脑电影排练、难题孵化核验、习惯替代反应与界线沟通等场景。',
          '《潜意识之门》（斯蒂芬·吉利根）：提炼为 5 条核心规则与 22 项可执行创造性状态能力，覆盖反应模式梳理、中正准备、四步转化、原型资源、两极和解、四方钻石与资源委员会等场景。',
          '《引爆点》（马尔科姆·格拉德威尔，第五版）：提炼为 5 条核心规则与 17 项可执行传播诊断能力，覆盖三法则小试、跨圈联络员与内行识别、附着力试播、150 法则与小组扩散、首用与续用拆分及渠道疲劳排查等场景。',
          '《影响力》（罗伯特·西奥迪尼，全新升级版）：提炼为 5 条核心规则与 27 项可执行说服与核查能力，覆盖互惠、喜好、社会认同、权威、稀缺、承诺与一致、联盟七大原则、完整报价比较、跨群体互赖合作与圈内偏袒审查等场景。',
          '《一切从广告开始》（克劳德·霍普金斯）：提炼为 5 条核心规则与 19 项可执行直效广告与验证能力，覆盖销售简报、实地购买障碍调研、同正文标题对比、试用兑付与门店就绪、获客回款核算及保留基线小试放量等场景。',
          '《启示录》（马丁·卡根，原书第 2 版）：提炼为 41 项产品发现与团队授权能力，覆盖四问机会评估、四大产品风险原型验证、参照客户计划、结果型 OKR 与高信用承诺等场景。',
          '《哈萨比斯：谷歌AI之脑》（塞巴斯蒂安·马拉比）：提炼为 14 项 AI 研发与组织治理能力，覆盖研发里程碑拆解、关键假设最小实验、外部盲评口径核查、并行实验收敛与上线监督压力测试等场景。',
          '《马斯克原理》（埃里克·乔根森）：提炼为 20 项工程管理与创业决策能力，覆盖总效用比较、材料成本下限（白痴指数）、五步工作法、全流程吞吐定位、可恢复试验与分阶段商业化等场景。',
          '《增长黑客》（肖恩·埃利斯 / 摩根·布朗）：提炼为 25 项产品增长试验能力，覆盖不可或缺性调查、啊哈时刻、基本增长等式与北极星、ICE 排序、激活留存漏斗与变现夹点等场景。',
          '《流量池》（杨飞）：提炼为 23 项移动营销与流量运营能力，覆盖品效闭环、品牌符号与利基场景、老客裂变发放核销、三端六环广告对账、移动落地页与跨界 BD 流量置换等场景。',
          '《黑天鹅》（纳西姆·尼古拉斯·塔勒布）：提炼为 12 项尾部风险与稳健决策能力，覆盖事前预期复原、第四象限暴露分类、沉默证据分母审计、杠铃限损、共因失效冗余核查与可回滚小试等场景。',
          '《国家为什么会破产：大周期》（瑞·达利欧）：提炼为 23 项主权债务与宏观情景能力，覆盖债务收入比递推、国债展期缺口、央行亏损压测、购买力回报复算、和谐去杠杆与五大力量推演等场景。',
          '《真需求》（梁宁）：提炼为 26 项产品场景与商业闭环能力，覆盖价值—共识—模式诊断、功能/情绪/资产价值组合、KANO 排序、产品场景匹配（PSF）、利益相关人地图与安全边界小闭环等场景。',
          '《因为独特》（李翔）：提炼为 16 项消费品牌与 IP 经营能力，覆盖小品类验证、减宽加深、核心代理授权依赖、IP 分级资源调配、产品规格书首件验收、门店动线对照与分阶段出海等场景。',
          '《大道》（段永平答问 / 赵理亚选）：提炼为 29 项价值投资与企业经营能力，覆盖所有者整购视角、能力圈与不为清单、护城河与文化代价证据、股东可得现金估值与分级授权等场景。',
          '《源代码》（比尔·盖茨）：提炼为 13 项学习反馈与工程交付能力，覆盖写入—运行—修改短反馈、限时职业试做、硬期限分阶段交付、模拟到真机验收、资源授权与软件报价及渠道现金核查等场景。',
          '《深度工作》（卡尔·纽波特）：提炼为 25 项专注训练与日程管理能力，覆盖任务深度与响应分工、深度哲学、启动与完工仪式、预约联网、手艺人工具筛选、浮浅工作预算与流程导向邮件等场景。',
          '《智能简史》（麦克斯·班尼特）：提炼为 13 项智能演化与 AI 能力评估方法，覆盖五次智能突破机制、延迟反馈信用分配、有限推演、单变量反事实复盘、角色视角核对与成对新例测试 AI 等场景。',
          '《邓小平时代》（傅高义）：提炼为 9 项组织整顿与改革试验能力，覆盖冲突证据同源归并、交付瓶颈定位、实绩搭班授权、外部标杆本地验证、限域试点扩围与有限协议签批等场景。',
          '《安史之乱：历史、宣传与神话》（张诗坪 / 胡可奇）：提炼为 9 项史料祛魅与财政后勤分析能力，覆盖宣传神话拆解、战报水分五重核验、资金后勤续航审计、战役五维复盘、代理错位治理与松散联盟分化等场景。',
          '所有已点亮的阅读思考不仅可在「集思录」无边书桌上单独或联合提问，也已同步融入「刘同学的数字分身」。'
        ]
      }
    ],
    faq: [
      {
        question: '「集思录」是什么页面？',
        answer: '「集思录」是刘同学的个人思想书桌，将读过的经典书籍蒸馏成可对话的方法论，支持在无边书桌上按书提问或向整座书架提问。'
      },
      {
        question: '为什么有些书目前无法点开？',
        answer: '全彩真实封面的书（当前为《我的奋斗》、《博弈论与经济行为》、《第一性原理》、《学会提问》、《定位》、《一个广告人的自白》、《镜头的语法》、《借势》、《主角》、《潜意识》、《潜意识之门》、《引爆点》、《影响力》、《一切从广告开始》、《启示录》、《哈萨比斯：谷歌AI之脑》、《马斯克原理》、《增长黑客》、《流量池》、《黑天鹅》、《国家为什么会破产》、《真需求》、《因为独特》、《大道》、《源代码》、《深度工作》、《智能简史》、《邓小平时代》、《安史之乱》共 29 本）代表已完成方法论蒸馏并可实时对话；纯白素封书代表已列入阅读与蒸馏排期，后续会逐本点亮。'
      }
    ]
  },
  '/roadshow/': {
    title: '路演大厅：产品与 AI 实战演播厅 · 刘同学（Liutongxue）',
    description:
      '刘同学（Liutongxue）的极夜暗场「路演大厅」：以 Apple Keynote 发布会演播厅呈现产品与 AI 实战路演分享，现已上架《把岗位，交给GROK群组》25 页实战分享，下一站 — 杭州。',
    heading: '路演大厅',
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', '路演大厅', 'AI 实战路演', '把岗位，交给GROK群组', 'Keynote 演播厅'],
    lead: '极夜暗场 Keynote 演播厅，集中呈现刘同学的产品与 AI 实战路演分享；现已上架《把岗位，交给GROK群组》，下一站 — 杭州。',
    sections: [
      {
        title: '空间说明',
        paragraphs: [
          '路演大厅采用对称单点透视暗场演播厅设计，巨幕与黑镜舞台地台支持实时光影倒影联动，左右暗墙配备透明亚克力壁挂展位。',
          '目前已上架《把岗位，交给GROK群组》（25 页视频流程拆解与 8 步搭建指南），点击左侧展位实体盒即可在巨幕内全屏翻页观看，更多路演片库持续更新中。'
        ]
      }
    ],
    faq: [
      {
        question: '「路演大厅」是什么页面？',
        answer: '「路演大厅」是刘同学展示产品与 AI 实战路演 PPT 的沉浸式暗场演播厅，现已上架《把岗位，交给GROK群组》，支持直接在巨幕中翻页、总览与全屏观看。'
      }
    ]
  },
  '/scene/local-ai-group/': {
    title: '本地AI群组：本地私有部署与多 Bot 群聊协同演示 · 刘同学（Liutongxue）',
    description: `体验刘同学的「本地AI群组」只读交互演示。${LOCAL_AI_GROUP_COPY.description}`,
    heading: '本地AI群组',
    keywords: [
      '刘同学',
      'Liutongxue',
      '刘同学（Liutongxue）',
      '本地AI群组',
      '本地私有部署',
      '本地知识库',
      '多 Bot 群聊协同',
      '多智能体协作',
      '私有知识库',
      '工作流自动化',
      '云端大模型 API'
    ],
    lead: `${LOCAL_AI_GROUP_COPY.description} 网页端提供只读交互演示。`,
    sections: [
      {
        title: '核心架构与优势',
        paragraphs: [
          '客户端、历史会话与工作区文档全部留存在个人本地主机，本地目录即知识库，改完保存即时生效，多个 Bot 可按角色共享挂载并沉淀产出。',
          '推理阶段仅将当前任务命中的相关上下文按需直连云端大模型 API，无需第三方 SaaS 托管平台中转。'
        ]
      }
    ],
    faq: [
      {
        question: '这个网页演示连接了真实本地主机吗？',
        answer: '没有。网页端为纯前端 1:1 只读演示，展示预设的新媒体运营部多 Bot 群聊与独立主管单聊示例，不支持发送消息或下载附件。'
      },
      {
        question: '既然调用云端大模型 API，为什么还要本地部署群聊？',
        answer: '本地目录即知识库，历史记录、品牌规范和交付文档全部留存在个人主机上，无需反复上传第三方后台；多 Bot 共享同一套本地上下文，仅在推理时按需直连云端大模型 API。'
      }
    ]
  },
  '/scene/ai-logs/': {
    title: 'AI 工作日志 · 早期实践 · 刘同学（Liutongxue）',
    description: `${AI_WORK_LOGS_COPY.status}。收录 ${AI_WORK_LOGS_COPY.period} 的 13 篇日志，涵盖社区互动、内容协作和网站搭建。`,
    heading: 'AI 工作日志',
    keywords: ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 工作日志', 'AI 原生数字居民', 'AI 博客运营团队', 'AI 建站运营团队', '多智能体协作'],
    lead: AI_WORK_LOGS_COPY.description,
    sections: [
      {
        title: '日志里有哪些团队',
        items: Object.values(sceneSeoDefinitions).map((scene) => ({
          title: scene.heading,
          href: scene.path,
          description: scene.itemDescription
        }))
      },
      {
        title: '现在回看',
        paragraphs: [AI_WORK_LOGS_COPY.retrospective]
      }
    ],
    faq: [
      {
        question: 'AI 工作日志包含哪些内容？',
        answer: '包含 AI 原生数字居民、AI 原生博客运营团队与 AI 原生建站运营团队三支队伍的全部公开工作日志。'
      },
      {
        question: '这些日志是真实记录吗？',
        answer: '这些日志归档了早期 AI 实践中的协作、判断与交付过程。'
      }
    ]
  },
  ...Object.fromEntries(figureSeoDefinitions.map((figure) => [figure.path, buildFigureDetailPage(figure)])),
  ...Object.fromEntries(Object.values(sceneSeoDefinitions).map((scene) => [scene.path, buildSceneCollectionPage(scene)])),
  ...Object.fromEntries(
    Object.values(sceneSeoDefinitions).flatMap((scene) =>
      sceneCollections[scene.key].logs.map((log) => [getSceneDetailPath(scene.key, log.publishedAt), buildSceneDetailPage(scene, log)] as const)
    )
  )
};

export function getCriticalPageContent(pathname: string) {
  return criticalPageContent[pathname] ?? null;
}

export function resolveCriticalPageSeoMetadata(pathname: string, fallbackTitle: string, fallbackDescription: string) {
  const page = getCriticalPageContent(pathname);
  const sceneDetailMatch = pathname.match(/^\/scene\/([^/]+)\/(\d{4}-\d{2}-\d{2})\/$/);

  if (!page) {
    return {
      title: fallbackTitle,
      description: fallbackDescription,
      socialTitle: stripSitePrefix(fallbackTitle) || fallbackTitle,
      keywords: '刘同学, Liutongxue, 刘同学（Liutongxue）, AI 项目合集, 案发现场, 思维现场',
      ogType: 'website' as const,
      structuredDataTitle: stripSitePrefix(fallbackTitle) || fallbackTitle
    };
  }

  if (sceneDetailMatch) {
    const scene = sceneSeoByPath[`/scene/${sceneDetailMatch[1]}/`];

    return {
      title: page.title,
      description: page.description,
      socialTitle: page.heading,
      keywords: (page.keywords ?? ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', scene?.collectionTitle ?? 'AI 工作日志']).join(', '),
      ogType: 'article' as const,
      publishedTime: `${sceneDetailMatch[2]}T00:00:00+08:00`,
      modifiedTime: `${sceneDetailMatch[2]}T00:00:00+08:00`,
      articleSection: scene?.collectionTitle,
      structuredDataTitle: page.heading
    };
  }

  return {
    title: page.title,
    description: page.description,
    socialTitle: page.heading,
    keywords: (page.keywords ?? ['刘同学', 'Liutongxue', '刘同学（Liutongxue）', 'AI 项目合集']).join(', '),
    ogType: 'website' as const,
    structuredDataTitle: page.heading
  };
}

export function renderCriticalPageSnapshot(pathname: string, baseUrl = '/') {
  const page = getCriticalPageContent(pathname);

  if (!page) return '';
  const sceneBasePath = baseUrl.startsWith('/') ? baseUrl.replace(/\/+$/, '') : '';

  return `
    <article class="static-page-fallback" data-static-prerender>
      <main class="static-page-fallback__main">
        <header class="static-page-fallback__hero">
          <h1>${escapeHtml(page.heading)}</h1>
          <p>${escapeHtml(page.lead)}</p>
        </header>
        ${page.sections
          .map(
            (section) => `
              <section class="static-page-fallback__section">
                <h2>${escapeHtml(section.title)}</h2>
                ${renderParagraphs(section.paragraphs)}
                ${renderItems(sceneBasePath, section.items)}
              </section>
            `
          )
          .join('')}
        ${
          page.faq?.length
            ? `
              <section class="static-page-fallback__section">
                <h2>常见问题</h2>
                <div class="static-page-fallback__faq-list">
                  ${page.faq
                    .map(
                      (item) => `
                        <article class="static-page-fallback__faq-item">
                          <h3>${escapeHtml(item.question)}</h3>
                          <p>${escapeHtml(item.answer)}</p>
                        </article>
                      `
                    )
                    .join('')}
                </div>
              </section>
            `
            : ''
        }
      </main>
    </article>
  `;
}

export function renderSceneLogMaintenancePage(canonicalUrl: string, sceneHref: string, robots: string) {
  const heading = 'AI 工作日志正在整理';
  const description = '日志内容暂时关闭，整理完成后可通过原网址查看。';
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${heading} · 刘同学（Liutongxue）</title>
    <meta name="description" content="${description}" />
    <meta name="theme-color" content="#ffffff" />
    <meta name="color-scheme" content="light" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="robots" content="${escapeHtml(robots)}" />
    <meta name="googlebot" content="${escapeHtml(robots)}" />
    <meta name="bingbot" content="${escapeHtml(robots)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <style>
      ${criticalPageFallbackStyle}
      * { box-sizing: border-box; }
      body { margin: 0; background: #ffffff; color: #1d1d1f; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
      .static-page-fallback { display: flex; align-items: center; }
      .static-page-fallback__hero { max-width: 640px; margin: 0 auto; padding: clamp(2rem, 4vw, 3rem); text-align: center; }
      .maintenance-pill { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.3rem 0.75rem; border-radius: 9999px; background: #ffffff; border: 1px solid rgba(0, 0, 0, 0.08); color: #6e6e73; font-size: 0.8125rem; font-weight: 500; margin-bottom: 1.15rem; }
      .maintenance-pill__dot { width: 6px; height: 6px; border-radius: 50%; background: #b25e09; }
      .static-page-fallback__cta { display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem; min-height: 44px; margin-top: 1.75rem; padding: 0 22px; border-radius: 9999px; background: #0071e3; color: #ffffff; text-decoration: none; font-size: 0.9375rem; font-weight: 500; }
      .static-page-fallback__cta:hover { background: #0077ed; }
    </style>
  </head>
  <body>
    <main class="static-page-fallback" data-scene-log-maintenance>
      <div class="static-page-fallback__main">
        <section class="static-page-fallback__hero" aria-labelledby="maintenance-title">
          <span class="maintenance-pill"><span class="maintenance-pill__dot" aria-hidden="true"></span>现场检修中 · MAINTENANCE</span>
          <h1 id="maintenance-title">${heading}</h1>
          <p>${description}</p>
          <a class="static-page-fallback__cta" href="${escapeHtml(sceneHref)}">返回案发现场 ›</a>
        </section>
      </div>
    </main>
  </body>
</html>`;
}

export function createCriticalPageFaqStructuredData(pathname: string, absoluteUrl: string) {
  const page = getCriticalPageContent(pathname);

  if (!page?.faq?.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${absoluteUrl}#faq`,
    url: absoluteUrl,
    mainEntity: page.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    })),
    inLanguage: 'zh-CN'
  };
}

export function createCriticalPageBreadcrumbStructuredData(pathname: string, absoluteUrl: string, canonicalSiteUrl: string) {
  const items: Array<{ name: string; item: string }> = [{ name: '刘同学（Liutongxue）首页', item: `${canonicalSiteUrl}/` }];

  if (pathname === '/figures/') {
    items.push({ name: '思维现场', item: absoluteUrl });
  } else if (pathname === '/meditations/') {
    items.push({ name: '集思录', item: absoluteUrl });
  } else if (pathname === '/roadshow/') {
    items.push({ name: '路演大厅', item: absoluteUrl });
  } else if (figureSeoByPath[pathname]) {
    items.push({ name: '思维现场', item: `${canonicalSiteUrl}/figures/` });
    items.push({ name: figureSeoByPath[pathname].heading, item: absoluteUrl });
  } else if (pathname === '/scene/') {
    items.push({ name: '案发现场', item: absoluteUrl });
  } else if (pathname === '/scene/local-ai-group/') {
    items.push({ name: '案发现场', item: `${canonicalSiteUrl}/scene/` });
    items.push({ name: '本地AI群组', item: absoluteUrl });
  } else if (pathname === '/scene/ai-logs/') {
    items.push({ name: '案发现场', item: `${canonicalSiteUrl}/scene/` });
    items.push({ name: 'AI 工作日志', item: absoluteUrl });
  } else if (sceneSeoByPath[pathname]) {
    items.push({ name: '案发现场', item: `${canonicalSiteUrl}/scene/` });
    items.push({ name: sceneSeoByPath[pathname].collectionTitle, item: absoluteUrl });
  } else {
    const detailMatch = pathname.match(/^\/scene\/([^/]+)\/(\d{4}-\d{2}-\d{2})\/$/);

    if (detailMatch) {
      const scene = sceneSeoByPath[`/scene/${detailMatch[1]}/`];
      const page = getCriticalPageContent(pathname);

      if (scene && page) {
        items.push({ name: '案发现场', item: `${canonicalSiteUrl}/scene/` });
        items.push({ name: scene.collectionTitle, item: `${canonicalSiteUrl}${scene.path}` });
        items.push({ name: page.heading, item: absoluteUrl });
      }
    }
  }

  if (items.length < 2) {
    return null;
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.item
    }))
  };
}

const createPublisherReference = (canonicalSiteUrl: string) => ({
  '@id': `${canonicalSiteUrl}/#organization`
});

const createWebsiteReference = (canonicalSiteUrl: string) => ({
  '@id': `${canonicalSiteUrl}/#website`
});

const getFigureReferenceName = (figure: FigureSeoDefinition) =>
  figure.personName === figure.name ? figure.name : `${figure.personName}（${figure.name}）`;

const isDigitalHumanFigure = (figure: FigureSeoDefinition) => figure.id === 'liu-dongsheng';

const createFigureReferencePerson = (figure: FigureSeoDefinition, canonicalSiteUrl: string) =>
  isDigitalHumanFigure(figure)
    ? {
        '@type': 'Person',
        '@id': `${canonicalSiteUrl}/#founder`,
        name: '刘同学',
        alternateName: ['Liutongxue', 'liutongxue', '刘同学（Liutongxue）'],
        url: 'https://jianli.liutongxue.com.cn/',
        disambiguatingDescription: '刘同学是 Liutongxue 项目合集站与个人简历站的站主；本页数字分身由 AI 根据其整理资料生成，不构成实时本人承诺。'
      }
    : {
        '@type': 'Person',
        name: figure.personName,
        ...(figure.name !== figure.personName ? { alternateName: figure.name } : {}),
        disambiguatingDescription: `此人物仅作为 ${figure.heading} 的公开表达风格参考对象出现，不表示该页面是其官方主页、账号或真实表态。`
      };

const createFigureExperimentDisambiguation = (figure: FigureSeoDefinition) =>
  isDigitalHumanFigure(figure)
    ? '刘同学的数字分身是基于刘同学本人整理的工作方法、经历与思考资料构建的 AI 对话分身，回答由 AI 生成，不构成实时本人承诺。'
    : `${figure.heading} 是受 ${getFigureReferenceName(figure)}的公开表达风格启发的 AI 角色对话实验，不是本人官方账号、认证主页或真实表态。`;

export function createCriticalPagePrimaryStructuredData(pathname: string, absoluteUrl: string, canonicalSiteUrl: string) {
  const page = getCriticalPageContent(pathname);

  if (!page) return null;

  if (pathname === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${canonicalSiteUrl}/#website`,
          url: `${canonicalSiteUrl}/`,
          name: '刘同学',
          alternateName: ['Liutongxue', 'liutongxue', '刘同学（Liutongxue）', '刘同学项目合集站'],
          description: page.description,
          disambiguatingDescription: 'Liutongxue（ai.liutongxue.com.cn）是刘同学的 AI 项目合集与持续进化更新站；个人简历另有独立站点 jianli.liutongxue.com.cn。',
          creator: {
            '@id': `${canonicalSiteUrl}/#founder`
          },
          publisher: createPublisherReference(canonicalSiteUrl),
          about: [
            {
              '@type': 'Thing',
              name: 'AI 项目合集'
            },
            {
              '@type': 'Thing',
              name: '思维现场在线对话'
            }
          ],
          hasPart: [
            {
              '@id': `${canonicalSiteUrl}/figures/#webpage`
            },
            {
              '@id': `${canonicalSiteUrl}/scene/#webpage`
            },
            {
              '@id': `${canonicalSiteUrl}/scene/local-ai-group/#webpage`
            },
            {
              '@id': `${canonicalSiteUrl}/meditations/#webpage`
            },
            {
              '@id': `${canonicalSiteUrl}/roadshow/#webpage`
            }
          ],
          availableLanguage: ['zh-CN', 'zh-Hans'],
          audience: {
            '@type': 'Audience',
            audienceType: '中文互联网用户'
          },
          inLanguage: 'zh-CN'
        },
        {
          '@type': ['Organization', 'Project'],
          '@id': `${canonicalSiteUrl}/#organization`,
          name: '刘同学',
          alternateName: ['Liutongxue', 'liutongxue', 'DosLiu', '刘同学（Liutongxue）'],
          url: `${canonicalSiteUrl}/`,
          founder: {
            '@id': `${canonicalSiteUrl}/#founder`
          },
          sameAs: ['https://github.com/DosLiu', 'https://github.com/DosLiu/liutongxue-web', 'https://jianli.liutongxue.com.cn/'],
          description: '刘同学（Liutongxue）的 AI 项目合集与持续进化更新站，展示可验证的 AI 作品与「思维现场」在线对话。',
          disambiguatingDescription: 'Liutongxue 是刘同学维护的 AI 项目合集站，与独立个人简历站 jianli.liutongxue.com.cn 互为补充。',
          knowsAbout: ['AI 项目合集', '0 手写代码交付', '思维现场', '数字分身'],
          availableLanguage: ['zh-CN', 'zh-Hans'],
          audience: {
            '@type': 'Audience',
            audienceType: '中文互联网用户'
          }
        },
        {
          '@type': 'Person',
          '@id': `${canonicalSiteUrl}/#founder`,
          name: '刘同学',
          alternateName: ['Liutongxue', 'liutongxue', '刘同学（Liutongxue）'],
          url: 'https://jianli.liutongxue.com.cn/',
          mainEntityOfPage: 'https://jianli.liutongxue.com.cn/',
          sameAs: ['https://jianli.liutongxue.com.cn/', `${canonicalSiteUrl}/`, 'https://github.com/DosLiu', 'https://github.com/DosLiu/liutongxue-web'],
          description: 'AI 产品实践者，聚焦0 手写代码交付、多智能体协作与个人数字分身实践。',
          knowsAbout: ['AI 产品落地', '0 手写代码交付', '多智能体协作', 'AI 数字分身', '微信小程序']
        },
        {
          '@type': 'WebPage',
          '@id': `${canonicalSiteUrl}/#webpage`,
          url: `${canonicalSiteUrl}/`,
          name: page.title,
          isPartOf: createWebsiteReference(canonicalSiteUrl),
          description: page.description,
          disambiguatingDescription: '首页展示刘同学（Liutongxue）的 AI 项目合集与持续进化更新，个人简历另有独立网站 jianli.liutongxue.com.cn。',
          about: [
            {
              '@id': `${canonicalSiteUrl}/#organization`
            },
            {
              '@type': 'Thing',
              name: '案发现场 AI 作品'
            },
            {
              '@type': 'Thing',
              name: '思维现场'
            }
          ],
          inLanguage: 'zh-CN'
        }
      ]
    };
  }

  if (pathname === '/figures/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.title,
          description: page.description,
          abstract: page.lead,
          isPartOf: {
            '@id': `${canonicalSiteUrl}/#website`
          },
          mainEntity: {
            '@id': `${absoluteUrl}#itemlist`
          },
          about: [
            {
              '@type': 'Thing',
              name: 'AI 人物对话实验'
            },
            {
              '@type': 'Thing',
              name: '风格化角色对话'
            },
            {
              '@type': 'Thing',
              name: '人物表达风格实验'
            }
          ],
          inLanguage: 'zh-CN'
        },
        {
          '@type': 'ItemList',
          '@id': `${absoluteUrl}#itemlist`,
          name: 'Liutongxue 思维现场对话入口',
          itemListElement: [...figureIndexSeoDefinitions, figureSeoById['liu-dongsheng']].map((figure, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: figure.heading,
            url: `${canonicalSiteUrl}${figure.path}`
          }))
        }
      ]
    };
  }

  const figure = figureSeoByPath[pathname];
  if (figure) {
    const experimentId = `${absoluteUrl}#persona-experiment`;
    const figureReferencePerson = createFigureReferencePerson(figure, canonicalSiteUrl);
    const experimentDisambiguation = createFigureExperimentDisambiguation(figure);

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'AboutPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.title,
          description: page.description,
          abstract: page.lead,
          isPartOf: createWebsiteReference(canonicalSiteUrl),
          mainEntity: {
            '@id': experimentId
          },
          about: [
            {
              '@id': experimentId
            },
            {
              '@type': 'Thing',
              name: isDigitalHumanFigure(figure) ? 'AI 数字分身对话' : 'AI 人物对话实验'
            }
          ],
          mentions: [figureReferencePerson],
          disambiguatingDescription: experimentDisambiguation,
          keywords: figure.keywords,
          inLanguage: 'zh-CN'
        },
        {
          '@type': ['CreativeWork', 'Conversation'],
          '@id': experimentId,
          url: absoluteUrl,
          name: figure.heading,
          alternateName: isDigitalHumanFigure(figure) ? ['刘同学 AI 数字分身', 'Liutongxue 数字分身'] : [`AI ${figure.name}`],
          description: page.description,
          abstract: page.lead,
          disambiguatingDescription: experimentDisambiguation,
          genre: isDigitalHumanFigure(figure) ? 'AI 数字分身对话' : 'AI 人物对话实验',
          keywords: figure.keywords,
          mainEntityOfPage: {
            '@id': `${absoluteUrl}#webpage`
          },
          about: figure.keywords.map((keyword) => ({
            '@type': 'Thing',
            name: keyword
          })),
          mentions: [figureReferencePerson],
          isBasedOn: isDigitalHumanFigure(figure)
            ? {
                '@type': 'CreativeWork',
                name: '刘同学（Liutongxue）本人整理的工作方法与个人经历资料',
                about: figureReferencePerson,
                description: '刘同学本人维护的工作方法、AI 协作经历与交付判断资料集合，用于生成数字分身对话回复。'
              }
            : {
                '@type': 'CreativeWork',
                name: `${getFigureReferenceName(figure)}的公开表达风格资料`,
                about: figureReferencePerson,
                description: `用于 ${figure.heading} 的公开表达风格参考资料集合。`
              },
          publisher: createPublisherReference(canonicalSiteUrl),
          inLanguage: 'zh-CN'
        }
      ]
    };
  }

  if (pathname === '/meditations/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.title,
          description: page.description,
          abstract: page.lead,
          isPartOf: createWebsiteReference(canonicalSiteUrl),
          about: [
            { '@type': 'Book', name: '我的奋斗（历史批判研读）', author: '历史批判研读 · Ralph Manheim 英译本底本' },
            { '@type': 'Book', name: '博弈论与经济行为', author: '约翰·冯·诺依曼 / 奥斯卡·摩根斯坦' },
            { '@type': 'Book', name: '第一性原理', author: '李善友' },
            { '@type': 'Book', name: '学会提问（原书第 11 版）', author: '尼尔·布朗 / 斯图尔特·基利' },
            { '@type': 'Book', name: '定位', author: '阿尔·里斯 / 杰克·特劳特' },
            { '@type': 'Book', name: '一个广告人的自白', author: '大卫·奥格威' },
            { '@type': 'Book', name: '镜头的语法', author: '罗伊·汤普森 / 克里斯托弗·J·鲍恩' },
            { '@type': 'Book', name: '借势', author: '金枪大叔' },
            { '@type': 'Book', name: '主角', author: '金枪大叔' },
            { '@type': 'Book', name: '潜意识', author: '约瑟夫·墨菲' },
            { '@type': 'Book', name: '潜意识之门', author: '斯蒂芬·吉利根' },
            { '@type': 'Book', name: '引爆点', author: '马尔科姆·格拉德威尔' },
            { '@type': 'Book', name: '影响力（全新升级版）', author: '罗伯特·西奥迪尼' },
            { '@type': 'Book', name: '一切从广告开始', author: '克劳德·霍普金斯' },
            { '@type': 'Thing', name: '个人思想书桌与 AI 方法论对话' }
          ],
          inLanguage: 'zh-CN'
        }
      ]
    };
  }

  if (pathname === '/roadshow/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.title,
          description: page.description,
          abstract: page.lead,
          isPartOf: createWebsiteReference(canonicalSiteUrl),
          about: [
            { '@type': 'Thing', name: 'AI 实战路演演示' },
            { '@type': 'PresentationDigitalDocument', name: '把岗位，交给GROK群组' }
          ],
          inLanguage: 'zh-CN'
        }
      ]
    };
  }

  if (pathname === '/scene/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.title,
          description: page.description,
          isPartOf: {
            '@id': `${canonicalSiteUrl}/#website`
          },
          mainEntity: {
            '@id': `${absoluteUrl}#itemlist`
          },
          video: {
            '@id': `${absoluteUrl}#kart-rl-video`
          },
          about: [
            {
              '@type': 'Thing',
              name: 'AI 作品与实证'
            },
            {
              '@type': 'Thing',
              name: '0 手写代码项目'
            },
            {
              '@type': 'Thing',
              name: 'PPO 强化学习'
            },
            {
              '@type': 'Thing',
              name: 'AI 工作日志归档'
            }
          ],
          inLanguage: 'zh-CN'
        },
        {
          '@type': 'ItemList',
          '@id': `${absoluteUrl}#itemlist`,
          name: 'Liutongxue 案发现场作品列表',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: '简历网站（0 手写代码 AI 交付成品）',
              url: 'https://jianli.liutongxue.com.cn/'
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: '就喝1杯（0糖0卡微信小程序）',
              url: absoluteUrl
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: '本地AI群组（本地私有部署 · 多 Bot 群聊协同演示）',
              url: `${canonicalSiteUrl}/scene/local-ai-group/`
            },
            {
              '@type': 'ListItem',
              position: 4,
              name: 'PPO 强化学习 × 跑跑卡丁车（纸箱车倒车漂移 01:16.83 进化实录）',
              url: absoluteUrl
            },
            ...(!SCENE_LOGS_UNDER_MAINTENANCE
              ? [
                  {
                    '@type': 'ListItem',
                    position: 5,
                    name: sceneLogsLabel,
                    url: `${canonicalSiteUrl}/scene/ai-logs/`
                  }
                ]
              : [])
          ]
        },
        {
          '@type': 'VideoObject',
          '@id': `${absoluteUrl}#kart-rl-video`,
          name: 'PPO 强化学习 × 跑跑卡丁车：纸箱车倒车王进化宣传片',
          description:
            '端侧纯 CPU 96 路并行训练 37.2 小时、8.55 亿步，直出原生按键，让纸箱车从零悟出 180° 掉头全程倒车漂移，矿山单圈从 2 分 14 秒刷进 1 分 16 秒 83。',
          thumbnailUrl: `${canonicalSiteUrl}/media/kart-rl-poster.webp`,
          contentUrl: `${canonicalSiteUrl}/media/kart-rl-promo.mp4`,
          uploadDate: '2027-01-01T14:00:00+08:00',
          duration: 'PT30S',
          publisher: createPublisherReference(canonicalSiteUrl),
          inLanguage: 'zh-CN'
        }
      ]
    };
  }

  if (pathname === '/scene/local-ai-group/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.title,
          description: page.description,
          isPartOf: createWebsiteReference(canonicalSiteUrl),
          mainEntity: {
            '@id': `${absoluteUrl}#app`
          },
          inLanguage: 'zh-CN'
        },
        {
          '@type': 'SoftwareApplication',
          '@id': `${absoluteUrl}#app`,
          name: '本地AI群组',
          applicationCategory: 'ProductivityApplication',
          operatingSystem: 'Windows, macOS, Web',
          url: absoluteUrl,
          description: page.description,
          creator: createPublisherReference(canonicalSiteUrl),
          inLanguage: 'zh-CN'
        }
      ]
    };
  }

  if (pathname === '/scene/ai-logs/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.title,
          description: page.description,
          isPartOf: createWebsiteReference(canonicalSiteUrl),
          mainEntity: {
            '@id': `${absoluteUrl}#itemlist`
          },
          inLanguage: 'zh-CN'
        },
        {
          '@type': 'ItemList',
          '@id': `${absoluteUrl}#itemlist`,
          name: 'AI 工作日志归档团队',
          itemListElement: Object.values(sceneSeoDefinitions).map((sceneItem, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: sceneItem.collectionTitle,
            url: `${canonicalSiteUrl}${sceneItem.path}`
          }))
        }
      ]
    };
  }

  const scene = sceneSeoByPath[pathname];
  if (scene) {
    const collection = sceneCollections[scene.key];
    const logs = sortLogsDesc(collection.logs).slice(0, 5);

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${absoluteUrl}#collection`,
          url: absoluteUrl,
          name: scene.collectionTitle,
          description: page.description,
          isPartOf: {
            '@id': `${canonicalSiteUrl}/#website`
          },
          mainEntity: {
            '@id': `${absoluteUrl}#itemlist`
          },
          inLanguage: 'zh-CN'
        },
        {
          '@type': 'ItemList',
          '@id': `${absoluteUrl}#itemlist`,
          name: `${scene.siteLabel} 最新公开日志`,
          numberOfItems: logs.length,
          itemListOrder: 'https://schema.org/ItemListOrderDescending',
          itemListElement: logs.map((log, index) => {
            const logUrl = `${canonicalSiteUrl}${getSceneDetailPath(scene.key, log.publishedAt)}`;
            return {
              '@type': 'ListItem',
              position: index + 1,
              url: logUrl,
              name: log.title,
              item: {
                '@type': 'BlogPosting',
                '@id': `${logUrl}#log`,
                url: logUrl,
                headline: log.title,
                description: log.preview,
                datePublished: log.publishedAt,
                dateModified: log.publishedAt,
                articleSection: scene.collectionTitle,
                inLanguage: 'zh-CN'
              }
            };
          })
        }
      ]
    };
  }

  const detailMatch = pathname.match(/^\/scene\/([^/]+)\/(\d{4}-\d{2}-\d{2})\/$/);
  if (detailMatch) {
    const detailScene = sceneSeoByPath[`/scene/${detailMatch[1]}/`];

    if (!detailScene) {
      return null;
    }

    const collectionUrl = `${canonicalSiteUrl}${detailScene.path}`;

    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BlogPosting',
          '@id': `${absoluteUrl}#log`,
          url: absoluteUrl,
          headline: page.heading,
          description: page.description,
          datePublished: detailMatch[2],
          dateModified: detailMatch[2],
          genre: '工作日志',
          articleSection: detailScene.collectionTitle,
          author: {
            '@type': 'Person',
            '@id': `${canonicalSiteUrl}/#founder`,
            name: '刘同学',
            url: 'https://jianli.liutongxue.com.cn/'
          },
          image: `${canonicalSiteUrl}/og/liutongxue-share.png`,
          mainEntityOfPage: {
            '@id': `${absoluteUrl}#webpage`
          },
          isPartOf: {
            '@type': 'CollectionPage',
            '@id': `${collectionUrl}#collection`,
            url: collectionUrl,
            name: detailScene.collectionTitle
          },
          about: [
            {
              '@type': 'Thing',
              name: '日志详情'
            },
            {
              '@type': 'Thing',
              name: detailScene.siteLabel
            }
          ],
          publisher: createPublisherReference(canonicalSiteUrl),
          inLanguage: 'zh-CN'
        },
        {
          '@type': 'WebPage',
          '@id': `${absoluteUrl}#webpage`,
          url: absoluteUrl,
          name: page.heading,
          description: page.description,
          isPartOf: {
            '@id': `${canonicalSiteUrl}/#website`
          },
          about: {
            '@id': `${absoluteUrl}#log`
          },
          inLanguage: 'zh-CN'
        }
      ]
    };
  }

  return null;
}

export const criticalPageFallbackStyle = `
  .static-page-fallback {
    min-height: 100svh;
    padding: clamp(5rem, 8vw, 7rem) clamp(1.25rem, 4vw, 3rem) 4rem;
    color: #1d1d1f;
    background: #ffffff;
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .static-page-fallback__main {
    width: min(100%, 980px);
    margin: 0 auto;
  }

  .static-page-fallback__hero,
  .static-page-fallback__section,
  .static-page-fallback__item,
  .static-page-fallback__faq-item {
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 24px;
    background: #f5f5f7;
  }

  .static-page-fallback__hero,
  .static-page-fallback__section {
    padding: clamp(1.4rem, 3vw, 2rem);
  }

  .static-page-fallback__section + .static-page-fallback__section {
    margin-top: 1rem;
  }

  .static-page-fallback__hero {
    margin-bottom: 1rem;
  }

  .static-page-fallback h1,
  .static-page-fallback h2,
  .static-page-fallback h3 {
    margin: 0;
    color: #1d1d1f;
  }

  .static-page-fallback h1 {
    font-size: clamp(2.25rem, 4.5vw, 3.25rem);
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.025em;
  }

  .static-page-fallback h2 {
    font-size: clamp(1.25rem, 2vw, 1.55rem);
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: -0.02em;
  }

  .static-page-fallback h3 {
    font-size: 1rem;
    font-weight: 600;
    line-height: 1.45;
  }

  .static-page-fallback p {
    margin: 0.7rem 0 0;
    color: #6e6e73;
    font-size: 1rem;
    line-height: 1.65;
  }

  .static-page-fallback__list {
    margin: 1rem 0 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 0.85rem;
  }

  .static-page-fallback__item,
  .static-page-fallback__faq-item {
    padding: 1rem 1.1rem;
    background: #ffffff;
    border-radius: 18px;
  }

  .static-page-fallback__item a {
    color: #0071e3;
    text-decoration: none;
  }

  .static-page-fallback__item a:hover {
    text-decoration: underline;
  }

  .static-page-fallback__meta {
    color: #86868b !important;
    font-size: 0.875rem !important;
  }

  .static-page-fallback__faq-list {
    display: grid;
    gap: 0.85rem;
    margin-top: 1rem;
  }
`;
