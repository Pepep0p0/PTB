const QUESTIONS = [
  ["Where did we first talk properly for hours?","What was the first thing you noticed about me?","What did you think this was going to be back then?"],
  ["What was the first fight we actually recovered from?","What’s something about us that surprised you?","What’s one thing we do that feels uniquely “us”?"],
  ["Which small moment of ours do I secretly love the most?","When do you feel most at home with me?","What’s the one word you’d use to describe us on our best day?"],
  ["What are you most excited to build together?","What promise have I already kept without realizing it?","What would you want us to remember this version of ourselves for?"]
];
const ROOM_META = [
  {name:"The Beginning",sub:"Every story has a first page.",icon:"🌷",tone:"rose"},
  {name:"Growing Together",sub:"The little things that made us stronger.",icon:"🧸",tone:"lilac"},
  {name:"Little Things",sub:"Tiny moments, favourite memories.",icon:"🍓",tone:"peach"},
  {name:"The Future",sub:"A thousand tomorrows to look forward to.",icon:"🌙",tone:"blue"}
];
const DEFAULT_STATE = {avatar:null,kisses:0,rooms:{},musicMuted:true,bonusGranted:false};
let state;
try { state = {...DEFAULT_STATE,...JSON.parse(localStorage.getItem("museumState")||"{}")}; }
catch { state = {...DEFAULT_STATE}; }
state.rooms = state.rooms || {};
const $ = id => document.getElementById(id);
const avatarScreen=$("avatarScreen"), museumScreen=$("museumScreen"), roomContainer=$("roomContainer");
const bgMusic=$("bgMusic");
let activeRoom=0, toastTimer;
const save=()=>localStorage.setItem("museumState",JSON.stringify(state));
const totalFound=()=>Object.values(state.rooms).reduce((n,room)=>n+Object.keys(room||{}).length,0);
const roomDone=r=>Object.keys(state.rooms[r]||{}).length===3;
const roomUnlocked=r=>r===0||roomDone(r-1);
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2200);}
function showScreen(screen){[avatarScreen,museumScreen,$("valentineScreen"),$("couponScreen")].forEach(s=>s.classList.add("hidden"));screen.classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});}
function setAvatarLook(){const badge=$("avatarBadge");const look=state.avatar?.appearance||"soft";badge.style.background=look==="warm"?"linear-gradient(145deg,#ffe8d2,#f6d4c8)":look==="classic"?"linear-gradient(145deg,#e8e4fb,#f7e4f0)":"linear-gradient(145deg,#ffe3eb,#e9e1fb)";badge.querySelector("span").textContent=look==="warm"?"☻":look==="classic"?"☺":"♡";}
function startGame(){
 const fn=$("firstName").value.trim(),ln=$("lastName").value.trim();
 if(!fn||!ln){toast("Add your first and last name to get your ticket ♡");(!fn?$("firstName"):$("lastName")).focus();return;}
 state.avatar={firstName:fn,lastName:ln,appearance:$("appearance").value};
 if(fn.toLowerCase()==="amena"&&ln.toLowerCase()==="farooq"&&!state.bonusGranted){state.kisses+=10;state.bonusGranted=true;toast("A little welcome bonus: 10 kisses! ♥");}
 save();$("visitorGreeting").textContent=`Welcome in, ${fn} ♡`;setAvatarLook();showScreen(museumScreen);render();
}
$("startTour").addEventListener("click",startGame);
$("firstName").addEventListener("keydown",e=>{if(e.key==="Enter")$("lastName").focus()});
$("lastName").addEventListener("keydown",e=>{if(e.key==="Enter")startGame()});
function render(){
 $("kissCounter").textContent=state.kisses;
 const found=totalFound();$("progressLabel").textContent=`${found} / 12 memories found`;$("progressBar").style.width=`${found/12*100}%`;
 $("roomCount").textContent=`${String(activeRoom+1).padStart(2,"0")} / 04`;
 $("roomNav").innerHTML="";
 ROOM_META.forEach((meta,i)=>{
  const btn=document.createElement("button");btn.className=`room-tab ${i===activeRoom?"active":""} ${roomUnlocked(i)?"":"locked"}`;
  btn.disabled=!roomUnlocked(i);btn.innerHTML=`<span class="tab-icon">${roomDone(i)?"💗":roomUnlocked(i)?meta.icon:"🔒"}</span><strong>${meta.name}</strong><small>${roomDone(i)?"Complete":roomUnlocked(i)?"Explore room":"Locked"}</small>`;
  btn.addEventListener("click",()=>{activeRoom=i;renderRoom();renderNav();$("roomCount").textContent=`${String(i+1).padStart(2,"0")} / 04`;});$("roomNav").appendChild(btn);
 });
 renderRoom();
 if(found===12){showScreen($("valentineScreen"));}
}
function renderNav(){[...$("roomNav").children].forEach((btn,i)=>{btn.classList.toggle("active",i===activeRoom);btn.querySelector("small").textContent=roomDone(i)?"Complete":roomUnlocked(i)?"Explore room":"Locked";btn.querySelector(".tab-icon").textContent=roomDone(i)?"💗":roomUnlocked(i)?ROOM_META[i].icon:"🔒";});}
function renderRoom(){
 const meta=ROOM_META[activeRoom],answers=state.rooms[activeRoom]||{};
 roomContainer.innerHTML=`<div class="stage-top"><div class="room-illustration">${meta.icon}</div><div><h3>${meta.name}</h3><p>${meta.sub}</p></div></div><div class="artifact-grid" id="artifactGrid"></div><div class="room-bottom"><span class="room-hint">${Object.keys(answers).length}/3 keepsakes collected in this room</span><button class="next-room-btn" id="nextRoomBtn">${activeRoom===3?"Finish the quest ♡":"Next gallery →"}</button></div>`;
 const grid=$("artifactGrid");
 QUESTIONS[activeRoom].forEach((question,index)=>{
  const saved=answers[index],card=document.createElement("article");card.className=`artifact ${saved?"unlocked":""}`;
  card.innerHTML=`<div class="artifact-top"><span class="artifact-number">KEEPSAKE 0${index+1}</span><span class="artifact-icon">${saved?"💗":"✧"}</span></div><h4>${question}</h4>`;
  if(saved){const label=document.createElement("div");label.className="unlocked-label";label.textContent="✦ MEMORY UNLOCKED";const note=document.createElement("div");note.className="unlocked-note";note.textContent=saved.answer||"A memory saved in our little museum.";card.append(label,note);}
  else{const area=document.createElement("textarea");area.className="answer-box";area.maxLength=500;area.placeholder="Write a little memory here…";area.setAttribute("aria-label",question);const btn=document.createElement("button");btn.className="unlock-btn";btn.textContent="SAVE MEMORY  +1 KISS";btn.addEventListener("click",()=>{const answer=area.value.trim();if(!answer){toast("Leave a little memory before unlocking ♡");area.focus();return;}state.rooms[activeRoom]=state.rooms[activeRoom]||{};state.rooms[activeRoom][index]={answer,timestamp:new Date().toISOString()};state.kisses++;save();toast("Memory collected! +1 kiss ♥");render();});card.append(area,btn);}
  grid.appendChild(card);
 });
 const next=$("nextRoomBtn");next.disabled=!roomDone(activeRoom);
 next.addEventListener("click",()=>{if(!roomDone(activeRoom))return;if(activeRoom===3){showScreen($("valentineScreen"));return;}activeRoom++;render();});
}
$("valentineCheck").addEventListener("change",e=>{$("valentineContinue").disabled=!e.target.checked;});
$("valentineContinue").addEventListener("click",()=>{if(!$("valentineCheck").checked)return;$("finalKisses").textContent=state.kisses;showScreen($("couponScreen"));});
$("muteToggle").addEventListener("click",()=>{state.musicMuted=!state.musicMuted;save();$("muteToggle").textContent=state.musicMuted?"♫":"♪";$("muteToggle").title=state.musicMuted?"Sound off":"Sound on";toast(state.musicMuted?"Sound is off":"Add your own music track to enable playback");});
$("restartBtn").addEventListener("click",()=>{if(!confirm("Start the museum over? This clears the saved memories and kiss count on this device."))return;state={...DEFAULT_STATE};save();activeRoom=0;$("firstName").value="";$("lastName").value="";$("valentineCheck").checked=false;$("valentineContinue").disabled=true;showScreen(avatarScreen);});
$("backToMuseum").addEventListener("click",()=>{activeRoom=3;showScreen(museumScreen);render();});
$("downloadCoupon").addEventListener("click",()=>{
 const kisses=state.kisses,canvas=document.createElement("canvas");canvas.width=1200;canvas.height=1500;const ctx=canvas.getContext("2d");
 ctx.fillStyle="#fff4f7";ctx.fillRect(0,0,1200,1500);ctx.fillStyle="#fffdfb";ctx.fillRect(95,95,1010,1310);ctx.strokeStyle="#e8b9ca";ctx.lineWidth=5;ctx.strokeRect(125,125,950,1250);
 ctx.textAlign="center";ctx.fillStyle="#d77798";ctx.font="bold 28px Arial";ctx.fillText("OFFICIALLY YOURS",600,230);ctx.font="100px Arial";ctx.fillText("♥",600,390);
 ctx.fillStyle="#987487";ctx.font="bold 22px Arial";ctx.fillText("MUSEUM OF US · FOREVER COLLECTION",600,480);
 ctx.fillStyle="#4d3442";ctx.font="bold 82px Georgia";ctx.fillText("Kiss Coupon",600,610);
 ctx.fillStyle="#967d8c";ctx.font="28px Arial";ctx.fillText("This certificate entitles the holder to",600,700);
 ctx.fillStyle="#df7194";ctx.font="bold 150px Georgia";ctx.fillText(String(kisses),600,900);
 ctx.fillStyle="#967d8c";ctx.font="28px Arial";ctx.fillText("kisses, redeemable anytime, anywhere.",600,985);
 ctx.strokeStyle="#e7c4d1";ctx.setLineDash([10,10]);ctx.beginPath();ctx.moveTo(250,1080);ctx.lineTo(950,1080);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle="#a56d85";ctx.font="italic 34px Georgia";ctx.fillText("With love, always. ♡",600,1170);
 const link=document.createElement("a");link.download="museum-of-us-kiss-coupon.png";link.href=canvas.toDataURL("image/png");link.click();
});
if(state.avatar){$("firstName").value=state.avatar.firstName||"";$("lastName").value=state.avatar.lastName||"";$("appearance").value=state.avatar.appearance||"soft";$("visitorGreeting").textContent=`Welcome in, ${state.avatar.firstName} ♡`;setAvatarLook();showScreen(museumScreen);render();}
