(function () {
  'use strict';

  // Keep this password in sync with js/private-stats.js.
  // Passwords in static-site JavaScript are visible in the published source.
  var ACCESS_PASSWORD = 'Tiger1314@';

  // Add or update project records here. status: "active" or "completed".
  // funding is in 万元; property is the source workbook's 纵向/横向 classification.
  var PROJECTS = [
    { source: '国家自然科学基金', category: '青年项目', property: '纵向', role: '负责人', name: '基于机器学习的安卓恶意软件检测模型的可解释性研究', id: '62102284', funding: 30, period: '2022-01-01 至 2024-12-31', status: 'completed' },
    { source: '科技部', category: '国家重点研发计划（生物与信息融合）', property: '纵向', role: '子课题负责人', name: '队列间联合研究柔性化大数据云平台研发与应用（大型队列间联合研究柔性化大数据云平台支撑系统研发）', id: '2021YFF1201105', funding: 50, period: '2021-11-30 至 2024-12-31', status: 'completed' },
    { source: '装备发展部', category: '全军共用信息系统装备预先研究（基础类项目）', property: '纵向', role: '课题负责人', name: '基于缺陷信息的POC测试验证技术研究（基础软件安全缺验证技术）', id: '31511080306', funding: 100, period: '2023-08 至 2026-05', status: 'completed' },
    { source: '华为', category: '校企（华为）合作', property: '横向', role: '负责人', name: 'HarmonyOS应用静态分析工具构建技术合作项目', id: 'TC20230523049', funding: 131.84, period: '2023-07 至 2024-05', status: 'completed' },
    { source: 'CCF-华为', category: '校企（华为）合作', property: '横向', role: '负责人', name: '面向鸿蒙应用的并行化静态安全分析框架', id: 'CCF-HuaweiSY202418', funding: 50, period: '2025-01-10 至 2025-09-30', status: 'completed' },
    { source: '国家自然科学基金', category: '面上项目', property: '纵向', role: '负责人', name: '基于代码语义建模的移动应用恶意行为剖析研究', id: '62472309', funding: 63.8, period: '2025-01-01 至 2028-12-31', status: 'active' },
    { source: '电子科技大学（GFKGJ）', category: '纵向外协', property: '横向', role: '负责人', name: '项目名称占位符', id: '项目编号占位符', funding: 55, period: '2026-02-01 至 2026-06-30', status: 'completed' },
    { source: '天津市科技局', category: '天津市科技发展重大专项项目', property: '纵向', role: '课题负责人', name: '移动应用智能检测分析技术研究', id: '25ZXSFSN00140', funding: 20, period: '2026-03-31 至 2028-09-30', status: 'active' },
    { source: '科技部', category: '国家重点研发计划（前沿科技创新专项）', property: '纵向', role: '子课题负责人', name: '项目名称占位符', id: '项目编号占位符', funding: 45, period: '2026-04-30 至 2027-01-31', status: 'active' },
    { source: '华为', category: '校企（华为）合作', property: '横向', role: '负责人', name: 'AI智能体恶意Skills安全检测关键技术研究', id: 'TC20261026038', funding: 126.072, period: '2026-11-26 至 2027-05-26', status: 'active' },
    { source: '教育部', category: '双一流建设（科技创新领军人才培育“攀登计划”）', level: '校级', property: '纵向', role: '负责人', name: '开源软件漏洞验证技术', id: '2024XPD-0001', funding: 40, period: '2024-01-01 至 2026-12-31', status: 'active' },
    { source: '天津大学', category: '英才计划科研启动经费', level: '校内', property: '纵向', role: '负责人', name: '软件供应链安全', id: '206173', funding: 50, period: '2020-11-26 至 2025-04-23', status: 'completed' },
    { source: '南开大学', category: '百青计划科研启动经费', level: '校内', property: '纵向', role: '负责人', name: '软件供应链安全关键技术研究', id: '9920250022', funding: 50, period: '2025-04-23 至 2028-04-23', status: 'active' },
    { source: 'JKW', category: 'GF科技基础加强计划重U基金项目', property: '纵向', role: '课题负责人', name: '项目名称占位符', id: '项目编号占位符', funding: 439.5, period: '2026-12 至 2030-11', status: 'active' },
    { source: '中央网信办', category: '网信优秀人才（网络安全领域）', property: '纵向', role: '负责人', name: 'OpenHarmony操作系统DNS缓存投毒漏洞分析与验证', id: '项目编号占位符', funding: 10, period: '2026-12 至 2027-11', status: 'active' }
  ];

  var unlock = document.getElementById('project-dashboard-unlock');
  var lock = document.getElementById('project-dashboard-lock');
  var panel = document.getElementById('project-dashboard-panel');
  var section = document.getElementById('project-dashboard');
  var list = document.getElementById('project-list');
  if (!unlock || !panel || !list) return;

  function addField(card, label, value) {
    if (!value) return;
    var row = document.createElement('p');
    var heading = document.createElement('strong');
    heading.textContent = label + '：';
    row.appendChild(heading);
    row.appendChild(document.createTextNode(value));
    card.appendChild(row);
  }

  var grouping = document.getElementById('project-grouping');
  function renderGroups() {
    var groups = new Map();
    var projects = grouping.value === 'category' ? newestFirst() : PROJECTS;
    projects.forEach(function (project) {
      var key = project[grouping.value] || '未分类';
      if (!groups.has(key)) groups.set(key, { total: 0, active: 0, completed: 0, funding: 0 });
      var group = groups.get(key);
      group.total++;
      if (project.status === 'active') group.active++;
      if (project.status === 'completed') group.completed++;
      group.funding += project.funding;
    });
    var body = document.getElementById('project-groups');
    body.replaceChildren();
    groups.forEach(function (group, key) {
      var row = body.insertRow();
      var heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = key;
      row.appendChild(heading);
      [group.total, group.active, group.completed, Number(group.funding.toFixed(3))].forEach(function (value) {
        row.insertCell().textContent = value;
      });
    });
  }
  grouping.addEventListener('change', renderGroups);

  // Optional approvalDate uses YYYY-MM or YYYY-MM-DD, like the period start.
  function projectDate(project) {
    return project.approvalDate || project.period.split(' ')[0];
  }

  function newestFirst() {
    return PROJECTS.slice().sort(function (a, b) {
      return projectDate(b).localeCompare(projectDate(a));
    });
  }

  function renderProjects() {
    renderGroups();
    var active = PROJECTS.filter(function (project) { return project.status === 'active'; }).length;
    var completed = PROJECTS.filter(function (project) { return project.status === 'completed'; }).length;
    var verticalFunding = PROJECTS.filter(function (project) { return project.property === '纵向'; }).reduce(function (sum, project) { return sum + Number(project.funding || 0); }, 0);
    var horizontalFunding = PROJECTS.filter(function (project) { return project.property === '横向'; }).reduce(function (sum, project) { return sum + Number(project.funding || 0); }, 0);
    document.getElementById('project-total').textContent = PROJECTS.length;
    document.getElementById('project-active').textContent = active;
    document.getElementById('project-completed').textContent = completed;
    document.getElementById('project-funding-total').textContent = (verticalFunding + horizontalFunding).toFixed(3).replace(/\.?0+$/, '');
    document.getElementById('project-funding-vertical').textContent = verticalFunding.toFixed(3).replace(/\.?0+$/, '');
    document.getElementById('project-funding-horizontal').textContent = horizontalFunding.toFixed(3).replace(/\.?0+$/, '');
    list.replaceChildren();
    if (!PROJECTS.length) {
      var empty = document.createElement('p');
      empty.textContent = '项目明细尚未录入。';
      list.appendChild(empty);
      return;
    }
    newestFirst().forEach(function (project) {
      var card = document.createElement('article');
      card.className = 'project-card';
      var title = document.createElement('h3');
      title.textContent = project.name || '未命名项目';
      card.appendChild(title);
      addField(card, '项目来源', project.source);
      addField(card, '项目类别', project.category);
      addField(card, '项目级别', project.level);
      addField(card, '项目属性', project.property);
      addField(card, '项目来源/计划', project.program);
      addField(card, '项目编号', project.id);
      addField(card, '承担角色', project.role);
      addField(card, '获批日期', project.approvalDate);
      addField(card, '项目周期', project.period);
      addField(card, '经费', project.funding);
      addField(card, '合作单位', project.partners);
      addField(card, '项目简介', project.description);
      addField(card, '阶段成果', project.outcomes);
      addField(card, '状态', project.status === 'active' ? '进行中' : project.status === 'completed' ? '已完成' : '未分类');
      list.appendChild(card);
    });
  }

  unlock.addEventListener('click', function () {
    var entered = window.prompt('请输入项目统计密码：');
    if (entered === null) return;
    if (entered !== ACCESS_PASSWORD) {
      window.alert('密码错误。');
      return;
    }
    renderProjects();
    section.hidden = false;
    panel.hidden = false;
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  if (lock) lock.addEventListener('click', function () {
    panel.hidden = true;
    section.hidden = true;
  });
})();
