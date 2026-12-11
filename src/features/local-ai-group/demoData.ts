export type BotRoleKind = 'user' | 'lead' | 'writer' | 'editor';
export type AttachmentKey = 'script_v2' | 'shot_list' | 'weekly_plan' | 'kb_tone' | 'kb_shots' | 'replay_brief';

export type DemoAttachment = {
  key: AttachmentKey;
  name: string;
  badge: string;
  content: string;
};

export type DemoMessage = {
  id: string;
  sender: BotRoleKind;
  name: string;
  role?: string;
  time: string;
  text: string;
  attachment?: AttachmentKey;
};

export type DemoMember = {
  name: string;
  role: string;
  kind: BotRoleKind;
};

export type DemoConversationId = 'group' | 'leadBot';

export type DemoConversation = {
  id: DemoConversationId;
  type: 'group' | 'bot';
  name: string;
  subtitle: string;
  time: string;
  unread: number;
  hasMoreLoaded: boolean;
  members: DemoMember[];
  knowledgeKeys: AttachmentKey[];
  earlierMessages: DemoMessage[];
  messages: DemoMessage[];
  replayScript: Array<Omit<DemoMessage, 'id' | 'time'>>;
};

export const DEMO_ATTACHMENTS: Record<AttachmentKey, DemoAttachment> = {
  script_v2: {
    key: 'script_v2',
    name: '口播脚本_v2.md',
    badge: '文档 · 只读预览',
    content: `# 短视频选题：为什么我把 AI 团队装进了自己电脑里？

【00:00-00:05 黄金 3 秒钩子】
画面：切入本地客户端绿点「本地主机已连接」
口播：别再一个窗口反复复制粘贴了——我直接在自己电脑搭了个「AI 新媒体部」。

【00:05-00:25 群聊协同演示】
口播：发一句话进群里，主管先拆选题，文案专员调用本地知识库写脚本，剪辑专员同步对好分镜和字幕卡点。

【00:25-00:50 本地部署与知识库优势】
口播：历史会话、草稿规范和本地知识库全留存在个人主机，改完保存即时生效；推理时仅把命中上下文按需直连云端大模型 API，不经过第三方 SaaS 托管平台。

【00:50-00:60 结尾引导】
口播：想亲自点点看这套界面？打开主页「案发现场」就能体验 1:1 只读演示。`
  },
  shot_list: {
    key: 'shot_list',
    name: '分镜节奏表_60s.txt',
    badge: '分镜 · 只读预览',
    content: `00:00 - 00:05 | 景别：特写录屏 | 字幕：把 AI 团队装进本地主机 | BGM：轻电子节拍渐入
00:05 - 00:18 | 景别：群聊全景 | 字幕：1 句话派活 → 主管拆解 → 双员工接力 | 音效：清脆气泡弹出
00:18 - 00:36 | 景别：分屏对比 | 字幕：本地知识库共享 · 直连云端大模型 API | 节奏：每 3 秒切一次焦点
00:36 - 00:52 | 景别：附件弹出 | 字幕：脚本与分镜自动归档回本地工作区 | BGM：鼓点推进
00:52 - 01:00 | 景别：品牌收尾 | 字幕：来「案发现场」体验只读演示 | 音效：柔和收尾`
  },
  weekly_plan: {
    key: 'weekly_plan',
    name: '本周新媒体排期表.md',
    badge: '排期 · 只读预览',
    content: `# 本周内容发布排期（新媒体运营主管整理）

- 周二｜图文《0 行手写代码交付个人网站复盘》｜状态：脚本已审，待配图
- 周四｜短视频《用本地AI群组把多 Bot 装进个人主机》｜状态：文案 + 分镜已完成
- 周六｜长文《一人公司如何搭建本地知识库与 AI 团队》｜状态：选题讨论中

* 归档路径：本地工作区 /workspace/media-ops/`
  },
  kb_tone: {
    key: 'kb_tone',
    name: '品牌口吻与禁用词规范.md',
    badge: '知识库 · 只读预览',
    content: `# 本地知识库 / 品牌口吻与禁用词规范（主管 & 文案挂载）

1. 表达克制真实：讲清本地部署与云端大模型 API 的技术边界，不写夸大宣传词。
2. 面向同行与产品决策者：直接呈现工作流、交付证据与可点击体验入口。
3. 品牌与数字口径：产品名固定写作「本地AI群组」，时长统一用「60 秒」，数字用阿拉伯数字。
4. 本地实时更新：直接在个人主机保存 Markdown，所有挂载此文件的 Bot 下次对话即刻生效，无需反复上传云端后台。`
  },
  kb_shots: {
    key: 'kb_shots',
    name: '短视频分镜与节奏模板.md',
    badge: '知识库 · 只读预览',
    content: `# 本地知识库 / 短视频分镜与节奏模板（剪辑专员挂载）

- 前 3 秒：核心界面反差 + 一句话定锚点
- 节奏控制：每 3～5 秒切换一次特写 / 全景视角
- 字幕规范：单行不超过 14 字，关键技术词高亮
- 成果回流：每次终审通过的分镜表自动归档至 /kb/shots/，供后续项目复用`
  },
  replay_brief: {
    key: 'replay_brief',
    name: '小红书图文_终审交付包.txt',
    badge: '交付包 · 只读预览',
    content: `【标题备选 3 条】
1. 我在自己电脑搭了个本地AI群组，发一句话 3 个 Bot 接力干活
2. 本地目录即知识库：跑在个人主机里的多 Bot 群聊长什么样？
3. 告别单窗口复制粘贴！用本地AI群组管好你的主管、文案和剪辑

【封面与配图顺序】
- Apple 浅色留白底 + 客户端实拍窗口 + 左上角「本地私有部署」标识
- 配图顺序：总览界面 → 群聊分工特写 → 本地知识库挂载 → 架构边界说明`
  }
};

