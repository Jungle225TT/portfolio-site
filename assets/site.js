(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const header=$('.site-header'),menu=$('.menu-button');
function closeMenu(){header?.classList.remove('menu-open');menu?.setAttribute('aria-expanded','false');menu?.setAttribute('aria-label','打开菜单')}
menu?.addEventListener('click',()=>{let open=header.classList.toggle('menu-open');menu.setAttribute('aria-expanded',open);menu.setAttribute('aria-label',open?'关闭菜单':'打开菜单')});
$$('.site-header nav a').forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
const pathname=location.pathname.split('/').pop();$$('[data-nav]').forEach(a=>{if(a.dataset.nav+'.html'===pathname)a.setAttribute('aria-current','page')});
window.showToast=(text)=>{const t=$('#toast');if(!t)return;t.textContent=text;t.classList.add('visible');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('visible'),3200)};
$$('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);window.showToast('邮箱已复制')}catch{window.showToast('请长按或选中邮箱文字复制')}}));

if($('.chapter-nav')){let links=$$('.chapter-nav a');const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}},{rootMargin:'-10% 0px -65% 0px'});$$('.case-section,.screens-section').forEach(el=>io.observe(el))}
const form=$('#question-form');if(form){const log=$('#messages'),input=$('#question-input');const replies=[
[/飞书|内部.*agent|公司.*agent|工作进度/i,'我与团队共同搭建公司内部 Agent，并与飞书连接，帮助员工查询工作进度、访问和使用智库资料。这是我在成都创新金融研究院实习期间参与的团队工作。'],
[/pawfly|宠物|航空/i,'PawFly 是我独立完成产品规划与原型开发的宠物航空运输搜索项目，时间为 2026.03—2026.06。我撰写 PRD、定义用户场景，规划航线、航司政策、入境要求与宠物档案，并使用 React Native + Expo 开发主要页面。它展示的是原型成果，不能据此认为已经上线。'],
[/大富翁|vacashon|游戏/i,'Vacashon 是 2025.01—05 的 8 人团队项目。我参与产品规划和需求拆解，制作 Figma 原型、设计角色状态机，制定甘特图与里程碑，并在 Godot 中实现界面与交互，配合团队联调。'],
[/工单|ticket/i,'智能工单平台是 B 端 UX 设计案例，围绕提交、分派、处理、沟通、跟踪与分析组织信息架构。我负责产品流程与交互原型，展示的是真实设计稿，不宣称生产上线或量化业务提升。'],
[/餐厅|菜单|jardin/i,'Jardin d’Asie 是法国斯特拉斯堡的餐厅数字菜单项目。我负责需求对接、菜单信息架构、内容整理、Eatbu 平台配置和法英双语线上展示。可以从项目详情访问餐厅菜单。'],
[/实习|工作经历|研究院|corpro|振芯|智库|最近|目前在做/i,'2026.05 至今，我在成都创新金融研究院担任 AI 产品经理实习生，参与 GCC 智库数据整理、年刊项目统筹和 AI 工具应用，结合人工审核核验；也与团队共同搭建连接飞书的公司内部 Agent，帮助员工查询工作进度和使用智库资料。2023.06—08 曾在 CORPRO（振芯）生产中心实习，学习生产流程、支持部门协作并使用 OA 与 ERP。'],
[/技术|技能|在学|agent|模型|编程|vibe|codex|claude/i,'我具备 C、Java、Python、PHP 开发基础，熟悉 HTML/CSS/JavaScript，使用过 React Native 与 Expo。MySQL、PL/SQL 属于基础知识；设计工具包括 Figma、Axure、Canva。日常使用 Codex、Claude 等辅助原型和代码实现。机器学习、深度学习、大模型与 AI Agent 开发仍处于学习与实践阶段。'],
[/教育|学校|大学|学历|导师|研究生|本科/i,'本科在法国斯特拉斯堡大学学习计算机，时间为 2020.09—2025.10。目前的研究生方向是数据科学与人工智能，院校为成都理工大学牛津布鲁克斯学院（中外合作办学）。网站记录时间为 2026—2028，导师为王洪辉。'],
[/联系|邮箱|电话/i,'可以通过邮箱 jiangtingtingfr@163.com 联系我，也可以拨打 +86 136 8817 7271。我目前在四川成都，欢迎交流产品、AI 应用和实习合作机会。'],
[/语言|英语|法语/i,'中文是我的母语，英语流利，可作为工作语言；法语熟练，用于学习和日常生活。在法国五年的经历也让我更关注跨文化沟通与不同用户的需求。'],
[/性格|偏好|环境|mbti/i,'网站资料记录我的 MBTI 为 INFJ。我热爱自然，喜欢绿色与蓝色，工作中注重细节、逻辑和从 0 到 1 的产品过程。理想团队有创新空间、平等沟通与技术氛围，也重视产品思维。'],
[/介绍|自己|你好|是谁|优势|产品方向/i,'你好，我是姜亭汀，有计算机背景，正在学习数据科学与人工智能。我喜欢从真实用户问题出发，梳理需求、设计原型，再用技术验证想法。我的作品包括 PawFly、Vacashon、智能工单平台和餐厅数字菜单，也有研究院实习与跨文化学习经历。']];
const add=(t,c)=>{let p=document.createElement('p');p.className='message '+c;p.textContent=t;log.append(p);log.scrollTop=log.scrollHeight};function ask(t){t=t.trim();if(!t)return;add(t,'user');const englishTopics=[/feishu|lark|internal.*agent|work progress/i,/pawfly|pet|air travel|flight/i,/vacashon|monopoly|board game/i,/ticket|service workflow/i,/jardin|restaurant|menu/i,/intern|work experience|research institute|corpro|zhenxin|current work/i,/skill|learn|agent|model|programming|vibe|codex|claude|python|java|technical/i,/education|university|degree|supervisor|postgraduate|undergraduate/i,/contact|email|phone|telephone/i,/language|english|french|chinese/i,/personality|preference|environment|mbti|infj/i,/introduc|yourself|hello|who|background|about you/i];let found=(/[\u3400-\u9fff]/.test(t)?replies.find(([rx])=>rx.test(t)):replies[englishTopics.findIndex(rx=>rx.test(t))])||replies.find(([rx])=>rx.test(t));add(found?found[1]:'现有资料还没有这个问题的确切答案。欢迎直接联系亭汀本人：jiangtingtingfr@163.com。','bot');input.value=''}form.addEventListener('submit',e=>{e.preventDefault();ask(input.value)});$$('[data-question]').forEach(b=>b.addEventListener('click',()=>ask(b.dataset.question)))}
})();
