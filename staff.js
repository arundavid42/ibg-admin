/* ======== STAFF MANAGEMENT ======== */
let currentStaffView="card";
function setStaffView(v){currentStaffView=v;document.getElementById("viewCardBtn").classList.toggle("active",v==="card");document.getElementById("viewTableBtn").classList.toggle("active",v==="table");document.getElementById("staffCardView").classList.toggle("hidden",v!=="card");document.getElementById("staffTableView").classList.toggle("hidden",v!=="table");renderStaffList();}

function openAddStaffModal(){document.getElementById("addStaffModal").classList.add("open");}

function addStaffFull(){
  const name=document.getElementById("sName").value.trim();
  const dept=document.getElementById("sDept").value.trim();
  if(!name||!dept){showAlert("⚠️ Name and department required","red");return;}
  const photoFile=document.getElementById("sPhoto").files[0];
  function doAdd(photoData){
    const staff=getStaff();
    const id=generateID("EMP");
    const now=new Date();
    staff.push({id,name,dept,designation:document.getElementById("sDesignation").value.trim(),empType:document.getElementById("sEmpType").value,status:document.getElementById("sStatus").value,phone:document.getElementById("sPhone").value.trim(),email:document.getElementById("sEmail").value.trim(),joinDate:document.getElementById("sJoinDate").value,dob:document.getElementById("sDob").value,baseSalary:document.getElementById("sBaseSalary").value,address:document.getElementById("sAddress").value.trim(),emergency:document.getElementById("sEmergency").value.trim(),photo:photoData||null,notes:document.getElementById("sNotes").value.trim(),dateAdded:now.toLocaleDateString(),addedMonth:now.getMonth()+"_"+now.getFullYear()});
    saveStaff(staff);
    logActivity("act-add","Staff","Added Staff Member",`"${name}" (${dept}) added with ID ${id}`);
    closeModal("addStaffModal");
    ["sName","sDept","sDesignation","sPhone","sEmail","sJoinDate","sDob","sBaseSalary","sAddress","sEmergency","sNotes"].forEach(f=>document.getElementById(f).value="");
    document.getElementById("sPhoto").value="";
    renderStaffList();updateStaffStats();updateDashboard();updateIDCardStaffSelect();
    showAlert("✅ Staff added!");
  }
  if(photoFile){const r=new FileReader();r.onload=()=>doAdd(r.result);r.readAsDataURL(photoFile);}
  else doAdd(null);
}

function deleteStaffFull(i){
  const staff=getStaff();
  if(!confirm(`Delete "${staff[i].name}"? This cannot be undone.`))return;
  const name=staff[i].name;
  staff.splice(i,1);
  saveStaff(staff);
  logActivity("act-delete","Staff","Deleted Staff Member",`"${name}" was permanently removed`);
  renderStaffList();updateStaffStats();updateDashboard();updateIDCardStaffSelect();
  showAlert("🗑 Staff removed.");
}

function openEditStaffModal(i){
  const staff=getStaff();const s=staff[i];
  document.getElementById("editStaffIdx").value=i;
  document.getElementById("esName").value=s.name||"";document.getElementById("esDept").value=s.dept||"";
  document.getElementById("esDesignation").value=s.designation||"";document.getElementById("esEmpType").value=s.empType||"fulltime";
  document.getElementById("esStatus").value=s.status||"active";document.getElementById("esPhone").value=s.phone||"";
  document.getElementById("esEmail").value=s.email||"";document.getElementById("esJoinDate").value=s.joinDate||"";
  document.getElementById("esDob").value=s.dob||"";document.getElementById("esBaseSalary").value=s.baseSalary||"";
  document.getElementById("esAddress").value=s.address||"";document.getElementById("esEmergency").value=s.emergency||"";
  document.getElementById("esNotes").value=s.notes||"";document.getElementById("esPhoto").value="";
  document.getElementById("editStaffModal").classList.add("open");
}

