/* ======== ID CARDS ======== */
const ID_CARD_THEMES={
  corporate:{bg:"linear-gradient(135deg,#1d4ed8,#2563eb)",text:"white",footBg:"#f0f6ff"},
  dark:{bg:"linear-gradient(135deg,#0f172a,#1e293b)",text:"white",footBg:"#f8fafc"},
  green:{bg:"linear-gradient(135deg,#14532d,#16a34a)",text:"white",footBg:"#f0fdf4"},
  purple:{bg:"linear-gradient(135deg,#4c1d95,#7c3aed)",text:"white",footBg:"#f5f3ff"},
  red:{bg:"linear-gradient(135deg,#7f1d1d,#dc2626)",text:"white",footBg:"#fef2f2"},
  teal:{bg:"linear-gradient(135deg,#134e4a,#0d9488)",text:"white",footBg:"#f0fdfa"},
  gold:{bg:"linear-gradient(135deg,#78350f,#d97706)",text:"white",footBg:"#fffbeb"},
};

function updateIDCardStaffSelect(){
  const staff=getStaff();
  const sel=document.getElementById("idcardStaffSelect");
  if(!sel)return;
  const cur=sel.value;
  sel.innerHTML='<option value="all">👥 All Staff Members</option>'+staff.map(s=>`<option value="${s.id}">${s.name} (${s.id})</option>`).join("");
  if(cur&&[...sel.options].some(o=>o.value===cur))sel.value=cur;
}

function generateBarcode(){
  let html="";const heights=[14,18,12,20,16,10,18,14,20,12,16,18,10,20,14];
  heights.forEach(h=>{const w=Math.random()>0.5?2:1;html+=`<span style="width:${w}px;height:${h}px;"></span>`;});
  return html;
}

function buildIDCard(s,theme,company,subtitle){
  const t=ID_CARD_THEMES[theme]||ID_CARD_THEMES.corporate;
  const color=getAvatarColor(s.name);
  const avatarHTML=s.photo?`<img src="${s.photo}" class="id-card-photo" alt="${s.name}" style="width:70px;height:70px;">`:`<div class="id-card-photo-placeholder" style="background:${color};width:70px;height:70px;display:flex;align-items:center;justify-content:center;border-radius:10px;font-size:28px;font-weight:700;color:white;">${s.name.charAt(0).toUpperCase()}</div>`;
  return`<div class="id-card" style="box-shadow:0 8px 32px rgba(0,0,0,0.25);display:flex;flex-direction:column;">
    <div class="id-card-header-band" style="background:${t.bg};padding:16px 18px 12px;flex-shrink:0;">
      <div class="id-card-company" style="font-size:11px;font-weight:700;letter-spacing:1px;color:rgba(255,255,255,0.9);text-transform:uppercase;">${company}</div>
      <div class="id-card-title" style="color:${t.text};font-size:14px;font-weight:700;margin-top:3px;">${subtitle}</div>
    </div>
    <div class="id-card-body" style="background:white;padding:16px 18px;display:flex;gap:15px;align-items:flex-start;flex:1;">
      ${avatarHTML}
      <div class="id-card-info" style="flex:1;min-width:0;">
        <div class="id-card-name" style="font-size:15px;font-weight:700;color:#1e293b;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${s.name}</div>
        <div class="id-card-designation" style="color:${t.bg.includes('1d4ed8')?'#2563eb':t.bg.includes('7c3aed')?'#7c3aed':'#6366f1'};font-size:12px;font-weight:700;margin-bottom:8px;">${s.designation||s.dept}</div>
        <div class="id-card-detail" style="font-size:11px;color:#64748b;margin-bottom:2px;"><b>ID:</b> ${s.id}</div>
        <div class="id-card-detail" style="font-size:11px;color:#64748b;margin-bottom:2px;"><b>Dept:</b> ${s.dept}</div>
      </div>
    </div>
    <div class="id-card-footer" style="background:${t.footBg};padding:10px 18px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e2e8f0;flex-shrink:0;">
      <div class="id-card-id-num" style="font-size:10px;font-family:monospace;font-weight:700;color:#94a3b8;">${s.id}</div>
      <div class="id-card-barcode" style="display:flex;gap:1.5px;align-items:flex-end;height:22px;">${generateBarcode()}</div>
    </div>
  </div>`;
}

