function confirmDashboardAccess(label) {
  // Keep this password in sync with js/private-stats.js.
  // Passwords in static-site JavaScript are visible in the published source.
  var ACCESS_PASSWORD = 'Tiger1314@';

  var entered = window.prompt('请输入' + label + '统计密码：');
  if (entered === null) return false;
  if (entered === ACCESS_PASSWORD) return true;
  window.alert('密码错误。');
  return false;
}
