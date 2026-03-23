/* ======== VERIFICATION SCREEN ======== */
function spawnBgDots(){const wrap=document.getElementById("verifyBgDots");wrap.innerHTML="";for(let i=0;i<30;i++){const s=document.createElement("span");s.style.cssText=`left:${Math.random()*100}%;width:${2+Math.random()*5}px;height:${2+Math.random()*5}px;animation-duration:${4+Math.random()*8}s;animation-delay:${Math.random()*6}s;`;wrap.appendChild(s);}}

/* ======== CAPTCHA FUNCTIONS ======== */
let captchaStorage={};const CAPTCHA_CHARS="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
function generateCaptchaText(){let text="";for(let i=0;i<6;i++)text+=CAPTCHA_CHARS.charAt(Math.floor(Math.random()*CAPTCHA_CHARS.length));return text;}
function drawCaptchaToCanvas(){const canvas=document.getElementById("captchaCanvas");const ctx=canvas.getContext("2d");ctx.fillStyle="#f5f7fa";ctx.fillRect(0,0,canvas.width,canvas.height);for(let i=0;i<20;i++){ctx.strokeStyle="rgba(79,70,229,0.1)";ctx.beginPath();ctx.moveTo(Math.random()*canvas.width,Math.random()*canvas.height);ctx.lineTo(Math.random()*canvas.width,Math.random()*canvas.height);ctx.stroke();}const captchaText=captchaStorage.text;ctx.font="bold 48px Arial";ctx.fillStyle="#4f46e5";ctx.textBaseline="middle";for(let i=0;i<captchaText.length;i++){const x=50+i*40;const y=canvas.height/2;const angle=(Math.random()-0.5)*0.2;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.fillText(captchaText[i],-20,0);ctx.restore();}for(let i=0;i<30;i++){ctx.fillStyle=`rgba(79, 70, 229, ${Math.random()*0.3})`;ctx.beginPath();ctx.arc(Math.random()*canvas.width,Math.random()*canvas.height,Math.random()*2,0,Math.PI*2);ctx.fill();}}
function generateNewCaptcha(){captchaStorage.text=generateCaptchaText();document.getElementById("captchaInput").value="";document.getElementById("captchaError").style.display="none";drawCaptchaToCanvas();}
function verifyCaptcha(){const userInput=document.getElementById("captchaInput").value.trim().toUpperCase();const captchaError=document.getElementById("captchaError");if(!userInput){captchaError.textContent="❌ Please enter the CAPTCHA code";captchaError.style.display="block";return;}if(userInput.length!==6){captchaError.textContent="❌ CAPTCHA must be 6 characters";captchaError.style.display="block";return;}if(!captchaStorage.text){captchaError.textContent="❌ CAPTCHA not found. Refresh the page.";captchaError.style.display="block";return;}if(userInput===captchaStorage.text){captchaError.style.display="none";document.getElementById("captchaModal").style.display="none";runVerification(captchaStorage.admin);sessionStorage.setItem("currentAdmin",JSON.stringify(captchaStorage.admin));captchaStorage={};}else{captchaError.textContent="⚠️ Please Enter The Correct Captcha Code";captchaError.style.display="block";generateNewCaptcha();}}
function showCaptchaModal(admin){const modal=document.getElementById("captchaModal");document.getElementById("captchaInput").value="";document.getElementById("captchaError").style.display="none";captchaStorage.admin=admin;modal.style.display="flex";generateNewCaptcha();}

function setStep(idx,state,statusIcon){const el=document.getElementById("vstep-"+idx);const si=document.getElementById("vstep-"+idx+"-status");el.classList.remove("active","done","error");if(state)el.classList.add(state);if(statusIcon)si.textContent=statusIcon;}
function setProgress(pct,type=""){const bar=document.getElementById("verifyBar");bar.style.width=pct+"%";bar.className="verify-progress-bar"+(type?" "+type:"");}

