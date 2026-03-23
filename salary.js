/* ======== SALARY ======== */
function addSalary(){
  const staffId=document.getElementById("salaryStaff").value;
  const amount=document.getElementById("salaryAmount").value;
  const dateStr=document.getElementById("salaryDate").value;
  const method=document.getElementById("salaryMethod").value;
  const paymentStatus=document.getElementById("salaryPaymentStatus").value;
  const notes=document.getElementById("salaryNotes").value.trim();
  if(!staffId||!amount||!dateStr||!method||!paymentStatus){showAlert("⚠️ Please fill all required fields","red");return;}
  const staff=getStaff();
  const staffName=(staff.find(s=>s.id===staffId)||{}).name||staffId;
  const records=JSON.parse(localStorage.getItem("salary"))||[];
  records.push({id:staffId,amount:parseFloat(amount),date:dateStr,method,paymentStatus,notes,recordDate:new Date().toLocaleDateString()});
  localStorage.setItem("salary",JSON.stringify(records));
  logActivity("act-add","Salary","Added Salary Record",`₹${parseFloat(amount).toLocaleString()} for ${staffName}`);
  clearSalaryForm();renderSalaryRecords();updateSalaryStats();updateDashboard();
  showAlert("✅ Salary recorded!");
}

function clearSalaryForm(){
  document.getElementById("salaryStaff").value="";
  document.getElementById("salaryAmount").value="";
  document.getElementById("salaryDate").value=new Date().toISOString().split("T")[0];
  document.getElementById("salaryMethod").value="bank";
  document.getElementById("salaryPaymentStatus").value="paid";
  document.getElementById("salaryNotes").value="";
}

function deleteSalary(idx){
  if(!confirm("Delete this salary record?"))return;
  const records=JSON.parse(localStorage.getItem("salary"))||[];
  records.splice(idx,1);
  localStorage.setItem("salary",JSON.stringify(records));
  logActivity("act-delete","Salary","Deleted Salary Record","Salary record deleted");
  renderSalaryRecords();updateSalaryStats();updateDashboard();
  showAlert("🗑 Record deleted");
}

function updateSalaryStats(){
  const staff=getStaff();
  const records=getSalaryRecords();
  const paidRecords=records.filter(r=>r.paymentStatus==="paid");
  const totalPaid=paidRecords.reduce((sum,r)=>sum+r.amount,0);
  const uniqueStaff=new Set(paidRecords.map(r=>r.id)).size;
  const avgSalary=uniqueStaff>0?Math.round(totalPaid/uniqueStaff):0;
  document.getElementById("sal-total-paid").textContent="₹"+totalPaid.toLocaleString();
  document.getElementById("sal-total-records").textContent=records.length;
  document.getElementById("sal-staff-count").textContent=uniqueStaff;
  document.getElementById("sal-avg-salary").textContent="₹"+avgSalary.toLocaleString();
}

function renderSalaryRecords(){
  const records=getSalaryRecords();
  const staff=getStaff();
  const getName=id=>(staff.find(s=>s.id===id)||{}).name||id;
  const staffFilter=document.getElementById("salFilterStaff");
  const currentVal=staffFilter.value;
  const hasValue=currentVal!=="all"&&currentVal!=="";
  staffFilter.innerHTML='<option value="all">All Staff</option>'+staff.map(s=>`<option value="${s.id}" ${hasValue&&currentVal===s.id?'selected':''}>${s.name}</option>`).join("");
  const filterStaff=document.getElementById("salFilterStaff").value;
  const filterStatus=document.getElementById("salFilterStatus").value;
  const filterFrom=document.getElementById("salFilterFrom").value;
  const filterTo=document.getElementById("salFilterTo").value;
  let filtered=[...records].reverse().filter(r=>{
    if(filterStaff!=="all"&&r.id!==filterStaff)return false;
    if(filterStatus!=="all"&&r.paymentStatus!==filterStatus)return false;
    if(filterFrom&&new Date(r.date)<new Date(filterFrom))return false;
    if(filterTo&&new Date(r.date)>new Date(filterTo+"T23:59:59"))return false;
    return true;
  });
  const tbody=document.getElementById("salaryList");
  if(!filtered.length){tbody.innerHTML='<tr><td colspan="8" class="no-data">No salary records found</td></tr>';}
  else{
    tbody.innerHTML=filtered.map((r,i)=>{
      const statusClass=r.paymentStatus==="paid"?"success":r.paymentStatus==="pending"?"":"";
      const statusIcon=r.paymentStatus==="paid"?"✅":r.paymentStatus==="pending"?"⏳":"⚠️";
      const methodLabels={bank:"🏦 Bank",cash:"💵 Cash",cheque:"📄 Cheque",digital:"📱 Digital"};
      return`<tr><td>${records.length-records.indexOf(r)}</td><td>${getName(r.id)}</td><td style="color:#16a34a;font-weight:700">₹${Number(r.amount).toLocaleString()}</td><td>${r.date}</td><td>${methodLabels[r.method]||r.method}</td><td><span class="badge ${statusClass}">${statusIcon} ${r.paymentStatus.charAt(0).toUpperCase()+r.paymentStatus.slice(1)}</span></td><td>${r.notes||"—"}</td><td><button class="delete" onclick="deleteSalary(${records.indexOf(r)})">🗑</button></td></tr>`;
    }).join("");
  }
  renderSalarySummary();renderMonthlySalaryReport();
}

