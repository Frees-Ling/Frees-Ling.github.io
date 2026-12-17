type Project = {
  id: string;
  name: string;
  type: string;
  status: string;
  description: string;
  tags: string[];
  articles: string[];
  repo: string | null;
  repoStatus: string;
  evidence?: { label: string; href: string }[];
};

/** 已有公开入口的作品，优先给读者可以直接打开的证据。 */
export const featuredProjects: Project[] = [
  {
    id: 'web-hub',
    name: 'Frees Web Hub',
    type: '浏览器工具箱',
    status: '在线可用',
    description:
      '把常用的文本处理和格式转换放进一个网页。不用安装，输入在浏览器本地处理。',
    tags: ['文本处理', '格式转换', '浏览器本地处理'],
    articles: [],
    repo: null,
    repoStatus: '未列仓库',
    evidence: [{ label: '打开工具箱', href: 'https://hub.frees-ling.dev/' }],
  },
  {
    id: 'frees-craft',
    name: 'Frees-Craft',
    type: 'Minecraft 桌面启动器',
    status: '公开 Alpha',
    description:
      '把整合包与联机房间放进同一个桌面启动器。Alpha 发布说明记录了两套独立客户端在同一台 Mac 上加入同一个 Fabric 服务器的验证。',
    tags: ['Minecraft', 'Electron', 'Fabric'],
    articles: [],
    repo: 'https://github.com/Frees-Ling/frees-craft',
    repoStatus: '公开仓库',
    evidence: [
      {
        label: '查看 Alpha.16 发布说明',
        href: 'https://github.com/Frees-Ling/frees-craft/releases/tag/v0.1.0-alpha.16',
      },
    ],
  },
  {
    id: 'fuwari-recovery',
    name: 'Frees Blog · Fuwari 恢复',
    type: '个人博客',
    status: '已部署',
    description:
      '恢复这个博客的第二版 Fuwari 布局，保留旧文章地址和站内搜索。依赖修复随同恢复版本走完 GitHub Pages 的自动发布。',
    tags: ['Astro', 'Fuwari', 'GitHub Pages'],
    articles: ['competition-write'],
    repo: 'https://github.com/Frees-Ling/Frees-Ling.github.io',
    repoStatus: '公开仓库',
    evidence: [
      {
        label: '查看恢复 PR',
        href: 'https://github.com/Frees-Ling/Frees-Ling.github.io/pull/129',
      },
      {
        label: '查看部署记录',
        href: 'https://github.com/Frees-Ling/Frees-Ling.github.io/actions/runs/49970334799',
      },
    ],
  },
];

/** 区分成文的实践记录和还没有公开结论的研究。 */
export const projectNotes: Project[] = [
  {
    id: 'vision-notes',
    name: '计算机视觉笔记',
    type: '实践笔记',
    status: '公开记录',
    description:
      '从 YOLO 数据标注、训练配置到问题排查和反馈图表分析的一组实践笔记。',
    tags: ['YOLO', 'Python', '计算机视觉'],
    articles: ['yolo-shubiao', 'yolo-train-recommand', 'qa', 'fankui'],
    repo: null,
    repoStatus: '未列仓库',
  },
  {
    id: 'robotics',
    name: '机器人实验',
    type: '硬件实践',
    status: '探索中',
    description:
      '从 Unitree Go2 的基础配置和开发演示开始，记录和真实设备交互的过程。',
    tags: ['机器人', 'Linux', '控制'],
    articles: ['unitree-go2-demo'],
    repo: null,
    repoStatus: '未列仓库',
  },
  {
    id: 'mahjong-ai',
    name: '麻将 AI',
    type: '研究工程',
    status: '持续研究',
    description:
      '研究日麻决策和 RankEV 的评估方法，目前还没有可以公开复查的成文结论。',
    tags: ['麻将', '决策', '统计评估'],
    articles: [],
    repo: null,
    repoStatus: '未列仓库',
  },
];

/** 供项目链接校验使用；关联文章必须存在于构建产物。 */
export const projects = [...featuredProjects, ...projectNotes];

/** 文章 slug → 标题。供项目页显示关联文章的可读名称。 */
export const articleTitles: Record<string, string> = {
  'competition-write': '项目开发随笔 v1.0',
  'yolo-shubiao': 'YOLO 新应用 · 数据标注篇',
  'yolo-train-recommand': 'YOLO 训练推荐配置',
  qa: 'YOLO 训练中产生的问题及解决方案',
  fankui: 'YOLO 新应用 · 反馈图表解析',
  'unitree-go2-demo': 'Unitree Go2 基础开发演示及配置',
};