function runVerification(matchAdmin){
  const overlay=document.getElementById("verifyOverlay");overlay.classList.add("show");spawnBgDots();
  const uInfo=document.getElementById("verifyUserInfo");uInfo.style.display="flex";
  document.getElementById("verifyAvatar").textContent=matchAdmin.name.charAt(0).toUpperCase();
  document.getElementById("verifyUserName").textContent=matchAdmin.name;
  document.getElementById("verifyUserRole").textContent=matchAdmin.role==="superadmin"?"⭐ Super Administrator":"🔵 Administrator";
  for(let i=0;i<4;i++)setStep(i,"","⏳");setProgress(0);
  document.getElementById("vLockIcon").className="verify-lock-icon";document.getElementById("vLockIcon").textContent="🔐";
  document.getElementById("vRingOuter").className="verify-lock-ring spin";document.getElementById("vRingInner").className="verify-lock-ring spin2";
  document.getElementById("verifyTitle").textContent="Verifying Identity";document.getElementById("verifySub").textContent="Please wait…";document.getElementById("verifySub").className="verify-sub";
  const steps=[{delay:0,duration:600},{delay:700,duration:550},{delay:1350,duration:500},{delay:1950,duration:450}];
  steps.forEach((s,i)=>{setTimeout(()=>{setStep(i,"active","⏳");setProgress((i/4)*100+8);},s.delay);setTimeout(()=>{setStep(i,"done","✅");setProgress(((i+1)/4)*100);},s.delay+s.duration);});
  setTimeout(()=>{document.getElementById("vLockIcon").className="verify-lock-icon success";document.getElementById("vLockIcon").textContent="✅";document.getElementById("vRingOuter").classList.add("success-ring");document.getElementById("vRingInner").classList.add("success-ring");document.getElementById("verifyTitle").textContent="Access Granted!";document.getElementById("verifySub").textContent=`Welcome back, ${matchAdmin.name}! Redirecting…`;document.getElementById("verifySub").className="verify-sub success";setProgress(100,"success");},2500);
  setTimeout(()=>{overlay.classList.remove("show");document.getElementById("loginPage").style.display="none";document.getElementById("adminPanel").style.display="flex";document.getElementById("sidebarAdminName").textContent="👤 "+matchAdmin.name;applyRoleBasedNav(matchAdmin);loadAll();setTimeout(()=>logActivity("act-login","System","Admin Logged In",`${matchAdmin.name} (${matchAdmin.role}) logged in`),100);},3200);
}

function runFailedVerification(){
  const overlay=document.getElementById("verifyOverlay");overlay.classList.add("show");spawnBgDots();
  document.getElementById("verifyUserInfo").style.display="none";for(let i=0;i<4;i++)setStep(i,"","⏳");setProgress(0);
  document.getElementById("vLockIcon").className="verify-lock-icon";document.getElementById("vLockIcon").textContent="🔐";
  document.getElementById("vRingOuter").className="verify-lock-ring spin";document.getElementById("vRingInner").className="verify-lock-ring spin2";
  document.getElementById("verifyTitle").textContent="Verifying Identity";document.getElementById("verifySub").textContent="Checking credentials…";document.getElementById("verifySub").className="verify-sub";
  setTimeout(()=>{setStep(0,"active","⏳");setProgress(20);},0);
  setTimeout(()=>{setStep(0,"error","❌");document.getElementById("vLockIcon").className="verify-lock-icon failed";document.getElementById("vLockIcon").textContent="🚫";document.getElementById("vRingOuter").className="verify-lock-ring";document.getElementById("vRingInner").className="verify-lock-ring";document.getElementById("verifyTitle").textContent="Access Denied";document.getElementById("verifySub").textContent="Invalid username or password.";document.getElementById("verifySub").className="verify-sub failed";setProgress(20,"failed");},700);
  setTimeout(()=>{overlay.classList.remove("show");const err=document.getElementById("loginErr");err.style.display="block";setTimeout(()=>err.style.display="none",3000);},2000);
}

/* ======== LOGIN / LOGOUT ======== */
function checkLoginAttempts(username){
  const settings=getSecuritySettings();
  const maxAttempts=settings.maxLoginAttemptsPerDay||5;
  const log=JSON.parse(localStorage.getItem("loginLog"))||[];
  const today=new Date().toLocaleDateString();
  const todayAttempts=log.filter(l=>l.user===username&&l.date===today);
  return{current:todayAttempts.length,max:maxAttempts,exceeded:todayAttempts.length>=maxAttempts};
}

function login(){
  const user=document.getElementById("username").value.trim();
  const pass=document.getElementById("password").value;
  
  const now=new Date();const ua=navigator.userAgent;
  const device=/Mobile|Android|iPhone/i.test(ua)?"📱 Mobile":"🖥️ Desktop";
  const browser=ua.includes("Edg")?"Edge":ua.includes("Chrome")?"Chrome":ua.includes("Firefox")?"Firefox":ua.includes("Safari")?"Safari":"Unknown";
  const log=JSON.parse(localStorage.getItem("loginLog"))||[];
  const admins=getAdmins();
  const matchAdmin=admins.find(a=>a.username===user&&a.password===pass);
  if(matchAdmin){
    log.push({user,status:"Success",time:now.toLocaleString(),date:now.toLocaleDateString(),device,browser});
    localStorage.setItem("loginLog",JSON.stringify(log));
    sessionStorage.setItem("loggedIn","true");
    document.getElementById("loginErr").style.display="none";
    showCaptchaModal(matchAdmin);
  } else {
    log.push({user:user||"(blank)",status:"Failed",time:now.toLocaleString(),date:now.toLocaleDateString(),device,browser});
    localStorage.setItem("loginLog",JSON.stringify(log));
    runFailedVerification(user);
  }
}

function logout(){logActivity("act-login","System","Admin Logged Out",`${getCurrentAdmin()?.name||"Admin"} logged out`);sessionStorage.removeItem("loggedIn");sessionStorage.removeItem("currentAdmin");location.reload();}