export function createInitialDemoConversations(): Record<DemoConversationId, DemoConversation> {
  return {
    group: {
      id: 'group',
      type: 'group',
      name: '新媒体运营部',
      subtitle: '4 位成员 · 群聊',
      time: '10:52',
      unread: 0,
      hasMoreLoaded: false,
      members: [
        { name: '你（主机用户）', role: '发起人 · 下达需求与拍板', kind: 'user' },
        { name: '新媒体运营主管', role: '统筹拆解 · 终审把关', kind: 'lead' },
        { name: '文案专员', role: '选题钩子 · 口播与图文脚本', kind: 'writer' },
        { name: '剪辑专员', role: '分镜节奏 · 字幕与 BGM 卡点', kind: 'editor' }
      ],
      knowledgeKeys: ['kb_tone', 'kb_shots'],
      earlierMessages: [
        {
          id: 'g-old-1',
          sender: 'user',
          name: '主机用户',
          time: '昨天 18:10',
          text: '下周围绕「本地AI群组」做一条 60 秒短视频，大家先各自准备一版思路。'
        },
        {
          id: 'g-old-2',
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          time: '昨天 18:11',
          text: '收到！我先把受众定在独立开发者和效率控，重点讲清「本地私有部署 + 本地知识库 + 多 Bot 群聊协同」三个核心价值，明天上午出完整脚本与分镜。'
        }
      ],
      messages: [
        {
          id: 'g-1',
          sender: 'user',
          name: '主机用户',
          time: '10:48',
          text: '今天把那条 60 秒「本地AI群组」介绍短视频的脚本和分镜敲定，节奏要利落，不要讲空话。'
        },
        {
          id: 'g-2',
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          time: '10:49',
          text: '明白，我立刻分工：\n1. @文案专员 参考本地知识库写一版 60 秒口播脚本，前 3 秒直接抛「把 AI 团队装进本地主机」的强钩子；\n2. @剪辑专员 同步按 60 秒拆出分镜节奏和字幕高亮表。\n完成后我做终审汇总。'
        },
        {
          id: 'g-3',
          sender: 'writer',
          name: '文案专员',
          role: '文案',
          time: '10:50',
          text: '已检索本地知识库《品牌口吻与禁用词规范.md》，脚本定稿！按「3 秒反差钩子 → 群聊接力 → 本地知识库 + 直连云端大模型 API 优势 → 网站只读演示引导」四段收口，总字数控制在 210 字以内。',
          attachment: 'script_v2'
        },
        {
          id: 'g-4',
          sender: 'editor',
          name: '剪辑专员',
          role: '剪辑',
          time: '10:51',
          text: '已对齐本地知识库《短视频分镜与节奏模板.md》完成逐句卡点：每 3～5 秒切一次画面焦点，群聊气泡弹出配清脆微音效，字幕表已导出。',
          attachment: 'shot_list'
        },
        {
          id: 'g-5',
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          time: '10:52',
          text: '两份交付物已交叉核对无误：口播时长 58 秒，终稿已同步归档回本地工作区方便后续复盘调用。点击上方附件即可直接审阅，你确认后我就安排下午粗剪。'
        }
      ],
      replayScript: [
        {
          sender: 'user',
          name: '主机用户',
          text: '不错！顺手再衍生一套小红书图文封面标题和配图顺序，今天一起发。'
        },
        {
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          text: '收到，@文案专员 结合品牌口吻规范出 3 条标题，@剪辑专员 给 4 页图文视觉顺序，完成后我统一汇总。'
        },
        {
          sender: 'writer',
          name: '文案专员',
          role: '文案',
          text: '3 条备选标题已出，分别主打「效率反差」「本地知识库掌控感」「多 Bot 分工」，避开了套路营销词。'
        },
        {
          sender: 'editor',
          name: '剪辑专员',
          role: '剪辑',
          text: '4 张配图节奏已定：总览界面 → 群聊分工特写 → 本地知识库挂载 → 架构边界说明，视觉统一浅色留白。'
        },
        {
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          text: '小红书图文交付包已整理完毕并同步归档，点击下方附件即可审阅。',
          attachment: 'replay_brief'
        }
      ]
    },
    leadBot: {
      id: 'leadBot',
      type: 'bot',
      name: '新媒体运营主管',
      subtitle: '独立主管 Bot · 1v1 汇报',
      time: '10:37',
      unread: 1,
      hasMoreLoaded: false,
      members: [
        { name: '你（主机用户）', role: '发起人 · 1v1 决策', kind: 'user' },
        { name: '新媒体运营主管', role: '独立 Bot · 统筹排期与复盘', kind: 'lead' }
      ],
      knowledgeKeys: ['kb_tone'],
      earlierMessages: [
        {
          id: 'b-old-1',
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          time: '周一 09:00',
          text: '早安！上周图文自然阅读转化率最高的是「0 行手写代码交付实录」，本周建议继续围绕真实实战作品延展。'
        }
      ],
      messages: [
        {
          id: 'b-1',
          sender: 'user',
          name: '主机用户',
          time: '10:35',
          text: '给我一份本周新媒体部门的整体排期，不需要进大群讨论，先发我私聊确认。'
        },
        {
          id: 'b-2',
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          time: '10:37',
          text: '好的，本周 3 篇内容排期已整理完毕：周二图文复盘、周四 60 秒短视频演示「本地AI群组」、周六深度长文。\n\n所有草稿与本地知识库文档均留在个人主机工作区，你确认后我再去「新媒体运营部」群里正式给文案专员和剪辑专员派单。',
          attachment: 'weekly_plan'
        }
      ],
      replayScript: [
        {
          sender: 'user',
          name: '主机用户',
          text: '周四那条 60 秒短视频优先级调到最高，今天先把脚本和分镜跑出来。'
        },
        {
          sender: 'lead',
          name: '新媒体运营主管',
          role: '主管',
          text: '收到，已将周四短视频置顶为 P0，并同步去「新媒体运营部」群里调度文案专员与剪辑专员开工，有进展我第一时间在这里向你汇报。'
        }
      ]
    }
  };
}
