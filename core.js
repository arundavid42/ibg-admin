/* ======== SECTIONS CONFIG ======== */
const ALL_SECTIONS = [
  { id:"dashboard",   label:"Dashboard",         icon:"📊" },
  { id:"staff",       label:"Staff Management",  icon:"👥" },
  { id:"idcards",     label:"ID Cards",          icon:"🪪" },
  { id:"attendance",  label:"Attendance",        icon:"📋" },
  { id:"salary",      label:"Salary",            icon:"💰" },
  { id:"branches",    label:"Offices & Branches",icon:"🏢" },
  { id:"admins",      label:"Admin Users",       icon:"🔐" },
  { id:"admininfo",   label:"Admin Info",        icon:"ℹ️"  },
  { id:"reports",     label:"Reports",           icon:"📈" },
  { id:"rolesaccess", label:"Roles & Access",    icon:"🛡️" },
];
const SUPERADMIN_LOCKED = ["admins","admininfo","rolesaccess"];

/* ======== HELPERS ======== */
function showAlert(msg, type="green"){const el=document.getElementById("alertMsg");el.textContent=msg;el.className="alert-msg show "+type;setTimeout(()=>{el.className="alert-msg";},3000);}
function closeModal(id){document.getElementById(id).classList.remove("open");}
function generateID(prefix){return prefix+Math.floor(1000+Math.random()*9000);}
function getCurrentAdmin(){return JSON.parse(sessionStorage.getItem("currentAdmin")||"null");}
function isSuperAdmin(){const a=getCurrentAdmin();return a&&a.role==="superadmin";}

/* ======== STAFF AVATAR COLORS ======== */
const AVATAR_COLORS = ["#6366f1","#2563eb","#0d9488","#16a34a","#d97706","#dc2626","#7c3aed","#be185d","#0284c7","#334155"];
function getAvatarColor(name){let h=0;for(let i=0;i<name.length;i++)h=name.charCodeAt(i)+((h<<5)-h);return AVATAR_COLORS[Math.abs(h)%AVATAR_COLORS.length];}

/* ======== STAFF DATA ======== */
function getStaff(){return JSON.parse(localStorage.getItem("staffData"))||[];}
function saveStaff(s){localStorage.setItem("staffData",JSON.stringify(s));}

/* ======== ADMINS ======== */
function getAdmins(){let admins=JSON.parse(localStorage.getItem("adminUsers"))||[];if(!admins.length){admins=[{id:"ADM0001",name:"Super Administrator",username:"admin",password:"1234",role:"superadmin",dateAdded:new Date().toLocaleDateString()}];localStorage.setItem("adminUsers",JSON.stringify(admins));}return admins;}
function saveAdmins(a){localStorage.setItem("adminUsers",JSON.stringify(a));}

/* ======== ROLE PERMISSIONS ======== */
function getDefaultPerms(role){if(role==="superadmin")return ALL_SECTIONS.map(s=>s.id);return ALL_SECTIONS.map(s=>s.id).filter(id=>!SUPERADMIN_LOCKED.includes(id));}
function getRolePerms(){const saved=JSON.parse(localStorage.getItem("rolePermissions")||"null");if(saved)return saved;return{superadmin:getDefaultPerms("superadmin"),admin:getDefaultPerms("admin")};}
function saveRolePerms(p){localStorage.setItem("rolePermissions",JSON.stringify(p));}
function getCustomRoles(){return JSON.parse(localStorage.getItem("customRoles")||"[]");}
function saveCustomRoles(r){localStorage.setItem("customRoles",JSON.stringify(r));}
function getSecuritySettings(){let settings=JSON.parse(localStorage.getItem("securitySettings")||"null");if(!settings){settings={maxLoginAttemptsPerDay:5,enableSessionTimeout:false,sessionTimeout:30};localStorage.setItem("securitySettings",JSON.stringify(settings));}return settings;}
function saveSecuritySettings(s){localStorage.setItem("securitySettings",JSON.stringify(s));}
function getAccessibleSections(adminObj){if(!adminObj)return[];const perms=getRolePerms();const customRoles=getCustomRoles();let role=adminObj.role||"admin";const customRole=customRoles.find(cr=>cr.id===role);if(customRole)return customRole.permissions||[];return perms[role]||getDefaultPerms(role);}

/* ======== BRANCHES DATA ======== */
function getBranches(){return JSON.parse(localStorage.getItem("branches"))||[];}
function saveBranches(b){localStorage.setItem("branches",JSON.stringify(b));}
const typeLabels={hq:"🏛 Headquarters",branch:"🏬 Branch Office",office:"🏢 Regional Office",outlet:"🏪 Outlet / Store"};
const typeColors={hq:"type-hq",branch:"type-branch",office:"type-office",outlet:"type-outlet"};

/* ======== ATTENDANCE DATA ======== */
function getAttendanceRecords(){return JSON.parse(localStorage.getItem("attendance"))||[];}

/* ======== SALARY DATA ======== */
function getSalaryRecords(){return JSON.parse(localStorage.getItem("salary"))||[];}

