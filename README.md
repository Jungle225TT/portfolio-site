# Tingting — A garden in progress

本地可运行的个人网站新版。原 portfolio-site 保持不变；本目录可独立作为静态网站根目录部署，不需要 npm 或构建步骤。

## 本地预览

在项目工作区运行：

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory portfolio-next
```

打开 http://127.0.0.1:4173/ 。需通过 HTTP 访问，双击 HTML 的 file:// 方式无法正常加载模块与作品数据。

## 页面与交互

- index.html：首页字母花园；#gallery 沉浸式弧形画廊；#list 四个项目列表。
- about.html：个人介绍、照片、语言、教育与简历 PDF。
- experience.html：创新金融研究院、CORPRO 两段实习。
- skills.html：产品、开发、设计、AI 工具、协作与在学技能。
- contact.html：邮件、电话、复制邮箱、简历与本地资料问答。
- pages/：四个项目详情，沿用原项目路径；案例正文、真实截图大图、附件、下一项目。
- 画廊：滚动/拖拽漫游，箭头逐步移动，点击聚焦，再次点击或按钮进入详情；Esc、空白处或返回按钮退出聚焦。方向键与 Enter 也可操作。
- 四个项目油画在场景中各出现一次。所有其它展位仅使用问号母版的不同配色，不链接虚构项目。
- 首页：程序化 Canvas 字母与花茎生长、花瓣展开、光标轻微倾斜、点击蝴蝶、重新生长。不会抢占键盘或自动弹出手机输入法。
- 支持系统减少动态效果；隐藏页面暂停绘制；WebGL 不可用时给出列表入口；无 JavaScript 时仍能通过链接阅读案例与个人资料。

## 内容来源与编辑

以 backups/2026-12-04/网站需求文档.md、简历更新版数据及已确认的五张油画为基线。assets/content.json 为作品列表/画廊的数据；详情与资料为静态 HTML。修改项目时同步两处；问答内容位于 assets/site.js，需同步更新。

- PawFly：2026.03—2026.06，原型开发成果；未宣称正式上线。
- 工单：UX 设计案例；未宣称生产上线或实测业务提升。
- 团队技术架构与个人贡献在游戏案例内分开表达。
- 研究生年份沿用原网站 2026—2028；简历未单列此时间。导师信息只保留姓名，不推断现任职务。
- 资料问答为明确标注的本地匹配版本，不调用模型 API、不收集输入、不冒充联网 AI。真实模型接入需服务端代理与服务配置。
- 未启用原站访客留资、Google Sheet 统计等远端写入。

## 资源与依赖

所有运行资源均在本目录：five approved paintings、项目原截图、项目 PDF、简历、本地字体、three.js 0.160.0。字体为 Google Fonts 的 Playfair Display、DM Mono、Newsreader、Oswald；three.js 使用 MIT 许可。浏览器运行不请求外部 CDN，餐厅外链、邮件和电话仅在用户点击时打开。

本地图片、PDF 与简历包含公开展示所需个人资料。output/ 是本地 QA 截图与报告，发布时可以排除；scripts/check-site.py 用于引用和内容一致性检查。

## 验证

```sh
python3 portfolio-next/scripts/check-site.py
node --check portfolio-next/assets/site.js
node --check portfolio-next/assets/garden.js
node --check portfolio-next/assets/gallery.js
node --check portfolio-next/assets/room.js
```

浏览器验证见 output/验收记录.md。尚未部署到 jiangtingting.xin；本次交付供本地预览与设计评审。

## 中英文版本（lang-16）

- 页眉浅色停驻蝴蝶旁的「中 / EN」为全站语言开关，支持键盘操作。英文文案随站点本地加载，不调用第三方翻译服务。
- 覆盖首页、画廊与列表、关于/经历/技能/联系、四个完整项目、图片图注与无障碍标签、菜单/通知/资料问答。截图和 PDF 保持原始资源及语言，英文案例顶部有说明。
- `assets/i18n.js` 负责语言记忆、DOM 文案切换、动态内容翻译、阅读位置及 URL 参数；`assets/locales/en.json` 保存英文译文，键为中文原文。修改中文内容时，需要同步更新对应译文。
- 默认中文；`?lang=en`、`?lang=zh` 可指定语言，选择会保存在本机 localStorage。链接带版本参数并保留语言；切换不重置画廊镜头。
- `scripts/i18n-source-catalog.json` 保存本次提取的779条中文来源；英文词典另补充动态提示和标点。源站正文不做永久覆盖，中英切换可还原原始文本。
- 技术和项目介绍采用准确、克制的英文，保留目标/计划/进行中/已完成的原文区分；下载目标和团队规模等事实沿用原文，不新增业务结果。