function saveStaffEdit(){
  const i=parseInt(document.getElementById("editStaffIdx").value);
  const staff=getStaff();
  const name=document.getElementById("esName").value.trim();
  const dept=document.getElementById("esDept").value.trim();
  if(!name||!dept){showAlert("⚠️ Name and department required","red");return;}
  const photoFile=document.getElementById("esPhoto").files[0];
  function doSave(photoData){
    const updated={...staff[i],name,dept,designation:document.getElementById("esDesignation").value.trim(),empType:document.getElementById("esEmpType").value,status:document.getElementById("esStatus").value,phone:document.getElementById("esPhone").value.trim(),email:document.getElementById("esEmail").value.trim(),joinDate:document.getElementById("esJoinDate").value,dob:document.getElementById("esDob").value,baseSalary:document.getElementById("esBaseSalary").value,address:document.getElementById("esAddress").value.trim(),emergency:document.getElementById("esEmergency").value.trim(),notes:document.getElementById("esNotes").value.trim()};
    if(photoData)updated.photo=photoData;
    staff[i]=updated;saveStaff(staff);
    logActivity("act-edit","Staff","Edited Staff Member",`"${name}" profile updated`);
    closeModal("editStaffModal");renderStaffList();updateStaffStats();updateIDCardStaffSelect();showAlert("✅ Staff updated!");
  }
  if(photoFile){const r=new FileReader();r.onload=()=>doSave(r.result);r.readAsDataURL(photoFile);}
  else doSave(null);
}

function viewStaffProfile(i){
  const staff=getStaff();const s=staff[i];
  const color=getAvatarColor(s.name);
  const avatarHTML=s.photo?`<img src="${s.photo}" style="width:70px;height:70px;border-radius:50%;object-fit:cover;border:3px solid #e2e8f0;">`:`<div style="width:70px;height:70px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:700;color:white;">${s.name.charAt(0).toUpperCase()}</div>`;
  document.getElementById("viewStaffContent").innerHTML=`<div style="display:flex;align-items:center;gap:18px;margin-bottom:20px;padding-bottom:16px;border-bottom:2px solid #f1f5f9;">${avatarHTML}<div><div style="font-size:19px;font-weight:700;color:#1e293b;">${s.name}</div><div style="font-size:13px;color:#6366f1;font-weight:600;">${s.designation||s.dept}</div><div style="display:flex;gap:6px;margin-top:6px;"><span class="badge ${s.status||'active'}">${s.status==="inactive"?"⛔ Inactive":"✅ Active"}</span><span class="badge ${s.empType||'fulltime'}">${{fulltime:"Full Time",parttime:"Part Time",contract:"Contract"}[s.empType]||s.empType}</span></div><div style="font-size:11px;color:#94a3b8;margin-top:4px;">ID: ${s.id}</div></div></div><div class="staff-detail-grid">${[["🏬 Department",s.dept||"—"],["💼 Designation",s.designation||"—"],["📞 Phone",s.phone||"—"],["📧 Email",s.email||"—"],["📅 Join Date",s.joinDate||"—"],["🎂 Date of Birth",s.dob||"—"],["💰 Base Salary",s.baseSalary?`₹${Number(s.baseSalary).toLocaleString()}`:"—"],["🏠 Address",s.address||"—"],["🆘 Emergency",s.emergency||"—"],["📝 Notes",s.notes||"—"],["📆 Date Added",s.dateAdded||"—"],["🆔 Employee ID",s.id]].map(([l,v])=>`<div class="staff-detail-item"><div class="staff-detail-label">${l}</div><div class="staff-detail-value">${v}</div></div>`).join("")}</div>`;
  document.getElementById("viewStaffEditBtn").onclick=()=>{closeModal("viewStaffModal");openEditStaffModal(i);};
  document.getElementById("viewStaffModal").classList.add("open");
}

function updateStaffStats(){
  const staff=getStaff();
  document.getElementById("sm-total").textContent=staff.length;
  document.getElementById("sm-active").textContent=staff.filter(s=>s.status==="active"||!s.status).length;
  document.getElementById("sm-inactive").textContent=staff.filter(s=>s.status==="inactive").length;
  const depts=new Set(staff.map(s=>s.dept).filter(Boolean));
  document.getElementById("sm-depts").textContent=depts.size;
  const now=new Date();const thisMonth=now.getMonth()+"_"+now.getFullYear();
  document.getElementById("sm-new").textContent=staff.filter(s=>s.addedMonth===thisMonth).length;
}

