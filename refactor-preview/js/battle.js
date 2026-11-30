function bp(v,m){return Math.max(0,Math.min(100,Math.round(v/Math.max(1,m)*100)));}
function blog(t){battle.logs.unshift('<div class=\'entry\'>'+t+'</div>');}
function startBattle(type){
 const party=!!p.team;
 const count=battleTestMode?testConfig.enemyCount:(party?rnd(2,5):rnd(1,3));
 const namedEligible=['中忍','上忍','特別上忍'].includes(p.rank);
 const namedPool=['桃地再不斬','白','干柿鬼鮫','デイダラ','サソリ','飛段','角都','大蛇丸'];
 const makeEnemy=()=>{
  const named=namedEligible&&Math.random()<.10;
  const power=battleTestMode?testConfig.enemyPower:'normal';
  const base=named?rnd(165,220):power==='weak'?rnd(25,40):power==='strong'?rnd(95,125):power==='boss'?rnd(190,240):rnd(55,85);
  const first=pick(names),attrs=[first];
  if(Math.random()<.5)attrs.push(pick(names.filter(n=>n!==first)));
  return {name:named?pick(namedPool):pick(['敵忍者','追跡忍','傭兵忍','抜け忍']),named,nameRevealed:named,village:pick(['砂隠れ','霧隠れ','岩隠れ','雲隠れ','音隠れ','木ノ葉隠れ']),villageRevealed:Math.random()<.30,hp:base,max:base,attrs,seen:[],hpRevealed:false,weak:0,damage:named?rnd(18,25):power==='weak'?rnd(3,6):power==='strong'?rnd(12,18):power==='boss'?rnd(24,32):rnd(6,11)};
 };
 const allies=(p.team?.members||[]).map(m=>({name:m.name,hp:65,max:65,c:45,mc:45,med:m.learned?.includes('医療忍術'),damage:6}));
 if(p.team?.jonin)allies.push({name:p.team.jonin.name+'（教官）',hp:110,max:110,c:80,mc:80,med:false,damage:Math.max(10,Math.round(p.team.jonin.support/5))});
 battle={mission:type,player:{name:p.name,hp:p.stats.健康*2,max:p.stats.健康*2,c:p.stats.チャクラ*2,mc:p.stats.チャクラ*2},enemies:Array.from({length:count},makeEnemy),allies,logs:[],menu:0,guard:false,turn:0,protection:0,protectionTurns:0};
 $('gameScreen').classList.add('hidden');if(battleTestMode)$('battleTestScreen').classList.add('hidden');$('battleScreen').classList.remove('hidden');
 blog('敵忍者'+count+'名が現れた。'+(party?'担当教官を含む班で迎え撃つ。':'単独で敵に対峙する。'));
 drawBattle();
}
function finishMission(type,ok,msg){if(ok)p.missionSuccess++;log(type+'：'+(ok?'任務成功':'任務失敗')+'。'+msg);current={title:p.age+'歳・'+type+'結果',desc:msg,options:[['確認する','','結果を確認して人生に戻る。']],hint:ok?'任務成功':'任務失敗',kind:'missionResult'};$('battleScreen').classList.add('hidden');$('gameScreen').classList.remove('hidden');renderEvent();if(ok&&type.includes('長期任務')){buildJutsuEvent('長期任務成功（確定）');}else if(ok&&!['上忍','特別上忍'].includes(p.rank)&&Math.random()<.10){buildJutsuEvent('任務成功（10%）');}}
function firstEnemy(){return battle?.enemies.find(e=>e.hp>0);}
function drawBattle(){
 if(!battle)return;let b=battle;
 $('battleMission').textContent=b.mission+'／'+b.turn+'ターン目';
 $('playerBattleName').textContent=p.name;
 $('playerHpText').textContent=Math.max(0,b.player.hp)+' / '+b.player.max;
 $('playerHpBar').style.width=bp(b.player.hp,b.player.max)+'%';
 $('playerChakraText').textContent=b.player.c+' / '+b.player.mc;
 $('playerChakraBar').style.width=bp(b.player.c,b.player.mc)+'%';
 $('enemyIdentity').innerHTML=b.enemies.map((e,i)=>{
  const name=e.nameRevealed?e.name:'正体不明の忍';
  const faction=e.villageRevealed?e.village+'所属':'所属勢力：？？？';
  const hp=e.hpRevealed?'体力 '+Math.max(0,e.hp)+' / '+e.max+'（'+bp(e.hp,e.max)+'%）':'体力 ？？？（'+bp(e.hp,e.max)+'%）';
  const attrs=names.map(n=>'<span class="natureTag '+(e.seen.includes(n)?'':'unknown')+'">'+(e.seen.includes(n)?n+'遁':'？？？')+'</span>').join('');
  return '<div class="battleTab"><b>敵 '+(i+1)+'：'+name+'</b><div>'+faction+'</div><div>'+hp+'</div><div class="battleMeter enemy"><i style="width:'+bp(e.hp,e.max)+'%"></i></div><div class="sub">使用属性</div>'+attrs+(e.hp<=0?'<div class="notice">撃破</div>':'')+'</div>';
 }).join('');
 
 $('natureNote').textContent=b.turn<5?'5ターン目以降、敵の情報が毎ターン1つずつ判明する。':'長期戦により敵の情報が少しずつ明らかになっている。';
 $('allyBattleStatus').innerHTML=b.allies.map(a=>'<div class="allyRow"><b>'+a.name+'</b> '+(a.med?'医療忍術':'')+'<div>体力 '+Math.max(0,a.hp)+'/'+a.max+'（'+bp(a.hp,a.max)+'%）</div></div>').join('')||'同行する味方はいない';
 $('battleLog').innerHTML=b.logs.join('');
 let opts=['① 正面から攻撃','② 忍術','③ チャクラを溜める','④ 忍具を使う','⑤ 話しかける','⑥ 戦闘から離脱する'];
 let h=b.menu===0?opts.map((x,i)=>'<button type="button" class="choice battleChoice" onclick="battleAct('+i+')">'+x+'</button>').join(''):'<button type="button" class="choice battleChoice" onclick="battleBack()">← 戻る</button>';
 if(b.menu===1)h+=p.learned.map((j,i)=>'<button class="choice" onclick="battleJutsu('+i+')">'+j+'（チャクラ '+jcost(j)+'）</button>').join('')||'使用可能な忍術がない';
 $('battleActionTitle').textContent=b.menu===0?'行動を選択':'使用する忍術';
 $('battleActionChoices').innerHTML=h;$('battleHint').textContent='行動を選択してください。';
}
function jcost(j){const base=jutsuInfo[j]?.cost||(/遁|牙通牙/.test(j)?10:7);return Math.max(1,Math.round((p.jutsuCosts?.[j]||base)));}function battleBack(){battle.menu=0;drawBattle();}
function battleAct(i){
 let b=battle,target=firstEnemy();if(!target)return;
 if(i===1){b.menu=1;drawBattle();return;}
 if(i===0){if(b.player.c<3){blog('チャクラ不足');drawBattle();return;}b.player.c-=3;let d=Math.max(5,p.stats.忍術*.45+p.stats.体術*.65+5);target.hp-=d;blog('正面から攻撃し、敵に'+Math.round(d)+'ダメージ。');}
 if(i===2){let old=b.player.c;b.player.c=Math.min(b.player.mc,b.player.c+15);b.guard=true;blog('チャクラを'+(b.player.c-old)+'回復。次の被ダメージ増加。');}
 if(i===3){if(p.stats.財産<1||b.player.c<2){blog('財産またはチャクラ不足');drawBattle();return;}p.stats.財産--;b.player.c-=2;target.hp-=12+p.stats.体術;blog('忍具で敵にダメージ。財産1、チャクラ2を消費。');}
 if(i===4){let adv=b.enemies.some(e=>e.hp>0&&e.attrs.some(x=>p.affinities.some(a=>beats(a,x))));if(Math.random()<(adv?.7:.35)){endBattle(true,'敵との交渉に成功し、戦闘を回避した。');return;}blog('説得失敗。敵の攻撃を受けた。');playerTurnEnd();return;}
 if(i===5){if(Math.random()<.8){let ok=Math.random()<(b.mission==='捜索任務'?.6:.3);endBattle(ok,ok?'離脱後に任務を達成した。':'離脱により任務失敗。');return;}blog('離脱失敗。敵の攻撃を受けた。');playerTurnEnd();return;}
 playerTurnEnd();
}
function battleJutsu(i){let b=battle,j=p.learned[i],info=jutsuInfo[j]||{},c=jcost(j),target=firstEnemy();if(b.player.c<c){blog('チャクラ不足');drawBattle();return;}b.player.c-=c;if(j.includes('医療')){b.player.hp=Math.min(b.player.max,b.player.hp+25);blog('医療忍術で体力回復。');}else if(j.includes('消壊蟲')){b.enemies.filter(e=>e.hp>0).forEach(e=>e.weak=2);blog('消壊蟲で敵全体の能力を低下。');}else if(info.guardTurns&&!info.mult){b.protection=info.guard||.4;b.protectionTurns=info.guardTurns;blog(j+'を使用。味方全体の被ダメージを'+Math.round(b.protection*100)+'%軽減（'+b.protectionTurns+'ターン）。');}else if(target){const baseDamage=p.stats.忍術*.9+8,alive=b.enemies.filter(e=>e.hp>0),multi=alive.length>1;const mainMultiplier=multi&&info.multiAll?info.area:info.mult||1;const d=Math.round(baseDamage*mainMultiplier);target.hp-=d;blog(j+'で敵に'+d+'ダメージ。');if(info.area&&multi){const targets=info.multiAll?b.enemies.filter(e=>e.hp>0):b.enemies.filter(e=>e.hp>0&&e!==target);targets.forEach(e=>{if(info.multiAll&&e===target)return;const ad=Math.round(baseDamage*info.area);e.hp-=ad;blog('追加攻撃で敵に'+ad+'ダメージ。');});}if(info.guardTurns){b.protection=info.guard||.2;b.protectionTurns=info.guardTurns;blog('次の'+info.guardTurns+'ターン、味方全体の被ダメージを'+Math.round(info.guard*100)+'%軽減。');}}b.menu=0;playerTurnEnd();}
function beats(a,b){let o=['火','風','雷','土','水'];return (o.indexOf(a)+1)%5===o.indexOf(b);}
function revealEnemyInfo(){
 const b=battle;if(!b||b.turn<5)return;
 const pool=[];
 b.enemies.filter(e=>e.hp>0).forEach((e,i)=>{
  if(!e.hpRevealed)pool.push({e,kind:'hp',i});
  if(!e.villageRevealed)pool.push({e,kind:'village',i});
  if(!e.nameRevealed)pool.push({e,kind:'name',i});
  e.attrs.filter(x=>!e.seen.includes(x)).forEach(x=>pool.push({e,kind:'attr',value:x,i}));
 });
 if(!pool.length)return;
 const x=pick(pool);
 if(x.kind==='hp'){x.e.hpRevealed=true;blog('敵'+(x.i+1)+'の体力情報が判明した。');}
 if(x.kind==='village'){x.e.villageRevealed=true;blog('敵'+(x.i+1)+'の所属勢力が判明した。');}
 if(x.kind==='name'){x.e.nameRevealed=true;blog('敵'+(x.i+1)+'の名前が判明した。');}
 if(x.kind==='attr'){x.e.seen.push(x.value);blog('敵'+(x.i+1)+'の使用属性「'+x.value+'」が判明した。');}
}
function playerTurnEnd(){
 let b=battle;if(!b)return;
 if(b.enemies.every(e=>e.hp<=0)){endBattle(true,'敵部隊を撃破し、任務成功。');return;}
 for(let a of b.allies){
  if(a.hp<=0)continue;
  let low=[b.player,...b.allies].filter(x=>x.hp>0).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];
  if(a.med&&low&&low.hp/low.max<.5){low.hp=Math.min(low.max,low.hp+24);a.c=Math.max(0,a.c-8);blog(a.name+'が医療忍術で'+(low.name||p.name)+'を回復。');continue;}
  if(a.c/a.mc>.3||a.hp/a.max<.2){if(a.c>=6){a.c-=6;let e=firstEnemy();if(e){e.hp-=10;blog(a.name+'が忍術攻撃。');}}else{let e=firstEnemy();if(e){e.hp-=a.damage||6;blog(a.name+'が体術攻撃。');}}}
  else{let e=firstEnemy();if(e){e.hp-=a.damage||6;blog(a.name+'が攻撃。');}}
 }
 if(b.enemies.every(e=>e.hp<=0)){endBattle(true,'味方と連携して敵部隊を撃破。');return;}
 b.turn++;revealEnemyInfo();enemyTurn();
}
function enemyTurn(){
 let b=battle;if(!b)return;
 for(const e of b.enemies.filter(x=>x.hp>0)){
  let d;if(Math.random()<.45){let attr=pick(e.attrs);d=e.named?rnd(22,30):rnd(9,15);blog((e.nameRevealed?e.name:'敵忍')+'が忍術を使用。');}
  else{d=e.named?rnd(18,25):rnd(6,11);blog((e.nameRevealed?e.name:'敵忍')+'が体術で攻撃。');}
  if(e.weak>0){d=Math.max(3,d-4);e.weak--;}
  if(b.guard){d=Math.round(d*1.5);b.guard=false;}if(b.protectionTurns>0)d=Math.round(d*(1-b.protection));
  const targets=[b.player,...b.allies.filter(a=>a.hp>0)];const t=pick(targets);t.hp-=d;blog((t.name||p.name)+'が'+d+'ダメージ。');
  if(b.player.hp<=0)break;
 }
 if(b.protectionTurns>0){b.protectionTurns--;if(b.protectionTurns===0)b.protection=0;}
 if(b.player.hp<=0){
  if(battleTestMode){finishBattleTest(false,'体力が0になり、戦闘不能。');return;}
  if(p.sealed&&!p.sealed.revealed){b.player.hp=Math.round(b.player.max*.5);endBattle(false,'封印生物の力で回復したが任務失敗。');}
  else{p.life=false;saveResult();battle=null;$('battleScreen').classList.add('hidden');$('gameScreen').classList.remove('hidden');current={title:'ゲームオーバー',desc:'体力が0になった。忍としての人生はここで終わった。',options:[]};log('戦闘不能。ゲームオーバー。');render();}
  return;
 }
 drawBattle();
}
function endBattle(ok,msg){let type=battle.mission;battle=null;if(battleTestMode){finishBattleTest(ok,msg);return;}finishMission(type,ok,msg);render();}
