const fs = require('fs');

const fixFile = (path) => {
  let content = fs.readFileSync(path, 'utf-8');
  content = content.replace(/\\`/g, '`').replace(/\\\$/g, '$');
  fs.writeFileSync(path, content, 'utf-8');
};

fixFile('d:/qu-ems/frontend/src/pages/admin/AdminDashboard.jsx');
fixFile('d:/qu-ems/frontend/src/pages/volunteer/ManageEvents.jsx');
