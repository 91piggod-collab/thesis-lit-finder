# 学术文献速查 · 毕业论文与前沿文献检索助手

面向毕业论文与日常前沿阅读的**纯前端文献速查与管理工具**。默认覆盖**全学科**，支持一键筛选 **Nature、The Lancet（柳叶刀）、Science、Cell、NEJM、JAMA、BMJ** 等国际顶刊，同时内置动物科学（动物营养与饲料、畜禽育种、繁殖、生产及兽医基础）专业词库。零构建、零后端依赖，既可以直接双击本地打开，也可以免费托管到公网，电脑和手机随时访问。

## 功能概览

- **全中文看懂模式（默认开启）**：面向中文学习者设计——全部按钮、数据库、期刊名（如 `《自然》`、`《柳叶刀》`、`《科学》`、`《细胞》`）与错误提示均使用通俗中文；英文论文自动翻译中文大标题与一句话 `核心要点`（滚动到哪译到哪，并本地缓存），默认隐藏冗长英文摘要墙，点击「看完整中文摘要」即可阅读，也可随时切换「中英对照学习」。
- **三源实时聚合检索**：并行调用 `OpenAlex`、`PubMed`、`Crossref` 公开学术接口，自动按 DOI/标题去重并汇总被引次数、免费全文（OA）与摘要。
- **顶刊筛选与高亮徽章**：一键筛选 **顶刊合集 (CNS/柳叶刀等)**、`Nature 及子刊`、`The Lancet 柳叶刀及子刊`、`Science 及子刊`、`Cell 及子刊`、`四大医学顶刊 (Lancet/NEJM/JAMA/BMJ)`；命中顶刊的卡片自动显示金色 `★ Nature 顶刊` / `★ 柳叶刀顶刊` 等徽章。
- **全学科 + 专业联动词库**：内置 180+ 条动物科学、临床医学、生命科学、运动代谢与人工智能高频中英术语表（支持自定义新增），输入中文自动生成英文 SCI 检索词与布尔检索式；支持「中英双语联搜 / 仅搜原词 / 仅搜英文 SCI」切换及摘要按需中文翻译。
- **外部数据库一键直达**：输入关键词后动态生成 **知网 CNKI、万方、维普、百度学术、Google Scholar、ScienceDirect、PubMed 官网、Nature 官网、The Lancet 柳叶刀、Web of Science** 直达链接。
- **多维筛选与排序**：数据源开关、学科范围（全学科 / 动物科学农林兽医 / 临床医学公共卫生 / 生命科学 / 环境生态 / 计算机 AI）、期刊筛选、年份、语言、仅看免费全文（OA）、综合相关/最新发表/被引最高排序。
- **一键引用生成**：支持 `GB/T 7714-2015`、`APA 7th`、`BibTeX`、`RIS` 格式预览、复制与下载。
- **本地文献库管理**：分组（支持新建/重命名/删除）、阅读状态（未读/在读/已读/已引用）、标签、自动保存的阅读笔记，以及导出 **Excel（.csv）**、**黑白可打印 Word（.doc）**、**RIS** 和 **JSON 备份/导入**。

## 使用方式

### 1. 本地直接打开（最简单）
直接双击本目录下的 `index.html` 即可用 Chrome / Edge 使用（脚本采用传统加载方式，兼容 `file://` 协议）。

### 2. 可选：本地 HTTP 预览
```powershell
node -e "const http=require('http'),fs=require('fs'),p=require('path');const m={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'application/javascript'};http.createServer((req,res)=>{const f=p.join(process.cwd(),req.url==='/'?'index.html':req.url);if(fs.existsSync(f)&&fs.statSync(f).isFile()){res.writeHead(200,{'Content-Type':m[p.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(res);}else{res.writeHead(404);res.end();}}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173'));"
```

### 3. 免费部署上线（GitHub Pages / Vercel / Cloudflare Pages）
- **GitHub Pages**：新建 Public 仓库 → 上传 `index.html`、`css/`、`js/`、`README.md` → `Settings → Pages` 选择 `main` 分支根目录保存即可。
- **Vercel / Cloudflare Pages**：导入仓库，Framework 选 `Other`，Build Command 留空，Output Directory 填 `.`。

## 文件结构

```text
thesis-lit-finder/
├── index.html          # 页面骨架与脚本加载
├── css/style.css       # 响应式学术简洁样式
├── js/
│   ├── glossary.js     # 动物科学中英术语库 + 在线翻译联动
│   ├── external-links.js # 知网/万方/维普/谷歌学术等直达链接
│   ├── citation.js     # GB/T 7714 / APA / BibTeX / RIS 引用生成
│   ├── apis.js         # OpenAlex / PubMed / Crossref 检索与去重
│   ├── storage.js      # 本地存储、备份与 CSV/Word/RIS 导出
│   └── app.js          # 页面状态与交互逻辑
└── README.md
```

## 注意事项
- 知网（CNKI）、万方、维普等商业数据库不提供公开免费检索接口，网页内通过**带词一键直达链接**配合校园网或 VPN 使用。
- 若共享网络 / 校园网 IP 触发 OpenAlex 限流，可在页面右上角「设置 / 指南」中填入自己申请的免费 OpenAlex API Key（仅保存在本地浏览器）。
- 收藏、分组、标签和阅读笔记均保存在当前浏览器 `localStorage` 中，跨设备使用前请导出 JSON 备份。
