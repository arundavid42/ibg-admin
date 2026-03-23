/* ======== ADMIN INFO ======== */
function loadAdminInfo(){
  const admins=getAdmins();
  const loginLog=JSON.parse(localStorage.getItem("loginLog"))||[];
  document.getElementById("is-total").textContent=admins.length;
  document.getElementById("is-super").textContent=admins.filter(a=>a.role==="superadmin").length;
  document.getElementById("is-admin").textContent=admins.filter(a=>a.role==="admin").length;
  document.getElementById("is-logincount").textContent=loginLog.filter(l=>l.status==="Success").length;
  document.getElementById("adminInfoBody").innerHTML=admins.map((a,i)=>`<tr><td>${i+1}</td><td><code>${a.id}</code></td><td><b>${a.name}</b></td><td><code>${a.username}</code></td><td><span id="itpass-${i}" style="font-family:monospace;color:#94a3b8;letter-spacing:3px;">••••••</span><button onclick="toggleInfoPass(${i},'${a.password}')" style="margin-left:8px;padding:3px 10px;background:#e0f2fe;color:#0284c7;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;">👁</button></td><td><span class="badge ${a.role}">${a.role==="superadmin"?"⭐ Super Admin":"🔵 Admin"}</span></td><td>${a.dateAdded||"—"}</td><td><button class="edit-btn" onclick="showSection('admins');setTimeout(()=>openEditAdminModal(${i}),100)">✏️</button></td></tr>`).join("")||`<tr><td colspan="8" class="no-data">No admins.</td></tr>`;
  loadSecuritySettings();
  loadExceededLoginAttempts();
}

function toggleInfoPass(i,pass){const el=document.getElementById("itpass-"+i);if(el.style.letterSpacing==="3px"||!el.style.color){el.textContent=pass;el.style.color="#1e293b";el.style.letterSpacing="normal";}else{el.textContent="••••••";el.style.color="#94a3b8";el.style.letterSpacing="3px";}}

/* ======== SECURITY SETTINGS ======== */
function loadSecuritySettings(){
  const settings=getSecuritySettings();
  const modal=document.getElementById("securitySettingsModal");
  if(!modal)return;
  document.getElementById("maxLoginAttempts").value=settings.maxLoginAttemptsPerDay||5;
  document.getElementById("enableSessionTimeout").checked=settings.enableSessionTimeout||false;
  document.getElementById("sessionTimeoutMinutes").value=settings.sessionTimeout||30;
  document.getElementById("sessionTimeoutMinutes").disabled=!settings.enableSessionTimeout;
}

function saveSecuritySettings(){
  const settings={
    maxLoginAttemptsPerDay:parseInt(document.getElementById("maxLoginAttempts").value)||5,
    enableSessionTimeout:document.getElementById("enableSessionTimeout").checked,
    sessionTimeout:parseInt(document.getElementById("sessionTimeoutMinutes").value)||30
  };
  localStorage.setItem("securitySettings",JSON.stringify(settings));
  showAlert("✅ Security settings updated successfully!","green");
  closeModal("securitySettingsModal");
}

function toggleSessionTimeout(){
  const el=document.getElementById("sessionTimeoutMinutes");
  el.disabled=!el.disabled;
}

/* ======== EXCEEDED LOGIN ATTEMPTS REPORT ======== */
function loadExceededLoginAttempts(){
  const loginLog=JSON.parse(localStorage.getItem("loginLog"))||[];
  const settings=getSecuritySettings();
  const maxAttempts=settings.maxLoginAttemptsPerDay||5;
  const today=new Date().toLocaleDateString();
  
  // Group attempts by user and date
  const userAttempts={};
  loginLog.forEach(log=>{
    const key=log.user+"_"+log.date;
    if(!userAttempts[key])userAttempts[key]={user:log.user,date:log.date,attempts:0};
    userAttempts[key].attempts++;
  });
  
  // Filter exceeded records
  const exceeded=Object.values(userAttempts).filter(u=>u.attempts>=maxAttempts).sort((a,b)=>new Date(b.date)-new Date(a.date));
  
  const tableBody=document.getElementById("exceededLoginBody");
  if(!tableBody)return;
  
  tableBody.innerHTML=exceeded.length?exceeded.map((rec,i)=>`<tr><td>${i+1}</td><td><b>${rec.user||"(blank)"}</b></td><td>${rec.date}</td><td><span class="badge" style="background:#dc2626;color:white;">${rec.attempts}/${maxAttempts} attempts</span></td></tr>`).join(""):`<tr><td colspan="4" class="no-data">No exceeded login attempts.</td></tr>`;
}
