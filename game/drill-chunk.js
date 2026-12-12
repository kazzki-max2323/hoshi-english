/* 🧱 決まった かたまり ＆ 🗣 縮め言葉（🧩型の練習の カテゴリー 2つ。 game/shikumi-drill.js が まぜて つかう）
   12/12 ユーザー「be going to・have been・would like to みたいな 決まった かたまりとか、 gonna みたいに 縮めるやつを 集めて。 型の 練習とか どうかな？」
   1問 = drill-jp.js と 同じ 形 {ja, s(___ の 文) か p(問い), o:[正解, まちがい], why, mis, hint}
   qen = 英語を 大きく 見せる、 au = 文字を かくして 🔊 だけで 聞かせる（答えたら rv で 文字を 見せる）、 sayEn = 答えた あと 読む 英語 */
(()=>{
const pick=a=>a[Math.random()*a.length|0];
const head=t=>t.split('。')[0];

/* ================================================================ 🧱 決まった かたまり
   日本語は 「〜する つもり」「〜しなきゃ」と 1つの ことばで 言う ところを、 英語は 何語かの かたまりで 言う。
   1語ずつ 訳すと へんな 意味に なる → かたまりで 1つの 意味 */
/* 意味を とる: [英語, 正しい 意味, わなの 意味, つまずき] */
const CM=[
 ["I'm going to visit my aunt this weekend.",'今週末 おばさんの 家へ 行く つもり','今週末 おばさんの 家へ 歩いて 向かっている','going to は 「行く」じゃ なくて 「〜する つもり」の かたまり。 もう 決めている 予定だよ'],
 ["It's going to rain.",'雨が ふりそう','雨が 去って いく','be going to は 「（空を 見て）〜しそう」にも つかうよ。 go（行く）の 意味は もう ない'],
 ["You don't have to come.",'来なくても いいよ','来ては いけないよ',"don't have to は 「〜しなくて いい」。 「〜しては いけない」は must not。 日本語に すると 似てるけど 正反対"],
 ['I have to go now.','もう 行かなきゃ','もう 行って しまった','have to は 「〜しなきゃ」の かたまり。 have を 「もつ」や 完了形と 読まないで'],
 ['I used to live in Osaka.','前は 大阪に 住んでいた（今は ちがう）','大阪の くらしに なれている','used to ＋ 原形 は 「昔は 〜だった」。 「なれている」は be used to ＋ -ing（べつの かたまり）'],
 ["I'd like to try this one.",'これを ためして みたいです','これを ためした ことが あります',"I'd ＝ I would。 would like to は want to の ていねい版 「〜したいです」"],
 ['Would you like some tea?','お茶は いかがですか？','お茶が 好きでしたか？','Would you like〜? は 今 「〜は いかが？」と すすめる かたまり。 過去の 話じゃ ないよ'],
 ['Have you ever been to Kyoto?','京都に 行った こと ある？','京都に 行く つもり？','have been to ＝ 「〜に 行った ことが ある」（経験）。 ever が つくと 「今までに」'],
 ["I've been waiting for an hour.",'1時間 ずっと 待っている','1時間 待つ つもりだ','have been ＋ -ing は 「今まで ずっと 〜している」。 前から 今まで つながってるよ'],
 ['How about going to the beach?','浜辺へ 行くのは どう？','浜辺へは どうやって 行くの？','How about〜? は 「〜は どう？」と さそう・すすめる かたまり。 「どうやって」は How do you〜?'],
 ["You'd better take an umbrella.",'かさを 持って いった ほうが いいよ','かさを 持って いけば よかったのに',"You'd ＝ You had。 had は 過去っぽいけど、 had better は 「（今から）〜した ほうが いい」の かたまり"],
 ['The train is about to leave.','電車が いまにも 出る ところ','電車は だいたい 出た','be about to ＝ 「まさに 〜する ところ」。 about の 「だいたい」の 意味じゃ ないよ'],
 ["We're supposed to meet at six.",'6時に 会う ことに なっている','6時に 会うと 思う','be supposed to ＝ 「〜する ことに なっている」（約束・きまり）。 suppose（思う）の 意味とは べつ'],
 ["I'm looking forward to seeing you.",'会えるのを 楽しみに している','あなたを 前から 見つめている','look forward to ＝ 「〜を 楽しみに する」。 1語ずつ 「前を 見る」と 訳すと へんに なる'],
 ["Why don't we have lunch together?",'いっしょに お昼 食べない？','なんで いっしょに お昼を 食べないの？',"Why don't we〜? は 理由を 聞いてるんじゃ なくて、 「〜しない？」と さそう かたまり"],
 ["I can't wait to see the fireworks.",'花火を 見るのが 待ちきれない','花火は 待てないから 見ない',"can't wait to ＝ 「楽しみで 待ちきれない」。 うれしい 気もちの かたまり"],
 ['She was able to swim across the river.','彼女は 川を およいで わたる ことが できた','彼女は 川を およいで わたれる かも しれない','be able to ＝ can と 同じ 「〜できる」。 was able to で 「（実際に）できた」'],
];
/* うめる: [___ の 文, 日本語, 正解, まちがい, つまずき] */
const CF=[
 ["I'm ___ visit Kyoto next week.",'来週 京都に 行く つもり','going to','go to','「〜する つもり」は be going to。 am の 後ろだから going'],
 ['She ___ get up early tomorrow.','彼女は 明日 早起き しなきゃ','has to','have to','主語が she なので has to（he・she・it は has）'],
 ["You ___ pay. It's free.",'はらわなくて いいよ。 ただだから',"don't have to",'must not',"「しなくて いい」は don't have to。 must not は 「しては いけない」"],
 ['I ___ play the piano when I was a child.','子どもの ころ ピアノを ひいていた（今は ひかない）','used to','use to','「昔は 〜だった」は used to（d を わすれずに。 音は 「ユーストゥ」）'],
 ["I'd ___ to order, please.",'注文を したいのですが','like','liking',"I'd like to の かたまり。 would の 後ろは 原形 like"],
 ['Will you ___ come to the party?','パーティーに 来られる？','be able to','can','will can とは 言えない（助動詞は 2つ ならばない）→ will be able to'],
 ['Have you ever ___ to Okinawa?','沖縄に 行った こと ある？','been','gone','経験の 「行った ことが ある」は have been to。 have gone to は 「行って しまって 今 いない」'],
 ['How about ___ to the beach?','浜辺に 行くのは どう？','going','go','How about の 後ろは -ing（名詞の 形）'],
 ["I'm looking forward to ___ you.",'会えるのを 楽しみに している','seeing','see','この to は 「〜へ」の to → 後ろは -ing。 ネイティブでも まちがえやすい'],
 ['You ___ better hurry.','急いだ ほうが いいよ','had','have',"had better は 決まった 形（have better ✕）。 会話では You'd better"],
 ["We're ___ to meet at the station.",'駅で 会う ことに なっている','supposed','suppose','be supposed to の かたまり（d を わすれずに）'],
 ["I've been ___ for you for an hour.",'1時間 ずっと あなたを 待っている','waiting','wait','have been ＋ -ing で 「ずっと 〜している」'],
 ["___ don't we take a break?",'ちょっと 休まない？','Why','How',"Why don't we〜? ＝ 「〜しない？」（さそい）"],
 ["I can't wait ___ go to the beach.",'浜辺に 行くのが 待ちきれない','to','for',"can't wait to ＋ 動詞。 can't wait for の 後ろは 名詞（can't wait for summer）"],
 ['He is going to ___ a new bike.','彼は 新しい 自転車を 買う つもり','buy','buys','going to の to の 後ろは 原形'],
 ['I have to ___ my homework.','宿題を しなきゃ','do','doing','have to の to の 後ろも 原形'],
 ['The movie is about ___ start.','映画が いまにも はじまる','to','for','be about to ＝ 「まさに 〜する ところ」。 to ＋ 原形'],
 ['I would like ___ a cup of coffee.','コーヒーを 1ぱい いただきたいです','to have','having','would like to ＋ 原形。 like の 後ろでも -ing に しないよ'],
];
const T={
 /* 意味を とる（1語ずつ 訳すと わなに かかる） */
 chMean:()=>{const x=pick(CM);return {qen:x[0],ja:'',p:'この 意味は？',o:[x[1],x[2]],why:head(x[3]),mis:`1語ずつ 訳したかな。 ${x[3]}`,hint:'1語ずつ 訳さないで、 かたまりで 1つの 意味'}},
 /* かたまりを うめる */
 chFill:()=>{const x=pick(CF);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:head(x[4]),mis:x[4],hint:'かたまりの 形は 決まっている。 -s・-ing・d まで まるごと'}},
};

/* ================================================================ 🗣 縮め言葉
   早く 言うと 音が くっついて こう 聞こえる → それを そのまま 文字に した もの。 聞きとりに 大事。
   書くとき（テスト・ていねいな メール）は 元の 形で。 [縮め言葉, 元の 形, わな, 例文, 意味, つまずき, 聞かせない(1)] */
const SH=[
 ['gonna','going to','got to',"I'm gonna be late.",'おくれそう','gonna ＝ going to（〜する つもり・〜しそう）。 got to は gotta'],
 ['wanna','want to','going to','I wanna go home.','家に 帰りたい','wanna ＝ want to（〜したい）。 going to は gonna'],
 ['gotta','have got to','got a','I gotta go.','もう 行かなきゃ',"gotta ＝ (have) got to。 意味は have to と 同じ 「〜しなきゃ」。 I've got to → I gotta"],
 ['hafta','have to','have a','You hafta try this.','これ、 ためさなきゃ だめだよ','hafta ＝ have to。 to の 「トゥ」が 弱く なって 「ハフタ」'],
 ['gimme','give me','give him','Gimme a break.','かんべん してよ','gimme ＝ give me。 v と m が くっついて 「ギミ」'],
 ['lemme','let me','leave me','Lemme see.','ええと・ちょっと 見せて','lemme ＝ let me。 t が 消えて 「レミ」'],
 ['kinda','kind of','kind to',"I'm kinda tired.",'なんか ちょっと つかれた','kinda ＝ kind of（なんか・ちょっと）。 「やさしい」の kind じゃ ないよ'],
 ['sorta','sort of','sort out',"It's sorta weird.",'なんか へんだね','sorta ＝ sort of（なんとなく）。 kinda の なかま'],
 ['dunno',"don't know",'do now','I dunno.','わかんない',"dunno ＝ (I) don't know。 「ダノウ」と 一気に 言う"],
 ['ya','you','yeah','See ya!','またね！','ya ＝ you。 yeah（うん）とは べつ。 Love ya! Thank ya!'],
 ['gotcha','got you','go catch','Gotcha!','わかった！・つかまえた！','gotcha ＝ (I\'ve) got you。 t と y が くっついて 「チャ」'],
 ['outta','out of','out to','Get outta here!','うそでしょ！・出て いけ！','outta ＝ out of。 of が 弱く なって 「ア」'],
 ['lotta','lot of','lot to',"That's a lotta fish!",'すごい 数の 魚だね！','lotta ＝ lot of（たくさんの）。 of が 「ア」に'],
 ["'cause",'because','of course',"I'm happy 'cause it's Friday.",'金曜日だから うれしい',"'cause ＝ because（だって・〜だから）。 be が 落ちて 「カズ」"],
 ["c'mon",'come on','come in',"C'mon, let's go!",'ほら、 行こう！',"c'mon ＝ come on（ほら・さあ）。 come in は 「入って」"],
 ['whatcha','what are you','what do you','Whatcha doing?','何してるの？','whatcha ＝ what are you（doing が 後ろに ある から are）。 t と y が くっついて 「チャ」'],
 ['shoulda','should have','should of','I shoulda known.','気づくべき だったなあ','shoulda の a は have。 should of は まちがい（ネイティブも 書きがち）。 coulda・woulda も 同じ'],
 ['tryna','trying to','try and',"I'm tryna sleep.",'ねようと してるんだけど','tryna ＝ trying to（〜しようと している）',1],
 ['didja','did you','do you','Didja see that?','今の 見た？','didja ＝ did you。 d と y が くっついて 「ジャ」',1],
 ["ain't","isn't",'is',"It ain't easy.",'かんたんじゃ ないよ',"ain't は isn't・am not・don't have などの かわりの 否定。 かなり くだけた 言い方"],
 ["y'all",'you all','yes all',"Thank y'all!",'みんな ありがとう！',"y'all ＝ you all（あなたたち みんな）。 アメリカ南部で よく 聞く"],
];
/* ' で ちぢめる ふつうの 短縮形（I'm・don't）は 書いても OK。 わなが ある もの: [短縮形, 元の 形, わな, 例文, 意味, つまずき] */
const SO=[
 ["won't",'will not','want not',"She won't come.",'彼女は 来ない',"won't ＝ will not。 want（ほしい）とは べつ。 音も 「ウォウント」と 「ウォント」で ちがう"],
 ["I'd",'I would','I had',"I'd like some water.",'お水を ください',"I'd の 後ろが like（原形）なら I would。 I'd better の ときは I had"],
 ["you'd",'you had','you would',"You'd better hurry.",'急いだ ほうが いいよ',"better が 後ろに あるので you had（had better）"],
 ["it's",'it has','it is',"It's been fun.",'楽しかったよ（今まで ずっと）',"後ろが been（過去分詞）なので it has。 it's ＝ it is とは かぎらない"],
 ["he's",'he is','he has',"He's my brother.",'彼は 兄だよ',"後ろが 名詞 なので he is。 He's got〜・He's been〜 なら he has"],
 ["can't",'cannot','can',"I can't swim.",'およげない',"can't ＝ cannot（1語で 書く）。 音は 「キャント」。 can と 聞きまちがえやすい"],
];
/* 書いても OK？: [文, 会話だけ?(1), 元の 形] */
const WR=[
 ["I'm gonna call you later.",1,'going to'],["I wanna see that movie.",1,'want to'],["I gotta go.",1,'have got to'],["I dunno.",1,"don't know"],
 ["I'm kinda busy today.",1,'kind of'],["Lemme help you.",1,'let me'],["Gimme that.",1,'give me'],["It ain't fair.",1,"isn't"],["See ya tomorrow!",1,'you'],
 ["I'm hungry.",0,'I am'],["I don't know.",0,'do not'],["It's raining.",0,'It is'],["I'd like some tea.",0,'I would'],["We'll be there.",0,'We will'],
 ["I can't swim.",0,'cannot'],["You're right.",0,'You are'],["I've finished.",0,'I have'],["She won't come.",0,'will not'],["That's great!",0,'That is'],
];
const OK_W='✍️ 書いても OK',ONLY_T='🗣 会話・歌だけ（書くときは 元の 形）';
Object.assign(T,{
 /* 見て 元の 形を えらぶ */
 shRead:()=>{const all=SH.concat(SO),x=pick(all),so=SO.includes(x);
   return {qen:x[3],ja:x[4],p:`「${x[0]}」の 元の 形は？`,o:[x[1],x[2]],sayEn:x[3],why:`${x[0]} ＝ ${x[1]}`,mis:x[5],hint:so?'すぐ 後ろの ことばを 見てね（原形？ 過去分詞？ 名詞？）':'声に 出して 早く 言ってみて。 どの 音が くっついた？'}},
 /* 🔊 聞いて 元の 形の 文を えらぶ（文字は かくす） */
 shHear:()=>{if(window.BEACH&&BEACH.S&&!BEACH.S.sound)return T.shRead();const x=pick(SH.filter(x=>!x[6]));const full=x[3].replace(new RegExp(x[0].replace(/'/g,"'?"),'i'),m=>m[0]===m[0].toUpperCase()&&m[0]!=="'"?x[1][0].toUpperCase()+x[1].slice(1):x[1]),
   bad=x[3].replace(new RegExp(x[0].replace(/'/g,"'?"),'i'),m=>m[0]===m[0].toUpperCase()&&m[0]!=="'"?x[2][0].toUpperCase()+x[2].slice(1):x[2]);
   return {au:x[3],ja:x[4],p:'聞こえた 文を 元の 形で 書くと？',o:[full,bad],rv:`🔊 ${x[3]}`,sayEn:x[3],why:`${x[0]} ＝ ${x[1]}`,mis:x[5],hint:'くっついた 音を ほどいて みて。 🔊 で もう一回 聞けるよ'}},
 /* 書いても いい？ */
 shWrite:()=>{const x=pick(WR),t=x[1];
   return {qen:x[0],ja:'',p:'テストや ていねいな 文で、 この 書き方は？',o:t?[ONLY_T,OK_W]:[OK_W,ONLY_T],sayEn:x[0],
     why:t?`音を そのまま 文字に した 縮め言葉。 書くときは ${x[2]}`:`' で ちぢめた ふつうの 短縮形（${x[2]}）。 書いても OK`,
     mis:t?`聞く・歌う ぶんには OK だけど、 テストや ていねいな メールでは ${x[2]} と 書こう（友だちとの チャットなら つかう 人も 多いよ）`:`${(x[0].match(/[A-Za-z]+'[a-z]+/)||[x[0]])[0]} は ' で 正しく ちぢめた 形（${x[2]}）。 書いても OK。 とても かたい 書類では 元の 形に する ことも ある`,
     hint:"' で ちぢめた ふつうの 形？ それとも 音を そのまま 文字に した 形？"}},
});

/* ================================================================ 名前・くわしく・カテゴリー */
const KN={chMean:'かたまりの 意味',chFill:'かたまりの 形',shRead:'縮め言葉 → 元の 形',shHear:'🔊 縮め言葉の 聞きとり',shWrite:'書いても いい？'};
const D_CH={t:'決まった かたまり: 1語ずつ 訳さない',b:'日本語は 「〜する <b>つもり</b>」「〜し<b>なきゃ</b>」「〜した <b>ことが ある</b>」と 文の おしりで 気もちを 足すよね。 英語は そこを <b>何語かの かたまり</b>で 言うの（be going to・have to・have been to）。 かたまりの 中の 1語ずつを 訳すと、 going（行く）・have（もつ）・about（だいたい）みたいに へんな 意味に なる。 だから <b>かたまりの まま 1つの 意味</b>で 覚えよう。 to の 後ろは ほとんど <b>原形</b>、 How about・look forward to の 後ろは <b>-ing</b>',
  ok:["I'm going to visit Kyoto.",'I have to go now.','I used to live in Osaka.',"I'd like to order, please.",'Have you ever been to Kyoto?','How about going to the beach?'],ng:['I am go to visit Kyoto.','She have to get up early.','Will you can come?','How about go to the beach?'],tip:"don't have to（しなくて いい）と must not（しては いけない）は 正反対。 ここが いちばんの ひっかけ"};
const D_SH={t:'縮め言葉: 音が くっついた 形',b:'英語は 早く 言うと <b>音と 音が くっついて 弱く なる</b>の。 going to → 「ゴナ」、 want to → 「ワナ」、 let me → 「レミ」。 それを そのまま 文字に したのが <b>gonna・wanna・lemme</b>。 日本語の 「〜して いる」→「〜してる」、 「〜では ない」→「〜じゃ ない」と 同じ ことだよ。 映画・歌・会話の 聞きとりには すごく 大事。 でも <b>書くとき（テスト・ていねいな メール）は 元の 形</b>で。 I\'m・don\'t みたいに <b>\' で ちぢめる ふつうの 短縮形</b>は 書いても OK',
  ok:["I'm gonna be late.","I'm going to be late.",'I wanna go home.','Lemme see.',"I dunno.","I gotta go."],ng:['I should of known.（→ should have）',"I'm gonna to go.（gonna に to は もう 入ってる）"],tip:"I'd は I would の ときも I had の ときも ある。 後ろが 原形なら would、 better・過去分詞なら had"};
const DET={chMean:D_CH,chFill:D_CH,shRead:D_SH,shHear:D_SH,shWrite:D_SH};
const CATS=[
 {id:'chunk',ico:'🧱',t:'決まった かたまり',sub:'be going to ・ have to ・ would like to',ks:['chMean','chFill'],n:20,g:'ch',nw:1,hint:'1語ずつ 訳さないで、 かたまりで 1つの 意味',
  les:{jp:['「〜する つもり」「〜しなきゃ」と おしりで 気もちを 足す','何語かの かたまりで 1つの 意味。 1語ずつ 訳すと へんに なる'],
   p:['🧱 <b>be going to</b>＝ 〜する つもり ／ <b>have to</b>＝ 〜しなきゃ（<b>don\'t have to</b>＝ しなくて いい）','⏳ <b>used to</b>＝ 昔は 〜だった ／ <b>have been to</b>＝ 行った ことが ある ／ <b>have been -ing</b>＝ ずっと 〜している','🎩 <b>would like to</b>＝ 〜したいです ／ <b>How about -ing?</b>＝ 〜は どう？ ／ <b>had better</b>＝ 〜した ほうが いい','🔗 かたまりの to の 後ろは <b>原形</b>。 How about・look forward to の 後ろは <b>-ing</b>'],
   ex:[["I'm going to visit Kyoto.",'京都に 行く つもり'],["You don't have to come.",'来なくて いいよ'],['Have you ever been to Kyoto?','京都に 行った こと ある？']]}},
 {id:'short',ico:'🗣',t:'縮め言葉',sub:'gonna ・ wanna ・ gotta ・ lemme',ks:['shRead','shHear','shWrite'],n:20,g:'ch',nw:1,hint:'くっついた 音を ほどくと 元の 形',
  les:{jp:['「〜している」→「〜してる」と 会話で ちぢめる','早く 言うと 音が くっつく。 それを そのまま 文字に した もの'],
   p:['🗣 <b>gonna</b>＝ going to ／ <b>wanna</b>＝ want to ／ <b>gotta</b>＝ (have) got to ／ <b>hafta</b>＝ have to','👂 <b>gimme</b>＝ give me ／ <b>lemme</b>＝ let me ／ <b>kinda</b>＝ kind of ／ <b>dunno</b>＝ don\'t know ／ <b>ya</b>＝ you','✍️ 書くとき（テスト・ていねいな メール）は <b>元の 形</b>。 I\'m・don\'t の ような <b>\' の 短縮形</b>は 書いても OK','🔎 I\'d は 後ろが 原形なら <b>I would</b>、 better なら <b>I had</b>'],
   ex:[["I'm gonna be late.",'おくれそう（going to）'],['I wanna go home.','家に 帰りたい（want to）'],['Lemme see.','ええと（let me）']]}},
];
window.SKCH={T,KN,DET,CATS};
})();
