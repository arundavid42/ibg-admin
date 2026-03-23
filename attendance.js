/* ======== ATTENDANCE ======== */
function markAttendance(){
  const staffId=document.getElementById("attStaff").value;
  const dateStr=document.getElementById("attDate").value;
  const status=document.getElementById("attStatus").value;
  const notes=document.getElementById("attNotes").value.trim();
  if(!staffId||!dateStr||!status){showAlert("⚠️ Please fill all required fields","red");return;}
  const staff=getStaff();
  const staffName=(staff.find(s=>s.id===staffId)||{}).name||staffId;
  const records=JSON.parse(localStorage.getItem("attendance"))||[];
  const existing=records.find(r=>r.id===staffId&&r.date===dateStr);
  if(existing){if(!confirm("Record already exists for this date. Update it?")){return;}Object.assign(existing,{status,notes});}
  else{records.push({id:staffId,date:dateStr,status,notes});}
  localStorage.setItem("attendance",JSON.stringify(records));
  logActivity("act-add","Attendance","Marked Attendance",`${staffName} marked as "${status}" for ${dateStr}`);
  clearAttForm();renderAttendanceRecords();updateAttendanceStats();updateDashboard();
  showAlert("✅ Attendance recorded!");
}

function clearAttForm(){
  document.getElementById("attStaff").value="";
  document.getElementById("attDate").value=new Date().toISOString().split("T")[0];
  document.getElementById("attStatus").value="";
  document.getElementById("attNotes").value="";
}

function deleteAttendance(idx){
  if(!confirm("Delete this attendance record?"))return;
  const records=JSON.parse(localStorage.getItem("attendance"))||[];
  records.splice(idx,1);
  localStorage.setItem("attendance",JSON.stringify(records));
  logActivity("act-delete","Attendance","Deleted Attendance Record","Attendance record deleted");
  renderAttendanceRecords();updateAttendanceStats();updateDashboard();
  showAlert("🗑 Record deleted");
}

function updateAttendanceStats(){
  const staff=getStaff();
  const records=getAttendanceRecords();
  const today=new Date().toISOString().split('T')[0];
  const todayRecords=records.filter(r=>r.date===today);
  document.getElementById("att-total-staff").textContent=staff.length;
  document.getElementById("att-present-today").textContent=todayRecords.filter(r=>r.status==="present").length;
  document.getElementById("att-absent-today").textContent=todayRecords.filter(r=>r.status==="absent").length;
  document.getElementById("att-total-records").textContent=records.length;
}

function renderAttendanceRecords(){
  const records=getAttendanceRecords();
  const staff=getStaff();
  const getName=id=>(staff.find(s=>s.id===id)||{}).name||id;
  const staffFilter=document.getElementById("attFilterStaff");
  const currentVal=staffFilter.value;
  const hasValue=currentVal!=="all"&&currentVal!=="";
  staffFilter.innerHTML='<option value="all">All Staff</option>'+staff.map(s=>`<option value="${s.id}" ${hasValue&&currentVal===s.id?'selected':''}>${s.name}</option>`).join("");
  const filterStaff=document.getElementById("attFilterStaff").value;
  const filterStatus=document.getElementById("attFilterStatus").value;
  const filterFrom=document.getElementById("attFilterFrom").value;
  const filterTo=document.getElementById("attFilterTo").value;
  let filtered=[...records].reverse().filter(r=>{
    if(filterStaff!=="all"&&r.id!==filterStaff)return false;
    if(filterStatus!=="all"&&r.status!==filterStatus)return false;
    if(filterFrom&&new Date(r.date)<new Date(filterFrom))return false;
    if(filterTo&&new Date(r.date)>new Date(filterTo+"T23:59:59"))return false;
    return true;
  });
  const tbody=document.getElementById("attendanceList");
  if(!filtered.length){tbody.innerHTML='<tr><td colspan="6" class="no-data">No attendance records found</td></tr>';}
  else{
    tbody.innerHTML=filtered.map((r,i)=>{
      const statusBadgeClass=r.status==="present"?"success":r.status==="absent"?"failed":"";
      const statusIcon=r.status==="present"?"✅":r.status==="absent"?"❌":r.status==="leave"?"🏖️":"⏰";
      return`<tr><td>${records.length-records.indexOf(r)}</td><td>${getName(r.id)}</td><td>${r.date}</td><td><span class="badge ${statusBadgeClass}">${statusIcon} ${r.status.charAt(0).toUpperCase()+r.status.slice(1)}</span></td><td>${r.notes||"—"}</td><td><button class="delete" onclick="deleteAttendance(${records.indexOf(r)})">🗑</button></td></tr>`;
    }).join("");
  }
  renderAttendanceSummary();
}

function renderAttendanceSummary(){
  const records=getAttendanceRecords();
  const staff=getStaff();
  const tbody=document.getElementById("attendanceSummary");
  if(!staff.length){tbody.innerHTML='<tr><td colspan="6" class="no-data">No staff data</td></tr>';return;}
  tbody.innerHTML=staff.map(s=>{
    const staffRecords=records.filter(r=>r.id===s.id);
    const present=staffRecords.filter(r=>r.status==="present").length;
    const absent=staffRecords.filter(r=>r.status==="absent").length;
    const leave=staffRecords.filter(r=>r.status==="leave").length;
    const halfDay=staffRecords.filter(r=>r.status==="half-day").length;
    const total=present+absent+leave+halfDay;
    const pct=total>0?Math.round((present/total)*100):0;
    return`<tr><td><b>${s.name}</b></td><td style="color:#16a34a;font-weight:700">${present}</td><td style="color:#dc2626;font-weight:700">${absent}</td><td style="color:#f59e0b;font-weight:700">${leave}</td><td style="color:#3b82f6;font-weight:700">${halfDay}</td><td><span style="background:#d1fae5;color:#065f46;padding:4px 8px;border-radius:6px;font-weight:700">${pct}%</span></td></tr>`;
  }).join("");
}

function clearAttendanceFilters(){
  document.getElementById("attFilterStaff").value="all";
  document.getElementById("attFilterStatus").value="all";
  document.getElementById("attFilterFrom").value="";
  document.getElementById("attFilterTo").value="";
  renderAttendanceRecords();
}

function exportAttendance(){
  const records=getAttendanceRecords();
  if(!records.length){showAlert("No records to export","amber");return;}
  const staff=getStaff();
  const getName=id=>(staff.find(s=>s.id===id)||{}).name||id;
  const headers=["Date","Staff ID","Staff Name","Status","Notes"];
  const rows=records.map(r=>[r.date,r.id,getName(r.id),r.status,r.notes||""]);
  const csv=[headers.join(","),...rows.map(r=>r.map(c=>`"${c}"`).join(","))].join("\n");
  const blob=new Blob([csv],{type:"text/csv"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download=`IBG_Attendance_${new Date().toLocaleDateString().replace(/\//g,"-")}.csv`;a.click();URL.revokeObjectURL(url);
  showAlert("📥 Exported!");
}