/* ======== ACTIVITY LOG ======== */
function getActivityLog(){return JSON.parse(localStorage.getItem("activityLog")||"[]");}
function saveActivityLog(l){localStorage.setItem("activityLog",JSON.stringify(l));}
const ACTION_META={"act-add":{icon:"➕",label:"Added"},"act-edit":{icon:"✏️",label:"Edited"},"act-delete":{icon:"🗑",label:"Deleted"},"act-login":{icon:"🔐",label:"Login"},"act-system":{icon:"⚙️",label:"System"},"act-view":{icon:"👁",label:"Viewed"}};
function logActivity(type,section,action,detail){const admin=getCurrentAdmin();if(!admin)return;const log=getActivityLog();const now=new Date();log.push({id:Date.now(),type,section,action,detail,adminName:admin.name,adminId:admin.id,adminRole:admin.role,adminUsername:admin.username,time:now.toLocaleTimeString(),date:now.toLocaleDateString(),datetime:now.toLocaleString(),ts:now.getTime()});if(log.length>500)log.splice(0,log.length-500);saveActivityLog(log);}

/* ======== NAVIGATION ======== */
const sections=["dashboard","staff","idcards","attendance","salary","branches","admins","admininfo","reports","rolesaccess"];

function canAccess(sectionId){const admin=getCurrentAdmin();if(!admin)return false;return getAccessibleSections(admin).includes(sectionId);}

function showSection(id){
  if(!canAccess(id)){sections.forEach(s=>{document.getElementById(s).classList.add("hidden");const b=document.getElementById("btn-"+s);if(b)b.classList.remove("active");});const el=document.getElementById(id);el.classList.remove("hidden");el.innerHTML=`<div class="access-denied"><div class="ad-icon">🚫</div><h2>Access Denied</h2><p>You don't have permission to view this section.</p></div>`;return;}
  sections.forEach(s=>{document.getElementById(s).classList.add("hidden");const b=document.getElementById("btn-"+s);if(b)b.classList.remove("active");});
  document.getElementById(id).classList.remove("hidden");
  const btn=document.getElementById("btn-"+id);if(btn)btn.classList.add("active");
  if(id==="dashboard")updateDashboard();
  if(id==="staff"){renderStaffList();updateStaffStats();}
  if(id==="idcards"){updateIDCardStaffSelect();renderIDCards();}
  if(id==="attendance"){updateStaffSelects();renderAttendanceRecords();updateAttendanceStats();}
  if(id==="salary"){updateStaffSelects();renderSalaryRecords();updateSalaryStats();}
  if(id==="reports")loadReports();
  if(id==="admins")loadAdminUsers();
  if(id==="admininfo")loadAdminInfo();
  if(id==="rolesaccess")loadRolesAccess();
  if(id==="branches"){loadBranchList();document.getElementById("branchListView").classList.remove("hidden");document.getElementById("branchDetailView").classList.add("hidden");}
}

function applyRoleBasedNav(admin){if(!admin)return;const accessible=getAccessibleSections(admin);ALL_SECTIONS.forEach(s=>{const btn=document.getElementById("btn-"+s.id);if(btn){btn.classList.toggle("nav-hidden",!accessible.includes(s.id));}});}

function showAdmin(admin){document.getElementById("loginPage").style.display="none";document.getElementById("adminPanel").style.display="flex";if(admin)document.getElementById("sidebarAdminName").textContent="👤 "+admin.name;applyRoleBasedNav(admin);loadAll();}

/* ======== LOAD ALL ======== */
function updateStaffSelects(){
  const staff=getStaff();
  const opts=staff.map(s=>`<option value="${s.id}">${s.name}</option>`).join("");
  const today=new Date().toISOString().split("T")[0];
  document.getElementById("attStaff").innerHTML=opts||"<option value=''>No staff</option>";
  document.getElementById("attDate").value=today;
  document.getElementById("salaryStaff").innerHTML=opts||"<option value=''>No staff</option>";
  document.getElementById("salaryDate").value=today;
}

function loadAll(){
  const staff=getStaff();
  const opts=staff.map(s=>`<option value="${s.id}">${s.name}</option>`).join("");
  const today=new Date().toISOString().split("T")[0];
  document.getElementById("attStaff").innerHTML=opts||"<option value=''>No staff</option>";
  document.getElementById("attDate").value=today;
  document.getElementById("salaryStaff").innerHTML=opts||"<option value=''>No staff</option>";
  document.getElementById("salaryDate").value=today;
  document.getElementById("salaryMonth").value=new Date().toISOString().slice(0,7);
  updateIDCardStaffSelect();
  renderAttendanceRecords();
  updateAttendanceStats();
  renderSalaryRecords();
  updateSalaryStats();
  updateDashboard();
  updateStaffStats();
  renderStaffList();
}

/* ======== SESSION CHECK ======== */
if(sessionStorage.getItem("loggedIn")==="true")showAdmin(JSON.parse(sessionStorage.getItem("currentAdmin")||"null"));
