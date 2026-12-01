const stats=[["チャクラ",80],["忍術",70],["体術",65],["知力",60],["精神",55],["人間関係",46],["健康",75]];
const statHost=document.querySelector("#stats");
function renderStats(){statHost.innerHTML=stats.map(([k,v])=>'<div class="stat"><label>'+k+'</label><b>'+v+'</b></div>').join("");}
renderStats();
const overlay=document.querySelector("#overlay"),pending=document.querySelector("#pending");
function minimizeEvent(){overlay.classList.add("hidden");pending.classList.remove("hidden");}
function restoreEvent(){overlay.classList.remove("hidden");pending.classList.add("hidden");}
document.querySelector("#minimize").addEventListener("click",minimizeEvent);
pending.addEventListener("click",restoreEvent);
const choices=[
 {changes:{忍術:3},text:"扉を開けて入る",log:"祖母の家の鍵のかかった部屋へ入った。"},
 {changes:{精神:2,人間関係:3},text:"鍵を大人に届ける",log:"見つけた鍵を大人に届けた。"},
 {changes:{},text:"何もせず立ち去る",log:"鍵のかかった部屋を後にした。"}
];
document.querySelectorAll(".choice").forEach(btn=>btn.addEventListener("click",()=>{
 const item=choices[Number(btn.dataset.choice)];
 stats.forEach(s=>{s[1]+=(item.changes[s[0]]||0)});
 renderStats();
 const record=document.createElement("article");record.className="record";
 const changeText=Object.entries(item.changes).map(([k,v])=>k+" "+(v>0?"+":"")+v).join(" / ")||"能力変化なし";
 record.innerHTML='<div class="ageLabel">4歳</div><p>'+item.log+'<br><small style="color:var(--green)">'+changeText+'</small></p>';
 document.querySelector("#log").prepend(record);
 overlay.classList.add("hidden");pending.classList.add("hidden");
 showRecords();
}));
const recordsTab=document.querySelector("#recordsTab"),statusTab=document.querySelector("#statusTab"),statusPanel=document.querySelector("#statusPanel");
function showRecords(){recordsTab.classList.add("selected");statusTab.classList.remove("selected");statusPanel.classList.add("hidden");document.querySelector(".records").classList.remove("hidden");}
function showStatus(){
 statusTab.classList.add("selected");recordsTab.classList.remove("selected");
 document.querySelector(".records").classList.add("hidden");statusPanel.classList.remove("hidden");
 const statRows=stats.map(([k,v])=>{
  const clamped=Math.max(0,Math.min(99,v)),percent=clamped/99*100;
  return '<div class="statusItem statBarItem"><div class="statBarHeader"><label>'+k+'</label><strong>'+v+' / 99</strong></div><div class="statTrack" role="img" aria-label="'+k+' '+v+' out of 99"><div class="statFill" style="width:'+percent+'%"></div></div><div class="statScale"><span>0</span><span>99</span></div></div>';
 }).join("");
 document.querySelector("#statusDetails").innerHTML='<div class="statusGrid">'+statRows+'</div><div class="statusGrid" style="margin-top:12px"><div class="statusItem"><div style="color:var(--muted);font-size:13px">年齢</div><strong>4歳</strong></div><div class="statusItem"><div style="color:var(--muted);font-size:13px">階級</div><strong>下忍</strong></div><div class="statusItem"><div style="color:var(--muted);font-size:13px">一族</div><strong>うずまき一族</strong></div></div>';
}
recordsTab.addEventListener("click",showRecords);statusTab.addEventListener("click",showStatus);