function renderSalarySummary(){
  const records=getSalaryRecords();
  const staff=getStaff();
  const tbody=document.getElementById("salarySummary");
  if(!staff.length){tbody.innerHTML='<tr><td colspan="6" class="no-data">No staff data</td></tr>';return;}
  tbody.innerHTML=staff.map(s=>{
    const staffRecords=records.filter(r=>r.id===s.id);
    const totalPaid=staffRecords.filter(r=>r.paymentStatus==="paid").reduce((sum,r)=>sum+r.amount,0);
    const lastPayment=staffRecords.length>0?[...staffRecords].sort((a,b)=>new Date(b.date)-new Date(a.date))[0]:{};
    const avg=staffRecords.length>0?Math.round(totalPaid/staffRecords.length):0;
    return`<tr><td><b>${s.name}</b></td><td>${s.dept||"—"}</td><td style="font-weight:700;color:#3b82f6">${staffRecords.length}</td><td style="color:#16a34a;font-weight:700">₹${totalPaid.toLocaleString()}</td><td style="color:#7c3aed;font-weight:700">₹${avg.toLocaleString()}</td><td>${lastPayment.date||"—"}</td></tr>`;
  }).join("");
}

function renderMonthlySalaryReport(){
  const monthInput=document.getElementById("salaryMonth").value;
  const records=getSalaryRecords();
  const staff=getStaff();
  const getName=id=>(staff.find(s=>s.id===id)||{}).name||id;
  let filtered=records;
  if(monthInput){
    const [year,month]=monthInput.split("-");
    filtered=records.filter(r=>{const [ryear,rmonth]=r.date.split("-").slice(0,2);return ryear===year&&rmonth===month;});
  }
  const tbody=document.getElementById("monthlySalaryTable");
  if(!filtered.length){tbody.innerHTML='<tr><td colspan="5" class="no-data">No records for this month</td></tr>';document.getElementById("monthlyTotal").textContent="₹0";}
  else{
    const total=filtered.reduce((sum,r)=>sum+r.amount,0);
    tbody.innerHTML=filtered.sort((a,b)=>new Date(b.date)-new Date(a.date)).map(r=>{
      const methodLabels={bank:"🏦 Bank",cash:"💵 Cash",cheque:"📄 Cheque",digital:"📱 Digital"};
      const statusIcon=r.paymentStatus==="paid"?"✅":r.paymentStatus==="pending"?"⏳":"⚠️";
      return`<tr><td>${r.date}</td><td>${getName(r.id)}</td><td style="color:#16a34a;font-weight:700">₹${Number(r.amount).toLocaleString()}</td><td>${methodLabels[r.method]||r.method}</td><td>${statusIcon} ${r.paymentStatus.charAt(0).toUpperCase()+r.paymentStatus.slice(1)}</td></tr>`;
    }).join("");
    document.getElementById("monthlyTotal").textContent="₹"+total.toLocaleString();
  }
}

function clearSalaryFilters(){
  document.getElementById("salFilterStaff").value="all";
  document.getElementById("salFilterStatus").value="all";
  document.getElementById("salFilterFrom").value="";
  document.getElementById("salFilterTo").value="";
  renderSalaryRecords();
}

function exportSalary(){
  const records=getSalaryRecords();
  if(!records.length){showAlert("No records to export","amber");return;}
  const staff=getStaff();
  const getName=id=>(staff.find(s=>s.id===id)||{}).name||id;
  const methodLabels={bank:"Bank Transfer",cash:"Cash",cheque:"Cheque",digital:"Digital"};
  const headers=["Date","Staff ID","Staff Name","Amount","Method","Payment Status","Notes"];
  const rows=records.map(r=>[r.date,r.id,getName(r.id),r.amount,methodLabels[r.method]||r.method,r.paymentStatus,r.notes||""]);
  const csv=[headers.join(","),...rows.map(r=>r.map(c=>`"${c}"`).join(","))].join("\n");
  const blob=new Blob([csv],{type:"text/csv"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;a.download=`IBG_Salary_${new Date().toLocaleDateString().replace(/\//g,"-")}.csv`;a.click();URL.revokeObjectURL(url);
  showAlert("📥 Exported!");
}
