# ✍️ Writing Agent

[English](README.md) | [Français](README.fr.md) | [Español](README.es.md) | [中文](README.zh.md) | [Nederlands](README.nl.md) | [Русский](README.ru.md) | [한국어](README.ko.md)

**用 AI 以你自己的语气写作，再将草稿与数千本已出版的书籍和新闻文章进行比较。**
*由 Ghost Protocol 方法论驱动*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-green.svg)](https://nodejs.org/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

> 本页是 3.0 版的简介。完整的最新文档请见[英文版](README.md)。

Writing Agent 是一个开源 CLI 工具。它根据你掌控的语气档案和你提供的事实来起草博客、帖子、邮件等内容，然后进行 40 项检查，例如句子过于零碎、套话、重复的句首等。

各项范围取自 2,092 份公有领域的书籍、杂志和报纸样本，以及 4,088 篇 Wikinews 文章。

**它不承诺什么。** 它不以绕过 AI 检测器为目的，也没有任何工具能保证检测结果。如果学校、出版方或平台有要求，请说明你使用了 AI。

### v3.0 新功能（2026年12月）

- **不编造故事。** 草稿只使用你在 `--context` 中提供的内容。缺少事实时，会留下 `[ADD: ...]` 标记。
- **与真实文章比较。** 96% 的书籍样本和 98% 的新闻文章能够通过。
- **写作笔记。** `ghost craft` 展示优秀作家的 15 种写法，并附例句和出处。

---

## 目录

- [工作原理](#工作原理)
- [架构](#架构)
- [安装](#安装)
- [快速开始](#快速开始)
- [CLI 参考](#cli-参考)
- [内容类型](#内容类型)
- [40 点 QA 系统](#40-点-qa-系统)
- [平台适配器](#平台适配器)
- [语音配置](#语音配置)
- [配置](#配置)
- [Wiki 和示例](#wiki-和示例)
- [研究与引用](#研究与引用)
- [贡献](#贡献)
- [许可证](#许可证)

---

## 工作原理

Ghost Protocol v3 基于四条核心法则运行：

1. 只使用你提供的事实。
2. 你的语气优先。
3. 学习写法，不照抄文字。
4. 将草稿与已出版的文章比较。

### 5 阶段流水线

```
┌─────────────────────────────────────────────────────────────────────┐
│                      GHOST PROTOCOL PIPELINE                        │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──┐ │
│  │ STAGE 1  │──▶│ STAGE 2  │──▶│ STAGE 3  │──▶│ STAGE 4  │──▶│5 │ │
│  │ Profile  │   │ Pattern  │   │  40-Pt   │   │ Platform │   │  │ │
│  │ Intake   │   │ Inject   │   │   QA     │   │ Adapt    │   │  │ │
│  └──────────┘   └──────────┘   └────┬─────┘   └──────────┘   └──┘ │
│                                     │                               │
│                              FAIL? ◀┘                               │
│                                │                                    │
│                         ┌──────▼──────┐                             │
│                         │  Targeted   │                             │
│                         │  Revision   │──── Loop back to Stage 2    │
│                         └─────────────┘                             │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 安装

### 前置条件

- Node.js 20+
- npm 或 yarn
- Anthropic API 密钥（用于 Claude）或 OpenAI API 密钥（用于 GPT-4）

### 安装

```bash
git clone https://github.com/itallstartedwithaidea/writing-agent.git
cd writing-agent
npm install
npm link
cp config/default.yaml config/local.yaml
```

---

## 快速开始

### 撰写 LinkedIn 帖子

```bash
ghost write --type linkedin --topic "Why most Google Ads accounts waste 40% of budget on branded search they'd get organically"
```

### 撰写博客文章

```bash
ghost write --type blog --topic "The ROAS trap: why your client thinks they're winning while actually losing" --length 1500
```

### 撰写 Reddit 评论

```bash
ghost write --type reddit-comment --context "Someone asked: What's the biggest Google Ads mistake you see?" --tone casual
```

### 对现有文本运行检测 QA

```bash
ghost check --file my-article.md
ghost check --text "paste your text here"
ghost check --file my-article.md
```

---

## 内容类型

| 类型 | CLI 标志 | 描述 | 默认长度 |
|------|----------|-------------|---------------|
| 博客文章 | `blog` | 面向网站/Substack 的长篇专家内容 | 1200 词 |
| LinkedIn 帖子 | `linkedin` | 专业思想领袖，吸引注意力 | 200 词 |
| Reddit 帖子 | `reddit` | 同行知识分享，社区声音 | 400 词 |
| Reddit 评论 | `reddit-comment` | 直接回复，随意，具体 | 150 词 |
| Substack 文章 | `substack` | 通讯风格，个人化，连载 | 1500 词 |
| 白皮书 | `whitepaper` | 数据驱动，权威，结构化 | 3000 词 |
| 电子邮件 | `email` | 直接，无废话，面向行动 | 150 词 |
| Instagram 标题 | `instagram` | 视觉优先，个性鲜明 | 150 词 |
| Facebook 帖子 | `facebook` | 有吸引力，可分享，社区化 | 200 词 |
| X/Twitter | `twitter` | 有力，有观点，适合线程 | 280 字符 |
| 网站文案 | `website` | 转化导向，清晰，以利益为导向 | 500 词 |
| 回复 | `reply` | 匹配上下文，有价值 | 100 词 |

---

## 40 点 QA 系统

每份草稿都要经过 40 项检查。其中 20 项根据文本测量，其余是不计分的提醒。没有严重问题且轻微问题不超过 3 个即为通过。完整列表见 [wiki](docs/wiki/03-the-40-checks-explained.md)（英文）。

---

## 新闻研究（v2.0）

### 真正的作家做什么（而 AI 不做）

| 模式 | 真实写作 | AI 写作 |
|---|---|---|
| **段落长度** | 1-2 句（新闻），变化极大（特稿） | 3-5 句，可疑地统一 |
| **句子长度** | 同一篇文章中 7-52 词的范围 | 持续 15-25 词 |
| **开头** | 场景、具体事实或新闻导语 | "在当今快速发展的世界..." |
| **过渡** | 突然跳转、分节、"但是。" | "话虽如此，" "那么这意味着什么？" |
| **数据** | 15.2%、3680万美元、23次进攻中的0-5 | "显著增长"、"数据显示" |
| **隐喻** | 用一次就丢弃。不再提及。 | 一个隐喻贯穿全文 |
| **语气** | 每800词2-3个个性化时刻 | 每段都有个性标记 |
| **结尾** | 引言、具体事实，或直接结束 | 总结列表或"结论是什么？" |
| **让步** | 包含使论点复杂化的信息 | 每个要点都强化论点 |
| **引用** | 有姓名、头衔和角色的专家 | "专家说"、"行业领导者一致认为" |

---

## 研究与引用

Ghost Protocol 基于 50 多个来源和 v2 新闻语料库的研究构建。完整的学术引用请参见 `docs/wiki/09-research-and-citations.md`。

---

## 贡献

请参阅 [CONTRIBUTING.md](CONTRIBUTING.md) 了解指南。欢迎贡献的关键领域：

- **新平台适配器**（TikTok、Discord、Slack 等）
- **语音配置模板**，面向不同行业
- **额外的 QA 检查**，随着新检测方法的出现
- **检测器 API 集成**，面向新的检测工具
- **语言支持**，扩展到英语以外
- **基准数据集**，用于测试

---

## 许可证

MIT 许可证。详见 [LICENSE](LICENSE)。

---

## 免责声明

Writing Agent 旨在帮助作家创作真实、高质量的内容。它不是为了促进学术不诚实、欺诈或欺骗而设计的。该工具的目的是确保 AI 辅助写作保持读者期望和应得的质量、声音和真实性。请负责任地使用。

---

<p align="center">
  <strong>由 <a href="https://itallstartedwithaidea.com">It All Started With A Idea</a> 构建</strong><br>
  <em><a href="https://ahmeego.com/">ahmeego.com</a> 生态系统的一部分</em>
</p>
