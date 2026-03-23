/* ======== DASHBOARD ======== */
function updateDashboard(){
  const staff=getStaff();
  const attendance=JSON.parse(localStorage.getItem("attendance"))||[];
  const salary=JSON.parse(localStorage.getItem("salary"))||[];
  const loginLog=JSON.parse(localStorage.getItem("loginLog"))||[];
  const branches=getBranches();
  const today=new Date().toISOString().split('T')[0];
  const todayAtt=attendance.filter(r=>r.date===today);
  const totalSal=salary.filter(r=>r.paymentStatus==="paid").reduce((s,r)=>s+Number(r.amount),0);
  document.getElementById("totalStaff").textContent=staff.length;
  document.getElementById("totalPresent").textContent=todayAtt.filter(r=>r.status==="present").length;
  document.getElementById("totalAbsent").textContent=todayAtt.filter(r=>r.status==="absent").length;
  document.getElementById("totalAtt").textContent=attendance.length;
  document.getElementById("totalSalaryPaid").textContent="₹"+totalSal.toLocaleString();
  document.getElementById("totalSalaryRecords").textContent=salary.length;
  document.getElementById("totalLogins").textContent=loginLog.length;
  document.getElementById("successLogins").textContent=loginLog.filter(l=>l.status==="Success").length;
  document.getElementById("totalBranches").textContent=branches.length;
}
