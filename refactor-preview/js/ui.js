function showScreen(id){['homeScreen','menuScreen','nameScreen','gameScreen','battleScreen','battleTestScreen'].forEach(x=>$(x).classList.toggle('hidden',x!==id));}
function surnameFor(clan){const m={'うちは一族':'うちは','日向一族':'日向','奈良一族':'奈良','山中一族':'山中','秋道一族':'秋道','犬塚一族':'犬塚','油女一族':'油女','猿飛一族':'猿飛'};return m[clan]||pick(['春野','伊達','月見','風間','森野','白石']);}
function prepareBirth(){pendingGender='ランダム';$('genderSelect').value='ランダム';pendingClan=pick(['一般家庭','うちは一族','日向一族','奈良一族','山中一族','秋道一族','犬塚一族','油女一族','猿飛一族']);pendingSurname=surnameFor(pendingClan);$('givenName').value='';showScreen('nameScreen');}
function getRecords(){try{return JSON.parse(localStorage.getItem('shinobiLifeRecords')||'[]')}catch(e){return[]}}
function saveResult(){if(resultSaved)return;resultSaved=true;const a=getRecords();a.unshift({name:p.name,clan:p.clan,age:p.age,rank:p.rank,good:p.good,malice:p.malice,date:new Date().toLocaleDateString('ja-JP')});localStorage.setItem('shinobiLifeRecords',JSON.stringify(a.slice(0,30)));}
function showRecords(){const a=getRecords();$('recordsList').innerHTML=a.length?a.map((r,i)=>'<div class="recordRow"><b>'+(i+1)+'. '+escapeHtml(r.name)+'</b><div class="notice">'+escapeHtml(r.clan)+' / '+r.age+'歳 / '+escapeHtml(r.rank)+' / '+escapeHtml(r.date)+'</div></div>').join(''):'<div class="notice">まだ記録がありません。人生を終えると、ここに結果が保存されます。</div>';}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
$('toMenu').onclick=()=>{showScreen('menuScreen');showRecords();};
$('backHome').onclick=()=>showScreen('homeScreen');
$('toNaming').onclick=prepareBirth;
$('backMenu').onclick=()=>showScreen('menuScreen');
$('recordsButton').onclick=showRecords;
$('confirmName').onclick=()=>{const g=$('givenName').value.trim();if(!g){$('givenName').focus();return;}playerName=pendingSurname+g;pendingGender=$('genderSelect').value==='ランダム'?pick(['男性','女性']):$('genderSelect').value;clearTimeout(autoTimer);autoEnabled=true;newLife();updatePlaybackUI();};
window.choose=choose;window.battleAct=battleAct;window.battleBack=battleBack;window.battleJutsu=battleJutsu;

// Delegated handlers: controls survive redraws and work reliably on mobile browsers.
