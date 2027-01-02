# HypePaper

Paste an arXiv link and get a note that says what the paper does: a short summary, the key ideas, the abstract, and links to the code and to the full analysis on [HypePaper](https://hypepaper.app/?utm_source=obsidian&utm_medium=readme&utm_campaign=obsidian-plugin), your first academic research assistant.

[中文说明](#中文说明)

![A note made from an arXiv link](docs/screenshot.png)

## Install

1. In Obsidian, open **Settings → Community plugins** and turn community plugins on if you have not yet.
2. Select **Browse** and search for **HypePaper**.
3. Select **Install**, then **Enable**.

Or start from the [plugin page](https://community.obsidian.md/plugins/hypepaper).

## Use

1. Open the command palette and run **HypePaper: Add an arXiv paper**.
2. Paste an arXiv link or number, such as `1706.03762`.
3. Select **Add note**.

The note goes to your default folder for new notes. If a note with the paper's title is already there, it is opened and never overwritten.

## What is in the note

- Properties: title, authors, publication date, arXiv link, and the GitHub link when HypePaper knows one.
- The summary and key ideas, when HypePaper has them. With Obsidian in Chinese, Japanese or Korean, they are in your language when a translation exists. Otherwise the summary is in English and the key ideas are left out.
- The abstract, as written by the authors.
- A link to the full analysis, when there is one.

Papers that HypePaper does not have yet, and old arXiv numbers such as `hep-th/9901001`, are not supported.

## Network use

The plugin contacts one service, `api.hypepaper.app`, and only when you select **Add note**. It asks for the paper you named, so it sends the arXiv number, plus your Obsidian language when that is Chinese, Japanese or Korean. Your notes, file names and vault are never sent. There is no telemetry in the plugin. Like any web server, HypePaper sees the request itself, including its IP address: see the [privacy policy](https://hypepaper.app/privacy).

## Price and account

The plugin is free and needs no account. The full analysis opens on the HypePaper website, where reading it to the end needs a free account.

Tested on Obsidian 1.12.7 for macOS. It uses no desktop-only features, but it has not been tried on a phone yet.

Questions: support@hypepaper.app, or open an issue. The source is under the [MIT license](LICENSE).

---

## 中文说明

粘贴 arXiv 链接，就能生成一篇论文笔记：简短摘要、核心思路、原文摘要、代码链接，以及 HypePaper 上完整分析的链接。

**安装：** 在 Obsidian 中打开「设置 → 第三方插件」，启用第三方插件，再点击「浏览」，搜索 **HypePaper**，安装后启用。

**使用：**

1. 打开命令面板，运行「HypePaper: 添加 arXiv 论文」。
2. 粘贴 arXiv 链接或编号，例如 `1706.03762`。
3. 点击「创建笔记」。

- 界面语言为中文时，如果已有中文翻译，摘要和核心思路显示中文；否则摘要显示英文，不显示核心思路。
- 只有点击「创建笔记」时才会联网，只向 `api.hypepaper.app` 发送 arXiv 编号和界面语言，不会发送笔记、文件名或库中的其他内容。
- 插件免费，无需注册。在网站上阅读完整分析需要免费账号。
