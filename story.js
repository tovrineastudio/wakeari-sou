/* Story presentation is isolated from the battle simulation. */
const StoryUI=(()=>{
 'use strict';
 const chapters=[
  ['立ち退きません！','story_01_opening', ['ヨシダ：「こんにちはー！ 立ち退きのお願いに来ました！」','大家さん：「あらまあ。うちは引っ越しませんよ？」','ヨシダ：「えっ……でも、会社から絶対にハンコをもらえって……」','パクゾー：「……うるさいな。昼寝の邪魔するなよ」'],'最初の立ち退き業者がやってきた！ わけあり荘を守ろう！'],
  ['寝起きのドスンガ','story_02_dosunga',['ヨシダ：「今度こそ立ち退いてもらいます！」','大家さん：「あら、またいらしたの？」','ドスンガ：「……ドス……ドス……」','パクゾー：「おい、そいつ起こすなよ。面倒だから」'],'新しい住人ドスンガが仲間に！ ただし、起こすと大変？'],
  ['ベテランの勘',null,['ゲン：「新人ばかりじゃ埒が明かん。俺が行こう」','ヨシダ：「さすがゲンさん！ 罠にも詳しいんですよね！」','ゲン：「こんな古臭い罠、俺には通じん」','大家さん：「あら。じゃあ新しい罠も置いてみましょうか」']],
  ['近道のつもりが',null,['ヨシダ：「今度こそ最短ルートで行きます！」','大家さん：「こちらの道の方が近いかもしれませんよ？」','ヨシダ：「本当ですか！ ありがとうございます！」','ゲン：「おい！ 敵の言うことを聞くな！」']],
  ['地下の評判',null,['ヨシダ：「あのアパート、絶対おかしいです！」','ゲン：「住人も変だが、間取りも変だ」','大家さん：「褒めていただいて光栄です」','ゲン：「褒めとらん！」']],
  ['修理屋ピカピカリ','story_06_pikapikari',['ピカピカリ：「あーっ！ 誰ですか、この設備を壊したの！」','大家さん：「立ち退き業者さんですって」','ピカピカリ：「許せません！ 全部ピカピカに直してあげます！」','ゲン：「……修理するのか。面倒なことになったな」']],
  ['壊し屋、参上',null,['権田：「どけどけ！ 壁も設備もぶっ壊してやる！」','ピカピカリ：「壊したそばから直します！」','権田：「なら、また壊す！」','大家さん：「仲良くしないでくださいね」']],
  ['立ち退きは力ずく？','story_08_gonda',['権田：「面倒な仕掛けが多すぎる！」','パクゾー：「こっちだって面倒なんだよ……」','ビビリーヌ：「た、大変！ また来たぁぁぁ！」','ドスンガ：「……誰だ、起こしたのは」']],
  ['ミエッパの豪華なお部屋','story_09_mieppa',['ミエッパ：「どう？ この素敵なお部屋！」','ヨシダ：「わあ……ちょっと見てみたいです」','大家さん：「あら、立ち退きのお仕事は？」','ミエッパ：「そんなことより、私の部屋を見なさい！」']],
  ['ハンコ主任の出番',null,['ハンコ主任：「君たち、何度失敗すれば気が済むんだね！」','ヨシダ：「す、すみません！」','ハンコ主任：「今回こそ、立ち退きのハンコをもらう！」','大家さん：「うちはハンコより、お弁当の方がありがたいですねえ」']],
  ['会社の面子',null,['ハンコ主任：「立花部長に知られたら、我々は終わりだ……」','ゲン：「もう知られているらしいぞ」','ヨシダ：「えっ！？ 部長が！？」','大家さん：「あら、ずいぶん偉い方が来るんですね」']],
  ['迷子のマヨイモ','story_12_mayoimo',['マヨイモ：「あれぇ……ここ、どこだっけぇ……」','大家さん：「マヨイモちゃん、お部屋はあちらですよ」','ヨシダ：「助けて！ 僕まで道が分からなくなった！」','マヨイモ：「じゃあ、一緒に迷おっかぁ」']],
  ['立ち退き最終通告',null,['ハンコ主任：「これが最後の通告です！」','大家さん：「もう何回目の最後ですかねえ」','ハンコ主任：「次は立花部長が直接来ます！」','パクゾー：「……偉い奴なら静かに歩いてくれるのか？」']],
  ['立花部長、現る！','story_14_tachibana',['立花部長：「ずいぶん手間をかけさせてくれたようですね」','大家さん：「あら、部長さん。お茶でもいかが？」','立花部長：「結構です。この建物は必ず明け渡していただきます」','大家さん：「それなら、まず住人たちとお話ししてくださいな」']],
  ['わけあり荘、最後の一日','story_15_finalbattle',['立花部長：「これが本当に最後です。全員、突入！」','ヨシダ：「部長！ 僕、もうこのアパート怖いです！」','ドスンガ：「……騒がしい連中だな」','大家さん：「みんな、今日は少しだけ頑張りましょうね」'],'この地下には、守りたい暮らしがある。']
 ];
 const ending={title:'立ち退きませんでした！',image:'story_ending',lines:['ヨシダ：「部長……もう、帰りましょうよ……」','立花部長：「……分かりました。立ち退き計画は撤回します」','大家さん：「あらまあ。それはよかった」','パクゾー：「……やっと静かに寝られる」','ビビリーヌ：「やったぁぁぁ！！」','ドスンガ：「うるさい！！！」','こうして、わけあり荘に平和が戻った。','少し変わった住人たちと、少し変わった大家さん。','地下の暮らしは、今日もにぎやかだ。','『立ち退きません！』　THE END','© 2026 Tovrinea Studio']};
 // Newly supplied chapter illustrations; dialogue and scene timing remain unchanged.
 for(const [chapter,image] of [[3,'story_03'],[4,'story_04'],[5,'story_05'],[7,'story_07'],[10,'story_10'],[11,'story_11'],[13,'story_13']]) chapters[chapter-1][1]=image;
 const storageKey='wakeari-story-unlocked-v1';let maxReached=1,endingUnlocked=false;
 try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');maxReached=Math.max(1,Math.min(15,Number(saved.maxReached)||1));endingUnlocked=!!saved.endingUnlocked}catch{}
 let overlay=null,previousFocus=null,currentPresentation=null,sessionListener=null,activeView=null;
 const getLang=()=>typeof window!=='undefined'&&window.WakeariI18n?window.WakeariI18n.getLang():'ja';
 const t=(ja,en,es,pt,zh,ko)=>typeof window!=='undefined'&&window.WakeariI18n?window.WakeariI18n.pick(ja,en,es,pt,zh,ko):ja;
 function chapterData(index){
  const [jaTitle,image,jaLines,jaNote]=chapters[index];
  const lang=getLang();
  const locData=lang==='ko-KR'?window.WakeariI18n?.STORY_CHAPTERS_KO?.[index]:lang==='zh-TW'?window.WakeariI18n?.STORY_CHAPTERS_ZH?.[index]:lang==='pt-BR'?window.WakeariI18n?.STORY_CHAPTERS_PT?.[index]:lang==='es'?window.WakeariI18n?.STORY_CHAPTERS_ES?.[index]:lang==='en'?window.WakeariI18n?.STORY_CHAPTERS_EN?.[index]:null;
  return {
   header:lang==='ko-KR'?`제${index+1}화　${locData?.title||jaTitle}`:lang==='zh-TW'?`第${index+1}話　${locData?.title||jaTitle}`:lang==='pt-BR'?`Cap. ${index+1}: ${locData?.title||jaTitle}`:lang==='es'?`Cap. ${index+1}: ${locData?.title||jaTitle}`:lang==='en'?`Chapter ${index+1}: ${locData?.title||jaTitle}`:`第${index+1}話　${jaTitle}`,
   title:locData?.title||jaTitle,
   image,
   lines:locData?.lines||jaLines,
   note:locData?locData.note||null:jaNote||null
  };
 }
 function endingData(){
  const lang=getLang();
  const locEnd=lang==='ko-KR'?window.WakeariI18n?.STORY_ENDING_KO:lang==='zh-TW'?window.WakeariI18n?.STORY_ENDING_ZH:lang==='pt-BR'?window.WakeariI18n?.STORY_ENDING_PT:lang==='es'?window.WakeariI18n?.STORY_ENDING_ES:lang==='en'?window.WakeariI18n?.STORY_ENDING_EN:null;
  return {title:locEnd?.title||ending.title,image:ending.image,lines:locEnd?.lines||ending.lines};
 }
 function save(){try{localStorage.setItem(storageKey,JSON.stringify({maxReached,endingUnlocked}))}catch{}}
 function reached(index){maxReached=Math.max(maxReached,Math.min(15,index+1));save()}
 function ensure(){if(overlay)return overlay;overlay=document.createElement('section');overlay.className='story-overlay hidden';overlay.id='storyOverlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label',t('物語','Story','Historia','História','故事','스토리'));document.body.append(overlay);return overlay}
 function close(){currentPresentation=null;activeView=null;if(!overlay)return;overlay.classList.add('hidden');overlay.innerHTML='';previousFocus?.focus?.();sessionListener?.()}
 function imageTag(name){return name?`<img class="story-still" src="assets/story/${name}.webp" alt="${escape(t('物語の挿絵','Story illustration','Ilustración de la historia','Ilustração da história','故事插圖','스토리 일러스트'))}" onerror="this.parentElement.classList.add('story-no-image');this.remove()">`:''}
 function display(title,image,lines,note,buttonText,onDone,fromArchive=false){previousFocus=document.activeElement;let box=ensure();box.setAttribute('aria-label',t('物語','Story','Historia','História','故事','스토리'));box.classList.remove('hidden');const longScene=lines.length>5;box.innerHTML=`<div class="story-card story-scene${longScene?' story-ending':''}${note?' story-with-note':''}"><div class="story-art ${image?'':'story-no-image'}">${imageTag(image)}</div><div class="story-header">${escape(title)}</div><div class="story-dialogue">${lines.map(x=>`<p>${escape(x)}</p>`).join('')}${note?`<div class="story-note">${escape(note)}</div>`:''}</div><div class="story-controls"><button type="button" class="story-primary">${escape(buttonText)}</button></div></div>`;box.querySelector('button').onclick=()=>{if(typeof WakeariAudio!=='undefined')WakeariAudio.playSfx('ui_click');close();onDone?.()};box.querySelector('button').focus();sessionListener?.()}
 function escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
 function showChapter(index,onDone){if(index<0||index>=15)return;currentPresentation={kind:'chapter',index};activeView={kind:'chapter',index,onDone};reached(index);const d=chapterData(index);display(d.header,d.image,d.lines,d.note,t('防衛準備へ','To Prep Phase','A Preparar','Preparar Defesa','前往防衛準備','방어 준비로'),onDone)}
 function showEnding(onTitle){currentPresentation={kind:'ending'};activeView={kind:'ending',onTitle};endingUnlocked=true;save();const d=endingData();display(d.title,d.image,d.lines,null,t('タイトルへ戻る','Back to Title','Volver al Título','Voltar ao Título','返回標題畫面','타이틀로 돌아가기'),onTitle)}
 function showTitle(onStart){activeView={kind:'title',onStart};display(t('立ち退きません！ ～地下のわけあり荘～',"We Won't Move Out! ~The Quirky Basement Manor~",'¡No Nos Mudamos! ~La Pensión del Sótano~','Não Vamos Sair! ~Pensão do Porão~','絕不搬走！ ～地下怪咖莊～','안 나가요! ~지하의 별난 하숙집~'),'story_01_opening',getLang()==='ko-KR'?['별난 하숙집에 오신 걸 환영합니다.','세입자들과 힘을 합쳐 총 15화를 지켜내자!']:getLang()==='zh-TW'?['歡迎來到怪咖莊。','和房客們攜手合作，守住全部15話吧！']:getLang()==='pt-BR'?['Bem-vindo à Pensão Wakeari!','Junte-se aos moradores e defenda todos os 15 capítulos!']:getLang()==='es'?['¡Bienvenido a la Pensión Wakeari!','¡Únete a los vecinos para defender los 15 capítulos!']:getLang()==='en'?['Welcome to Wakeari Manor.','Team up with the residents to defend all 15 chapters!']:['わけあり荘へようこそ。','住人たちと一緒に、全15話を守り抜こう！'],null,t('はじめる','Start','Comenzar','Começar','開始遊戲','시작하기'),onStart)}
 function openArchive(currentIndex){currentPresentation=null;activeView={kind:'archive',currentIndex};reached(currentIndex);const box=ensure();box.setAttribute('aria-label',t('物語','Story','Historia','História','故事','스토리'));previousFocus=document.activeElement;box.classList.remove('hidden');box.innerHTML=`<div class="story-card story-archive"><div class="story-header">${escape(t('物語を振り返る','Story Archive','Archivo de Historia','Arquivo da História','故事回顧','스토리 다시 보기'))}</div><p class="story-archive-help">${escape(t('到達した物語をいつでも見返せます。戦闘や管理費は変わりません。','Rewatch any unlocked chapter anytime. Your battle progress and Funds will not change.','Vuelve a ver cualquier capítulo desbloqueado sin cambiar tu progreso ni tus Fondos.','Reveja qualquer capítulo desbloqueado sem alterar seu progresso nem o Caixa.','隨時都能重看已抵達的故事章節，不會影響目前的戰鬥進度與管理費。','도달한 스토리를 언제든 다시 볼 수 있어요. 전투 진행이나 관리비에는 영향이 없습니다.'))}</p><div class="story-archive-list">${chapters.map((_,i)=>{const d=chapterData(i);return `<button type="button" data-story-index="${i}" ${i>=maxReached?'disabled':''}>${escape(d.header)}${i>=maxReached?' 🔒':''}</button>`}).join('')}<button type="button" data-story-ending ${endingUnlocked?'':'disabled'}>${escape(t('エンディング','Ending','Final','Final','結局','엔딩'))}${endingUnlocked?'':' 🔒'}</button></div><div class="story-controls"><button type="button" class="story-primary" data-story-close>${escape(t('閉じる','Close','Cerrar','Fechar','關閉','닫기'))}</button></div></div>`;box.querySelector('[data-story-close]').onclick=()=>{if(typeof WakeariAudio!=='undefined')WakeariAudio.playSfx('ui_click');close()};box.querySelectorAll('[data-story-index]').forEach(b=>b.onclick=()=>{if(typeof WakeariAudio!=='undefined')WakeariAudio.playSfx('ui_click');const i=Number(b.dataset.storyIndex),d=chapterData(i);activeView={kind:'archive_chapter',index:i};display(d.header,d.image,d.lines,d.note,t('回想を閉じる','Close Scene','Cerrar Escena','Fechar Cena','關閉回顧','회상 닫기'),undefined,true)});const end=box.querySelector('[data-story-ending]');end.onclick=()=>{if(typeof WakeariAudio!=='undefined')WakeariAudio.playSfx('ui_click');const d=endingData();activeView={kind:'archive_ending'};display(d.title,d.image,d.lines,null,t('回想を閉じる','Close Scene','Cerrar Escena','Fechar Cena','關閉回顧','회상 닫기'),undefined,true)};box.querySelector('[data-story-close]').focus()}
 function restore(snapshot,onTitle,onChapterDone){
  if(snapshot?.kind==='chapter'&&chapters[snapshot.index]){const onDone=snapshot.index===0?onChapterDone:undefined;currentPresentation={kind:'chapter',index:snapshot.index};activeView={kind:'chapter',index:snapshot.index,onDone};const d=chapterData(snapshot.index);display(d.header,d.image,d.lines,d.note,t('防衛準備へ','To Prep Phase','A Preparar','Preparar Defesa','前往防衛準備','방어 준비로'),onDone)}
  else if(snapshot?.kind==='ending'){currentPresentation={kind:'ending'};activeView={kind:'ending',onTitle};const d=endingData();display(d.title,d.image,d.lines,null,t('タイトルへ戻る','Back to Title','Volver al Título','Voltar ao Título','返回標題畫面','타이틀로 돌아가기'),onTitle)}
 }
 if(typeof window!=='undefined'&&window.WakeariI18n){
  window.WakeariI18n.onChange(()=>{
   if(!overlay||overlay.classList.contains('hidden')||!activeView)return;
   if(activeView.kind==='chapter'){const d=chapterData(activeView.index);display(d.header,d.image,d.lines,d.note,t('防衛準備へ','To Prep Phase','A Preparar','Preparar Defesa','前往防衛準備','방어 준비로'),activeView.onDone)}
   else if(activeView.kind==='ending'){const d=endingData();display(d.title,d.image,d.lines,null,t('タイトルへ戻る','Back to Title','Volver al Título','Voltar ao Título','返回標題畫面','타이틀로 돌아가기'),activeView.onTitle)}
   else if(activeView.kind==='archive'){openArchive(activeView.currentIndex)}
   else if(activeView.kind==='archive_chapter'){const d=chapterData(activeView.index);display(d.header,d.image,d.lines,d.note,t('回想を閉じる','Close Scene','Cerrar Escena','Fechar Cena','關閉回顧','회상 닫기'),undefined,true)}
   else if(activeView.kind==='archive_ending'){const d=endingData();display(d.title,d.image,d.lines,null,t('回想を閉じる','Close Scene','Cerrar Escena','Fechar Cena','關閉回顧','회상 닫기'),undefined,true)}
  });
 }
 return {snapshot:()=>overlay&&!overlay.classList.contains('hidden')?currentPresentation:null,restore,onSessionChange:fn=>{sessionListener=fn},showChapter,showEnding,showTitle,openArchive,reached,close,isOpen:()=>!!overlay&&!overlay.classList.contains('hidden'),chapters,ending};
})();
