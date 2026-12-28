# ADHD 研究专题

[网站首页](https://hugecheng.github.io/adhd-research/)

网站整理了两份中文研究报告，保留各自的图表、参考资料与核查注。内容仅供学习参考，具体治疗和用药请咨询医生。

## 研究报告

- [ADHD 治疗新进展（2021—2026）](https://hugecheng.github.io/adhd-research/treatment/) 包含六章正文、两张对照表、四张图表和 147 条参考资料。
- [托莫西汀副作用与青少年剂量](https://hugecheng.github.io/adhd-research/atomoxetine/) 包含三章正文、三张对照表、三组交互图表、调研记录和 67 条参考资料。

## 图表索引

| 治疗进展 | 托莫西汀专题 |
| --- | --- |
| [药物作用机制](https://hugecheng.github.io/adhd-research/treatment/#mechanisms) | [不良反应与给药频次](https://hugecheng.github.io/adhd-research/atomoxetine/#adverse) |
| [干预疗效与置信区间](https://hugecheng.github.io/adhd-research/treatment/#efficacy) | [心血管与 CYP2D6 代谢](https://hugecheng.github.io/adhd-research/atomoxetine/#metabolism) |
| [血压与心率变化](https://hugecheng.github.io/adhd-research/treatment/#cardiovascular) | [体重与剂量曲线](https://hugecheng.github.io/adhd-research/atomoxetine/#dose-graph) |
| [死亡率与真实世界结局](https://hugecheng.github.io/adhd-research/treatment/#outcomes) | |

## 运行与维护

站点使用原生 HTML、CSS 和 JavaScript。GitHub Pages 从 main 分支根目录发布，无需构建。

在仓库根目录执行 `python3 -m http.server 8000` 后访问 http://localhost:8000/ 。首页搜索在浏览器内读取两份报告的正文与参考资料。按 `/` 聚焦搜索框，按 Esc 关闭搜索结果。

首页位于 `index.html`，公共样式和插图放在 `assets/`。两份报告的图表和脚本分别放在 `treatment/` 与 `atomoxetine/`。修改章节时请保留原有锚点，便于读者通过书签访问。