function renderIDCards(){
  const staff=getStaff();
  const selId=document.getElementById("idcardStaffSelect").value;
  const theme=document.getElementById("idcardTheme").value;
  const company=document.getElementById("idcardCompany").value||"Ibrahim Business Groups";
  const subtitle=document.getElementById("idcardSubtitle").value||"Employee Identity Card";
  const filtered=selId==="all"?staff:staff.filter(s=>s.id===selId);
  const grid=document.getElementById("idcardGrid");
  const noMsg=document.getElementById("noIdCardMsg");
  if(!filtered.length){grid.innerHTML="";noMsg.classList.remove("hidden");return;}
  noMsg.classList.add("hidden");
  grid.innerHTML=filtered.map(s=>`<div class="idcard-wrap">${buildIDCard(s,theme,company,subtitle)}<div style="display:flex;gap:8px;width:350px;"><button class="id-card-actions btn-print-card" onclick="printSingleCard('${s.id}')" style="flex:1;padding:10px;border:none;border-radius:8px;font-family:inherit;font-size:12px;font-weight:600;cursor:pointer;background:#1e293b;color:white;transition:0.2s;">🖨 Print</button><button onclick="downloadCard('${s.id}')" style="flex:1;padding:10px;border:none;border-radius:8px;font-family:inherit;font-size:12px;font-weight:600;cursor:pointer;background:#6366f1;color:white;transition:0.2s;">💾 Save</button></div></div>`).join("");
}

function showIDCardForStaff(staffId){
  showSection('idcards');
  const sel=document.getElementById("idcardStaffSelect");
  if(sel){sel.value=staffId;renderIDCards();}
}

function printSingleCard(staffId){
  const staff=getStaff().find(s=>s.id===staffId);if(!staff)return;
  const theme=document.getElementById("idcardTheme").value;
  const company=document.getElementById("idcardCompany").value||"Ibrahim Business Groups";
  const subtitle=document.getElementById("idcardSubtitle").value||"Employee Identity Card";
  const w=window.open("","_blank");
  const cardHTML=buildIDCard(staff,theme,company,subtitle);
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box;}html,body{width:100%;height:100%;font-family:'Plus Jakarta Sans',sans-serif;}body{background:#f5f5f5;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:20px;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}@page{size:A6 landscape;margin:0;}.print-card-wrapper{display:flex;align-items:center;justify-content:center;}.id-card{width:350px;height:220px;border-radius:16px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,0.15);display:flex;flex-direction:column;page-break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-header-band{padding:16px 18px 12px;flex-shrink:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-company{font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.id-card-title{font-size:14px;font-weight:700;margin-top:3px;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.id-card-body{background:white;padding:16px 18px;display:flex;gap:15px;align-items:flex-start;flex:1;}.id-card-photo{width:70px;height:70px;border-radius:10px;object-fit:cover;border:2px solid #e5e7eb;flex-shrink:0;}.id-card-photo-placeholder{width:70px;height:70px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:600;color:white;flex-shrink:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.id-card-info{flex:1;min-width:0;}.id-card-name{font-size:15px;font-weight:700;color:#1e293b;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.id-card-designation{font-size:12px;font-weight:700;margin-bottom:8px;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.id-card-detail{font-size:11px;color:#64748b;margin-bottom:2px;}.id-card-footer{padding:10px 18px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e2e8f0;flex-shrink:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-id-num{font-size:10px;font-family:monospace;font-weight:700;color:#94a3b8;}.id-card-barcode{display:flex;gap:1.5px;align-items:flex-end;height:22px;}.id-card-barcode span{background:#1e293b;border-radius:0.5px;-webkit-print-color-adjust:exact;print-color-adjust:exact;}@media print{body{padding:0;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.print-card-wrapper{}.id-card{box-shadow:none;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}}</style></head><body><div class="print-card-wrapper">${cardHTML}</div><script>window.addEventListener('load',function(){setTimeout(function(){window.print();},500);});<\/script></body></html>`);
  w.document.close();
}

