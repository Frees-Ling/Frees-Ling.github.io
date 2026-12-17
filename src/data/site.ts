export const site = {
  name: 'Frees Blog',
  owner: 'Frees Ling',
  alias: '凛风',
  description: '在代码、智能与生活之间，记录仍在生长的想法。',
  url: 'https://frees-ling.dev',
  email: 'freesling496@gmail.com',
  qq: '3805999686',
  repo: 'Frees-Ling/Frees-Ling.github.io',
};

/** 主导航：保留第二版入口，让代表作品也容易找到。 */
export const nav = [
  { href: '/', label: '首页', title: '首页' },
  { href: '/archive/', label: '归档', title: '归档' },
  { href: '/projects/', label: '作品', title: '作品与项目' },
  { href: '/about/', label: '关于', title: '关于' },
  { href: '/friends/', label: '友链', title: '朋友们' },
];

/** 页脚承载的低频页面 —— 与一级导航互补，两者合计覆盖全站，不留孤岛。 */
export const secondaryNav = [
  { href: '/privacy/', label: '隐私说明', latin: 'PRIVACY' },
  {
    href: 'https://hub.frees-ling.dev/',
    label: '本地工具箱',
    latin: 'WEB HUB',
  },
  { href: '/topics/', label: '主题', latin: 'TOPICS' },
  { href: '/research/', label: '研究', latin: 'RESEARCH' },
  { href: '/notes/', label: '随笔', latin: 'NOTES' },
  { href: '/blog/', label: '文章', latin: 'BLOG' },
  { href: '/now/', label: '此刻', latin: 'NOW' },
  { href: '/music/', label: '声音', latin: 'MUSIC' },
  { href: '/gallery/', label: '相册', latin: 'GALLERY' },
  { href: '/guestbook/', label: '留言板', latin: 'GUESTBOOK' },
  { href: '/history/', label: '历史', latin: 'HISTORY' },
];

export const socials = [
  { label: 'GitHub', href: 'https://github.com/Frees-Ling' },
  { label: 'X / Twitter', href: 'https://x.com/LingFrees23428' },
  { label: 'Telegram', href: 'https://t.me/Frees_Ling_bot' },
  { label: 'Bilibili', href: 'https://space.bilibili.com/1066292128' },
];

export const researchTracks = [
  {
    index: '01',
    title: '麻将 AI 与决策系统',
    state: 'Researching',
    text: '关注策略质量、统计可信度和可复现实验，而不只看单一准确率。',
  },
  {
    index: '02',
    title: '机器学习的几何直觉',
    state: 'Writing',
    text: '从线性代数、注意力机制和 Transformer 的结构重新理解模型。',
  },
  {
    index: '03',
    title: '机器人与视觉',
    state: 'Building',
    text: '把目标检测、数据工程与真实硬件控制连接成可以运行的系统。',
  },
];

export const nowItems = [
  { label: '正在研究', value: '麻将 AI 的评估方法与证据链' },
  { label: '正在构建', value: 'Frees Blog 的下一阶段内容体系' },
  { label: '正在学习', value: '更可靠的模型推理与工程实践' },
  { label: '正在创作', value: '音乐、角色印象曲与声音实验' },
];
