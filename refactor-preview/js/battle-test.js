let battleTestMode=false,battleTestOriginal=null,testConfig=null;
const testJutsuOptions=[...new Set(Object.keys(jutsuInfo).concat(['影真似の術','影縛りの術','心転身の術','感知伝々','奇壊蟲','消壊蟲','通牙','口寄せ','倍化の術','部分倍化の術','医療忍術','分身の術','変化の術']))];
function setupBattleTest(){
 $('testJutsuList').innerHTML=testJutsuOptions.map((j,i)=>'<label><input type="checkbox" class="testJutsu" value="'+j+'" '+(i===0||j==='千鳥'?'checked':'')+'>'+j+'</label>').join('');
 $('testBattleResult').textContent='';
 showScreen('battleTestScreen');
}
function beginBattleTest(){
 clearTimeout(autoTimer);
 const n=id=>Math.max(0,Math.min(99,Number($(id).value)||0));
 const selected=[...document.querySelectorAll('.testJutsu:checked')].map(x=>x.value);
 battleTestOriginal={p,logs,current,autoEnabled};
 const team=$('testParty').value==='team';
 const stat={チャクラ:n('testChakra'),知力:n('testIntelligence'),精神:60,人間関係:60,健康:Math.max(1,n('testHealth')),財産:50,忍術:n('testNinjutsu'),体術:n('testTaijutsu')};
 p={age:18,month:0,rank:$('testRank').value,stats:stat,country:'火の国・木ノ葉隠れ',affinities:['火','風','雷','土','水'],clan:'一般家庭',surname:'',name:$('testName').value.trim()||'テスト忍者',gender:'不問',sealed:null,hiddenFive:false,mutant:false,jutsuCosts:{},contacts:[],jutsuMilestones:{},good:0,malice:0,missionSuccess:0,missionCount:0,learned:selected,clanFirstChoice:null,clanFollowupDone:false,team:team?{members:[{name:'テスト味方A',hp:80,learned:[],trait:'忍術型',power:60},{name:'テスト味方B',hp:80,learned:['医療忍術'],trait:'医療忍術型',power:60}],jonin:{name:'テスト担当上忍',support:75},cohesion:70}:null,life:true,eventsThisYear:1,eventsPerYear:2};
 p.team?.members.forEach(m=>{m.learned=m.learned||[];});
 testConfig={enemyCount:Number($('testEnemyCount').value),enemyPower:$('testEnemyPower').value};
 battleTestMode=true;
 $('testBattleResult').textContent='';
 try{
  startBattle('テスト戦闘');
 }catch(error){
  battle=null;battleTestMode=false;
  p=battleTestOriginal.p;logs=battleTestOriginal.logs;current=battleTestOriginal.current;autoEnabled=battleTestOriginal.autoEnabled;battleTestOriginal=null;
  $('battleScreen').classList.add('hidden');
  showScreen('battleTestScreen');
  $('testBattleResult').textContent='戦闘開始エラー：'+(error&&error.message?error.message:String(error))+'。この表示を教えてください。';
  console.error(error);
 }
}
function finishBattleTest(ok,msg){
 battle=null;
 battleTestMode=false;
 const old=battleTestOriginal;
 p=old.p;logs=old.logs;current=old.current;autoEnabled=old.autoEnabled;battleTestOriginal=null;
 $('battleScreen').classList.add('hidden');
 showScreen('battleTestScreen');
 $('testBattleResult').textContent=(ok?'勝利：':'敗北：')+msg+'　設定を変えて再戦できます。';
}
$('openBattleTest').onclick=setupBattleTest;
$('backFromBattleTest').onclick=()=>showScreen('menuScreen');
$('startBattleTest').onclick=beginBattleTest;