function downloadCard(staffId){
  showAlert("💡 Use browser Print → Save as PDF for best results", "amber");
}

function printAllIDCards(){
  const staff=getStaff();
  const selId=document.getElementById("idcardStaffSelect").value;
  const theme=document.getElementById("idcardTheme").value;
  const company=document.getElementById("idcardCompany").value||"Ibrahim Business Groups";
  const subtitle=document.getElementById("idcardSubtitle").value||"Employee Identity Card";
  const filtered=selId==="all"?staff:staff.filter(s=>s.id===selId);
  if(!filtered.length){showAlert("No staff to print","amber");return;}
  const t=ID_CARD_THEMES[theme]||ID_CARD_THEMES.corporate;
  const w=window.open("","_blank");
  const cards=filtered.map(s=>buildIDCard(s,theme,company,subtitle)).join("");
  w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}html,body{width:100%;height:100%;font-family:'Plus Jakarta Sans',sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}body{background:#f5f5f5;padding:8px;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}@page{size:A4;margin:8mm;}.print-container{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;width:100%;}.id-card{width:100%;aspect-ratio:350/220;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.12);border:1px solid #e0e0e0;display:flex;flex-direction:column;page-break-inside:avoid;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-header-band{padding:14px 16px 10px;flex-shrink:0;display:flex;flex-direction:column;justify-content:center;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-company{font-size:9px;font-weight:700;letter-spacing:0.8px;color:rgba(255,255,255,0.9);text-transform:uppercase;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.id-card-title{font-size:12px;font-weight:700;color:white;margin-top:2px;-webkit-print-color-adjust:exact;print-color-adjust:exact;}.id-card-body{background:white;padding:12px 14px;display:flex;gap:12px;align-items:flex-start;flex:1;}.id-card-photo{width:60px;height:60px;border-radius:8px;object-fit:cover;border:2px solid #e5e7eb;flex-shrink:0;}.id-card-photo-placeholder{width:60px;height:60px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:600;color:white;flex-shrink:0;}.id-card-info{flex:1;min-width:0;}.id-card-name{font-size:13px;font-weight:700;color:#1e293b;margin-bottom:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.id-card-designation{font-size:10px;font-weight:600;margin-bottom:5px;}.id-card-detail{font-size:9px;color:#64748b;margin-bottom:1px;line-height:1.3;}.id-card-footer{background:#f8fafc;padding:8px 14px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e2e8f0;flex-shrink:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-id-num{font-size:9px;font-family:monospace;font-weight:700;color:#94a3b8;}.id-card-barcode{display:flex;gap:1px;align-items:flex-end;height:18px;}.id-card-barcode span{background:#1e293b;border-radius:0.5px;-webkit-print-color-adjust:exact;print-color-adjust:exact;}@media print{body{background:white;padding:0;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}@page{margin:5mm;}.print-container{gap:8px;}.id-card{box-shadow:none;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-body{padding:10px 12px;}.id-card-footer{padding:6px 12px;-webkit-print-color-adjust:exact;print-color-adjust:exact;color-adjust:exact;}.id-card-detail{font-size:8.5px;}}</style></head><body><div class="print-container">${cards}</div><script>window.addEventListener('load',function(){setTimeout(function(){window.print();},500);});<\/script></body></html>`);
  w.document.close();
  showAlert("🖨️ Print dialog ready - Select any printer or 'Save as PDF'","green");
}
