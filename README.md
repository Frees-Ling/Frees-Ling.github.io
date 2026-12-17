# Frees Blog

Frees Ling 的个人博客，记录编程、研究和生活，也存放我的项目与摄影。

[访问博客](https://frees-ling.dev) · [文档索引](docs/README.md) · [旧站归档](archives/README.md)

[![质量检查](https://github.com/Frees-Ling/Frees-Ling.github.io/actions/workflows/quality.yml/badge.svg)](https://github.com/Frees-Ling/Frees-Ling.github.io/actions/workflows/quality.yml)

## 关于这个项目

**Frees Blog** 是用 Astro 7 构建的静态站。这版恢复了第二版博客的 [Fuwari](https://github.com/saicaca/fuwari) 风格，保留深浅主题、文章分类、全文搜索和 RSS。旧文章链接仍能打开对应正文，旧站快照可从站内「历史」查看。

**Frees Studio** 是同一仓库里的本地编辑和知识库工具。它与博客共用 Markdown 渲染，支持文章预览，且不随博客发布。

## 本地运行

使用 [Node.js 26](.nvmrc) 与 npm。在仓库根目录运行：

```bash
npm ci
npm run dev
```

开发地址以终端输出为准。写文章请放在 [`src/content/posts/`](src/content/posts/)；全文搜索需要先生成索引，用生产构建预览：

```bash
npm run build
npm run preview
```

静态站与搜索索引输出到 `dist/`。如需打开本地 Studio，在另一终端运行 `npm run studio -- start`，详见 [Studio 知识库说明](docs/studio/knowledge-base.md)及[凭证管理](docs/security/security.md)。

## 目录

| 位置 | 用途 |
| --- | --- |
| [`src/`](src/) | Astro 页面、文章、组件和样式。组件分为站点外壳 `layout`、文章 `blog` 和独立部件 `widgets` |
| [`studio/`](studio/) | 本地编辑器、知识库、媒体与备份 |
| [`scripts/`](scripts/) | 质量检查 `checks`、资源生成 `assets`、浏览器验证 `visual` 与自动化 |
| [`public/`](public/) | 固定 URL 的静态资源；`history/` 为只读旧站快照 |
| [`docs/`](docs/) | 站点、Studio、安全、架构与历史审计文档 |

## 检查与发布

```bash
npm run check
npm test
npm run build
npm run check:html
```

仓库的 [GitHub Pages 工作流](.github/workflows/deploy.yml) 在 `main` 更新后先跑质量检查，再构建和部署静态站。维护者可查看[发布检查清单](docs/execution/RELEASE_CHECKLIST.md)和[协作约定](AGENTS.md)。

## 许可

仓库源码见 [MIT License](LICENSE)，Fuwari 保留其[原始许可](docs/licenses/Fuwari.txt)。文章、插画、照片与音乐的权利分别归原作者，不随源码许可授予。