function renderStaffList(){
  const staff=getStaff();
  const q=(document.getElementById("staffSearch").value||"").toLowerCase();
  const dept=document.getElementById("staffFilterDept").value;
  const status=document.getElementById("staffFilterStatus").value;
  const empType=document.getElementById("staffFilterType").value;

  const allDepts=[...new Set(staff.map(s=>s.dept).filter(Boolean))].sort();
  const curDept=document.getElementById("staffFilterDept").value;
  document.getElementById("staffFilterDept").innerHTML='<option value="all">All Departments</option>'+allDepts.map(d=>`<option value="${d}" ${curDept===d?'selected':''}>${d}</option>`).join("");

  let filtered=staff.filter((s,i)=>{
    if(q&&![s.name,s.id,s.dept,s.designation,s.phone,s.email].some(v=>(v||"").toLowerCase().includes(q)))return false;
    if(dept!=="all"&&s.dept!==dept)return false;
    if(status!=="all"){const sStatus=s.status||"active";if(sStatus!==status)return false;}
    if(empType!=="all"&&(s.empType||"fulltime")!==empType)return false;
    return true;
  });

  const empTypeLabels={fulltime:"Full Time",parttime:"Part Time",contract:"Contract"};

  if(currentStaffView==="card"){
    document.getElementById("staffCardView").innerHTML=filtered.length?filtered.map((s,fi)=>{
      const realIdx=staff.indexOf(s);
      const color=getAvatarColor(s.name);
      const avatarHTML=s.photo?`<img src="${s.photo}" class="spc-avatar" alt="${s.name}">`:`<div class="spc-avatar-initials" style="background:${color};">${s.name.charAt(0).toUpperCase()}</div>`;
      const sStatus=s.status||"active";
      return`<div class="staff-profile-card"><div class="spc-header" style="background:linear-gradient(160deg,${color}18,#f8fafc);"><div class="spc-avatar-wrap">${avatarHTML}<span class="spc-status-dot ${sStatus}"></span></div><div class="spc-name">${s.name}</div><div class="spc-id">${s.id}</div><div class="spc-dept">${s.dept}</div></div><div class="spc-body">${s.designation?`<div class="spc-info-row"><span class="spc-icon">💼</span> ${s.designation}</div>`:""} ${s.phone?`<div class="spc-info-row"><span class="spc-icon">📞</span> ${s.phone}</div>`:""} ${s.email?`<div class="spc-info-row"><span class="spc-icon">📧</span> ${s.email}</div>`:""} ${s.joinDate?`<div class="spc-info-row"><span class="spc-icon">📅</span> Joined: ${s.joinDate}</div>`:""} <div class="spc-info-row"><span class="spc-icon">🏷</span> <span class="badge ${s.empType||'fulltime'}" style="font-size:10px;">${empTypeLabels[s.empType]||"Full Time"}</span></div></div><div class="spc-actions"><button class="btn-spc-view" onclick="viewStaffProfile(${realIdx})">👁</button><button class="btn-spc-edit" onclick="openEditStaffModal(${realIdx})">✏️</button><button class="btn-spc-id" onclick="showIDCardForStaff('${s.id}')">🪪</button><button class="btn-spc-del" onclick="deleteStaffFull(${realIdx})">🗑</button></div></div>`;
    }).join(""):`<p style="color:#94a3b8;font-size:13px;text-align:center;padding:30px;grid-column:1/-1;">No staff found.</p>`;
  } else {
    document.getElementById("staffTableView").innerHTML=filtered.length?`<table class="staff-table"><thead><tr><th>Photo</th><th>Employee ID</th><th>Name</th><th>Department</th><th>Designation</th><th>Phone</th><th>Type</th><th>Status</th><th>Join Date</th><th>Actions</th></tr></thead><tbody>${filtered.map(s=>{
      const realIdx=staff.indexOf(s);
      const color=getAvatarColor(s.name);
      const avatarHTML=s.photo?`<img src="${s.photo}" class="staff-table-avatar">`:`<div class="staff-table-initials" style="background:${color};">${s.name.charAt(0).toUpperCase()}</div>`;
      const sStatus=s.status||"active";
      return`<tr><td>${avatarHTML}</td><td style="font-family:monospace;font-weight:700;">${s.id}</td><td><b>${s.name}</b></td><td>${s.dept}</td><td style="color:#64748b;">${s.designation||"—"}</td><td>${s.phone||"—"}</td><td><span class="badge ${s.empType||'fulltime'}">${empTypeLabels[s.empType]||"Full Time"}</span></td><td><span class="badge ${sStatus}">${sStatus==="active"?"✅ Active":"⛔ Inactive"}</span></td><td>${s.joinDate||"—"}</td><td><div class="staff-table-actions"><button onclick="viewStaffProfile(${realIdx})" style="background:#eff6ff;color:#2563eb;">👁</button><button onclick="openEditStaffModal(${realIdx})" style="background:#fffbeb;color:#d97706;">✏️</button><button onclick="showIDCardForStaff('${s.id}')" style="background:#ede9fe;color:#7c3aed;">🪪</button><button onclick="deleteStaffFull(${realIdx})" style="background:#fef2f2;color:#dc2626;">🗑</button></div></td></tr>`;
    }).join("")}</tbody></table>`:`<p style="color:#94a3b8;font-size:13px;text-align:center;padding:30px;">No staff found.</p>`;
  }
}
