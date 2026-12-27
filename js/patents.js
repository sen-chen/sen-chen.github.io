(() => {
  // 专利总表，每条申请仅计一次。联合申请按申请人组合单列。
  const records = [
    {"title":"一种针对App中色彩普适性问题的修复方法","number":"ZL202211199765.3","date":"2022-09-29","grantNumber":"CN115291917B","grantDate":"2023-01-06","applicant":"天津大学","inventors":"陈森；张玉新","status":"已授权","note":"证书号：第5682308号"},
    {"title":"一种基于深度页面探索的细粒度普适性问题检测方法","number":"ZL202310832392.7","date":"2023-07-07","grantNumber":"CN117076290B","grantDate":"2024-03-19","applicant":"天津大学","inventors":"陈森；张玉新","status":"已授权","note":"证书号：第6797884号"},
    {"title":"一种基于多源融合的安卓漏洞检测方法","number":"ZL202410416868.3","date":"2024-04-08","grantNumber":"CN118228275B","grantDate":"2024-09-24","applicant":"天津大学","inventors":"陈森；朱景云；张玉新","status":"已授权","note":"证书号：第7398919号"},
    {"title":"一种基于多源异构漏洞数据的PoC数据补全方法","number":"ZL202410761898.8","date":"2024-06-13","grantNumber":"CN118747368B","grantDate":"2025-01-17","applicant":"天津大学","inventors":"陈森；王凌霄；党文婧","status":"已授权","note":"证书号：第7673376号"},
    {"title":"一种基于大语言模型的Web应用程序漏洞PoC生成方法","number":"ZL202510184996.4","date":"2025-02-19","grantNumber":"CN120030553B","grantDate":"2025-10-10","applicant":"天津大学","inventors":"陈森；赵梦瑶","status":"已授权","note":"证书号：第8352733号"},
    {"title":"基于GGNN和分层注意力网络的Java漏洞检测定位方法","number":"202111509563.X","date":"2021-12-10","grantNumber":"CN114238100B","grantDate":"2024-08-02","applicant":"天津大学；国家电网有限公司客户服务中心","inventors":"刘旭生；陈森；徐斌；李晓红；闫国庆；王俊杰","status":"已授权","note":"国家电网项目"},
    {"title":"细粒度隐私策略和移动应用行为一致性检查方法","number":"202111509561.0","date":"2021-12-10","grantNumber":"CN114282261B","grantDate":"2024-07-02","applicant":"天津大学；国家电网有限公司客户服务中心","inventors":"李晓红；孙林檀；陈森；张虎；乔奇晶；王俊杰","status":"已授权","note":"国家电网项目"},
    {"title":"一种基于复合分析的安卓原生函数自动化测试方法","number":"ZL 202410541378.6","date":"2024-04-30","grantNumber":"CN118427835B","grantDate":"2025-04-18","applicant":"南开大学","inventors":"张向宇；苏煜程；范玲玲；陈森","status":"已授权","note":"证书号：第7885337号"},
    {"title":"一种基于大模型语义对齐的Flutter应用逆向重构方法","number":"202610075912.8","date":"2026-01-20","grantNumber":null,"grantDate":null,"applicant":"南开大学","inventors":"陈森；张向宇；程康；范玲玲；苏煜程","status":"已受理","note":"面上项目"},
    {"title":"一种面向逆向分析的安全知识推荐方法","number":"202610726622.5","date":"2026-05-25","grantNumber":null,"grantDate":null,"applicant":"南开大学","inventors":"陈森；张玉新；程康；刘子博；封岚睿","status":"已受理","note":"天津市科技发展重大专项项目"},
    {"title":"一种基于设备指纹与多智能体的安卓插桩检测方法","number":"202610766822.3","date":"2026-05-29","grantNumber":null,"grantDate":null,"applicant":"南开大学","inventors":"范玲玲；严欣芃；张向宇；苏煜程；陈森","status":"已受理","note":"面上项目"},
    {"title":"一种自动化漏洞POC验证的方法","number":"202611341860.0","date":"2026-09-01","grantNumber":null,"grantDate":null,"applicant":"南开大学","inventors":"陈森；范盛君；张向宇；孔涵越；刘小垒","status":"已受理","note":"电子科大项目"}
  ];
  records.sort((a, b) => b.date.localeCompare(a.date));
  for (const record of records) {
    record.year = record.date.slice(0, 4);
    record.rank = record.inventors.split('；').indexOf('陈森') + 1;
  }
  const trigger = document.querySelector('.patent-trigger');
  const panel = document.createElement('section');
  panel.id = 'patent-dashboard';
  panel.hidden = true;
  panel.className = 'patent-panel';
  panel.setAttribute('aria-labelledby', 'patent-title');
  panel.innerHTML = `
    <button type="button">隐藏专利统计</button>
    <h2 id="patent-title" tabindex="-1">专利统计与明细</h2>
    <p></p>
    <label>分类统计 <select>
      <option value="year">申请年份</option>
      <option value="applicant">申请人</option>
      <option value="rank">陈森的发明人排名</option>
    </select></label>
    <table aria-label="专利分类统计">
      <thead><tr><th>分组</th><th>总数</th><th>已授权</th><th>已受理</th></tr></thead>
      <tbody></tbody>
    </table>
    <h3>专利明细（按申请日倒序）</h3>
    <div class="patent-list"></div>
    <button type="button">隐藏专利统计</button>`;
  document.querySelector('#main-content, .cv-main').append(panel);
  const list = panel.querySelector('.patent-list');
  function renderDetails() {
    list.replaceChildren();
    for (const record of records) {
      const card = document.createElement('article');
      const title = document.createElement('h4');
      title.textContent = record.title;
      card.append(title);
      for (const [label, value] of [
        ['状态', record.status], ['申请号/专利号', record.number],
        ['申请日', record.date], ['授权公告号', record.grantNumber],
        ['授权公告日', record.grantDate], ['申请人', record.applicant],
        ['发明人', record.inventors], ['备注', record.note]
      ]) {
        if (!value) continue;
        const line = document.createElement('div');
        line.textContent = label + '：' + value;
        card.append(line);
      }
      list.append(card);
    }
  }
  const select = panel.querySelector('select');
  const body = panel.querySelector('tbody');
  const count = (rows, status) => rows.filter(row => row.status === status).length;
  function render() {
    const field = select.value;
    const groups = new Map();
    for (const record of records) {
      const key = record[field];
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(record);
    }
    body.replaceChildren();
    const keys = [...groups.keys()];
    if (field === 'rank') keys.sort((a, b) => a - b);
    for (const key of keys) {
      const rows = groups.get(key);
      const row = body.insertRow();
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = field === 'rank' ? '第' + key + '位' : key;
      row.append(heading);
      for (const value of [rows.length, count(rows, '已授权'), count(rows, '已受理')]) {
        row.insertCell().textContent = value;
      }
    }
  }
  select.addEventListener('change', render);
  function hide() {
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  }
  panel.querySelectorAll('button').forEach(button => button.addEventListener('click', hide));
  trigger.addEventListener('click', () => {
    if (!panel.hidden) return hide();
    if (!confirmDashboardAccess('专利')) return;
    const first = records.filter(row => row.rank === 1);
    panel.querySelector('p').textContent =
      `共 ${records.length} 项，已授权 ${count(records, '已授权')} 项，已受理 ${count(records, '已受理')} 项。` +
      `陈森为第一发明人的有 ${first.length} 项，其中 ${count(first, '已授权')} 项已授权。`;
    render();
    renderDetails();
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    panel.querySelector('h2').focus({ preventScroll: true });
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
