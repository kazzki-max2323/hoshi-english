/* 🏃 動詞を とことん（🧩型の練習の カテゴリー 7つ。 game/shikumi-drill.js が まぜて つかう）
   12/12 ユーザー「動詞を 漏れなく、 徹底的に やる 授業 できる？ 型も 追加して」→ 授業「🏃動詞を とことん」（game/unit-verb.js）と セット
   今まで ある 🚦動詞チェック・do・be・様子？動詞？・動詞の 形 と かぶらない ところ:
     🌀 不規則動詞と つづり ／ 🧭 進行形に しない 動詞 ／ 🎯 自動詞・他動詞（ペア・目的語 2つ） ／ 🔗 to？ -ing？
     🎭 させる・見る・聞く ／ ⚖️ 使い分け ／ 🧩 句動詞
   1問 = drill-jp.js と 同じ 形 {ja, s(___ の 文) か p(問い), o:[正解, まちがい], why, mis, hint}
   DET の u・ch = 💡くわしく と 🤔教えて で 見せる 授業（動詞を とことん の 何時間目） */
(()=>{
const pick=a=>a[Math.random()*a.length|0];
const cap=s=>s[0].toUpperCase()+s.slice(1);

/* ================================================================ 🌀 不規則動詞と つづり */
/* [原形, 過去形, 過去分詞, 過去の 文, 日本語, 過去分詞の 文, 日本語] */
const IRR=[
 ['go','went','gone','I ___ to the beach yesterday.','きのう 浜辺へ 行った','She has ___ home.','彼女は 家に 帰って しまった'],
 ['eat','ate','eaten','We ___ curry for lunch.','お昼に カレーを 食べた','Have you ___ breakfast yet?','もう 朝ごはん 食べた？'],
 ['see','saw','seen','I ___ a dolphin last summer.','去年の 夏 イルカを 見た','I have never ___ snow.','雪を 見た ことが ない'],
 ['take','took','taken','He ___ a lot of photos.','彼は 写真を たくさん とった','This photo was ___ in Hawaii.','この 写真は ハワイで とられた'],
 ['write','wrote','written','She ___ me a long letter.','彼女は 長い 手紙を くれた','The menu is ___ in English.','メニューは 英語で 書かれている'],
 ['speak','spoke','spoken','He ___ to me in French.','彼は フランス語で 話しかけてきた','English is ___ all over the world.','英語は 世界中で 話されている'],
 ['give','gave','given','Mina ___ me a hint.','ミナ先生が ヒントを くれた','He was ___ a prize.','彼は 賞を もらった'],
 ['know','knew','known','I ___ it!','やっぱり（わかってた）！','I have ___ her for ten years.','彼女とは 10年来の 知り合い'],
 ['break','broke','broken','Who ___ the window?','だれが まどを わったの？','The window is ___.','まどが われている'],
 ['forget','forgot','forgotten','I ___ my umbrella.','かさを わすれた',"I've ___ his name.",'彼の 名前を わすれちゃった'],
 ['buy','bought','bought','I ___ a new shirt.','新しい シャツを 買った',"I've just ___ a ticket.",'ちょうど チケットを 買った ところ'],
 ['think','thought','thought','I ___ you were busy.','いそがしいと 思ってた',"I've ___ about it a lot.",'それに ついて たくさん 考えた'],
 ['teach','taught','taught','She ___ me how to swim.','彼女が およぎ方を 教えて くれた','English is ___ in every school.','英語は どの 学校でも 教えられている'],
 ['catch','caught','caught','I ___ a big fish!','大きな 魚を つった！','The thief was ___.','どろぼうが つかまった'],
 ['bring','brought','brought','He ___ some snacks.','彼は おかしを 持ってきた',"I've ___ you a present.",'プレゼントを 持ってきたよ'],
 ['find','found','found','I ___ a shell on the beach.','浜辺で 貝がらを 見つけた','Have you ___ your keys?','かぎ 見つかった？'],
 ['tell','told','told','She ___ me a secret.','彼女は ひみつを 教えて くれた',"I've ___ you many times!",'何度も 言ったでしょ！'],
 ['leave','left','left','The train ___ at nine.','電車は 9時に 出た','He has already ___.','彼は もう 出発した'],
 ['feel','felt','felt','I ___ so happy.','すごく しあわせな 気もちだった',"I've never ___ so tired.",'こんなに つかれたのは はじめて'],
 ['make','made','made','Mom ___ a cake for me.','母が ケーキを 作って くれた','This bag is ___ in Italy.','この かばんは イタリア製'],
 ['sleep','slept','slept','I ___ for ten hours.','10時間 ねた',"I haven't ___ well.",'よく ねむれていない'],
 ['lose','lost','lost','I ___ my wallet.','さいふを なくした',"I've ___ my key.",'かぎを なくしちゃった'],
 ['come','came','come','She ___ to Japan in 2020.','彼女は 2020年に 日本に 来た','Spring has ___.','春が 来た'],
 ['become','became','become','He ___ a doctor.','彼は 医者に なった','She has ___ famous.','彼女は 有名に なった'],
 ['run','ran','run','I ___ to the station.','駅まで 走った',"I've ___ ten kilometers today.",'きょうは 10キロ 走った'],
 ['swim','swam','swum','We ___ in the sea.','海で およいだ',"I've never ___ in a river.",'川で およいだ ことは ない'],
 ['drink','drank','drunk','He ___ a lot of water.','彼は 水を たくさん 飲んだ','Have you ever ___ coconut juice?','ココナッツジュース 飲んだ こと ある？'],
 ['sing','sang','sung','We ___ together.','いっしょに 歌った','This song is ___ all over Japan.','この 歌は 日本中で 歌われている'],
 ['begin','began','begun','The show ___ at seven.','ショーは 7時に はじまった','The rain has ___.','雨が ふりだした'],
 ['fly','flew','flown','A bird ___ over the sea.','鳥が 海の 上を 飛んだ',"I've never ___ in a helicopter.",'ヘリコプターに 乗った ことは ない'],
 ['wear','wore','worn','She ___ a white dress.','彼女は 白い ドレスを 着ていた',"I've never ___ a kimono.",'着物を 着た ことは ない'],
 ['cut','cut','cut','Ouch! I ___ my finger.','いたっ！ 指を 切っちゃった','Have you ___ your hair?','髪 切った？'],
 ['put','put','put','I ___ the book on the desk.','つくえに 本を 置いた','Where have you ___ my phone?','わたしの スマホ どこに 置いたの？'],
 ['read','read','read','I ___ the book last week.','先週 その 本を 読んだ','Have you ___ this manga?','この まんが 読んだ？'],
 ['hit','hit','hit','The ball ___ the window.','ボールが まどに 当たった','He was ___ by a ball.','彼は ボールに 当たった'],
];
/* まちがいの -ed（規則動詞みたいに した 形） */
const reg=v=>/e$/.test(v)?v+'d':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ied':v+'ed';
const GRP=x=>x[0]===x[1]&&x[1]===x[2]?'A – A – A（ぜんぶ 同じ）':x[1]===x[2]?'A – B – B（過去 ＝ 過去分詞）':x[0]===x[2]?'A – B – A（原形 ＝ 過去分詞）':'A – B – C（ぜんぶ ちがう）';
/* つづり: [原形, 正しい 形, 文, 日本語, まちがい, つまずき] */
const SP=[
 ['watch','watches','She ___ TV every night.','彼女は 毎晩 テレビを 見る','watchs','ch で おわる → -es'],
 ['go','goes','He ___ to bed at ten.','彼は 10時に ねる','gos','o で おわる → -es'],
 ['study','studies','Ken ___ hard.','ケンは よく 勉強する','studys','子音 ＋ y → y を i に して -es'],
 ['play','plays','My sister ___ the piano.','妹は ピアノを ひく','plaies','母音 ＋ y は そのまま -s'],
 ['fix','fixes','Dad ___ everything.','父は なんでも なおして くれる','fixs','x で おわる → -es'],
 ['wash','washes','She ___ her hair every day.','彼女は 毎日 髪を あらう','washs','sh で おわる → -es'],
 ['have','has','He ___ two cats.','彼は ねこを 2ひき かっている','haves','have の -s 形は has（とくべつ）'],
 ['try','tries','She always ___ her best.','彼女は いつも ベストを つくす','trys','子音 ＋ y → -ies'],
 ['stop','stopped','The bus ___ suddenly.','バスが 急に 止まった','stoped','短い 母音 ＋ 子音 1つ → 子音を 重ねて -ed'],
 ['plan','planned','We ___ a trip.','旅行を 計画した','planed','n を 重ねる（planed は 「かんなで けずった」）'],
 ['study','studied','I ___ for three hours.','3時間 勉強した','studyed','子音 ＋ y → -ied'],
 ['play','played','We ___ soccer.','サッカーを した','plaied','母音 ＋ y は そのまま -ed'],
 ['like','liked','I ___ the movie.','その 映画、 気に 入った','likeed','e で おわる → d だけ'],
 ['cry','cried','The baby ___ all night.','赤ちゃんが 一晩じゅう ないた','cryed','子音 ＋ y → -ied'],
 ['drop','dropped','I ___ my phone.','スマホを 落とした','droped','短い 母音 ＋ 子音 1つ → 重ねる'],
 ['visit','visited','We ___ Kyoto.','京都を おとずれた','visitted','visit は 前を 強く 読む（VI-sit）ので 重ねない'],
 ['enjoy','enjoyed','I ___ the party.','パーティーを 楽しんだ','enjoied','母音 ＋ y は そのまま -ed'],
 ['hope','hoped','I ___ you would come.','来て くれたら いいなと 思ってた','hopped','hopped は hop（はねる）の 過去形。 hope は e に d だけ'],
 ['swim','swimming','They are ___ in the pool.','プールで およいでいる','swiming','短い 母音 ＋ 子音 1つ → 重ねて -ing'],
 ['run','running','He is ___ in the park.','彼は 公園を 走っている','runing','短い 母音 ＋ 子音 1つ → 重ねる'],
 ['make','making','She is ___ a cake.','彼女は ケーキを 作っている','makeing','e で おわる → e を とって -ing'],
 ['write','writing','I am ___ a letter.','手紙を 書いている','writting','e を とって -ing。 write の i は 長い 音なので t は 重ねない'],
 ['lie','lying','He is ___ on the sand.','彼は 砂の 上で ねそべっている','lieing','ie → y に して -ing'],
 ['die','dying','The flowers are ___.','花が かれかけている','dieing','ie → y に して -ing'],
 ['study','studying','I am ___ English.','英語を 勉強している','studing','-ing の ときは y を そのまま のこす'],
 ['sit','sitting','She is ___ on the bench.','彼女は ベンチに すわっている','siting','短い 母音 ＋ 子音 1つ → 重ねる'],
 ['begin','beginning','The movie is ___.','映画が はじまるよ','begining','begin は 後ろを 強く 読む（be-GIN）ので 重ねる'],
];
const T={
 irrPast:()=>{const x=pick(IRR),bad=x[2]!==x[1]&&Math.random()<.5?x[2]:reg(x[0]);
   return {s:x[3],ja:x[4],o:[x[1],bad],why:`${x[0]} – ${x[1]} – ${x[2]}`,
     mis:bad===x[2]?`${bad} は 過去分詞（have・be の あとで 使う 形）。 ひとりで 「〜した」は 過去形 ${x[1]}`:`${x[0]} は 不規則動詞。 -ed には ならないよ（${GRP(x)}）`,hint:'過去の 文。 不規則動詞の 過去形は？'}},
 irrPP:()=>{const x=pick(IRR),bad=x[1]!==x[2]?x[1]:reg(x[0]);
   return {s:x[5],ja:x[6],o:[x[2],bad],why:`${x[0]} – ${x[1]} – ${x[2]}`,
     mis:bad===x[1]?`${bad} は 過去形。 have・be の あとは 過去分詞 ${x[2]}（${GRP(x)}）`:`${x[0]} は 不規則動詞（${GRP(x)}）`,hint:'have・be の あと → 過去分詞'}},
 spell:()=>{const x=pick(SP);return {s:x[2],ja:x[3],o:[x[1],x[4]],why:`${x[0]} → ${x[1]}`,mis:x[5],hint:'さいごの 文字を 見て。 y？ e？ 短い 母音 ＋ 子音？'}},
};

/* ================================================================ 🧭 進行形に しない 動詞 */
/* [文, 日本語, 正解, まちがい, つまずき] */
const STN=[
 ['___ the answer.','答えを 知っている','I know',"I'm knowing",'know（知っている）は 頭の 中の 状態 → -ing に しない'],
 ['___ a new bike.','新しい 自転車が ほしい','I want',"I'm wanting",'want は 気もちの 状態'],
 ['___ two brothers.','彼女には 兄弟が 2人 いる','She has','She is having','「いる・もっている」の have は 状態'],
 ['___ what you mean.','言いたい こと、 わかるよ','I understand',"I'm understanding",'understand は 頭の 中の 状態'],
 ['This car ___ to my father.','この 車は 父の ものだ','belongs','is belonging','belong（〜の ものだ）は 状態'],
 ['This bag ___ 3,000 yen.','この バッグは 3000円 する','costs','is costing','cost は 状態'],
 ['She ___ her mother.','彼女は お母さんに 似ている','resembles','is resembling','resemble（似ている）は 状態。 日本語の 「〜ている」に つられない'],
 ['___ his name.','彼の 名前を 覚えている','I remember',"I'm remembering",'remember（覚えている）は 状態'],
 ['___ you are right.','あなたが 正しいと 思う','I think',"I'm thinking",'「（意見として）思う」の think は 状態'],
 ['This soup ___ great.','この スープ、 すごく おいしい','tastes','is tasting','「〜な 味が する」の taste は 状態'],
 ['___ cats.','ねこが 好き','I like',"I'm liking",'like は 気もちの 状態'],
 ['___ a strange sound.','へんな 音が 聞こえる','I hear',"I'm hearing",'hear（聞こえる）は 自然に 入ってくる 感覚 → 状態'],
 ['___ more time.','もっと 時間が 必要だ','We need',"We're needing",'need は 状態'],
 ['___ in ghosts?','おばけを 信じる？','Do you believe','Are you believing','believe は 頭の 中の 状態'],
 ['What ___ this word ___?','この 単語は どういう 意味？','does / mean','is / meaning','mean（意味する）は 状態',1],
 ['This box ___ old letters.','この 箱には 古い 手紙が 入っている','contains','is containing','contain（ふくむ）は 状態'],
];
const STY=[
 ['___ lunch now.','今 お昼を 食べている',"We're having",'We have','この have は 「食べる」→ 動き。 今 している 最中は -ing'],
 ['___ about the trip.','旅行の ことを 考えている ところ',"I'm thinking",'I think','「考えている 最中」の think は 動き'],
 ['Look! The chef ___ the soup.','見て！ シェフが スープを 味見してる','is tasting','tastes','「味見する」の taste は 動き'],
 ['___ a great time in Okinawa.','沖縄で すごく 楽しく すごしている',"We're having",'We have','have a good time（すごす）は 動き'],
 ['___ my friend tonight.','今夜 友だちと 会う 予定','I\'m seeing','I see','「（人に）会う」の see は 予定の -ing に できる'],
 ['Be quiet. ___ to the radio.','しずかに。 ラジオを 聞いてるの',"I'm listening",'I listen','listen（耳を かたむける）は 動き'],
 ['Why ___ at me?','なんで わたしを 見てるの？','are you looking','do you look','look at（目を 向ける）は 動き。 今 している 最中は -ing'],
 ['___ dinner. Come and eat!','夕ごはん 作ってるよ。 食べに おいで！',"I'm making",'I make','make は 動き。 今の 最中は -ing'],
 ['The baby ___ now.','赤ちゃんは 今 ねている','is sleeping','sleeps','sleep（ねむる）は 動き → 今は -ing'],
 ['She ___ her friend in the hospital.','彼女は 入院中の 友だちを たずねている ところ','is visiting','visits','visit は 動き'],
];
const fillS=(s,a)=>{const p=a.split(' / ');let i=0;return s.replace(/___/g,()=>p[i++]||'')};
Object.assign(T,{
 stNo:()=>{const x=pick(STN);if(x[5])return {ja:x[1],p:'正しい 文は？',o:[fillS(x[0],x[2]),fillS(x[0],x[3])],why:'状態の 動詞は そのまま',mis:x[4],hint:'動き？ 状態？ 状態なら -ing に しない'};
   return {s:x[0],ja:x[1],o:[x[2],x[3]],why:'状態の 動詞は そのまま',mis:x[4],hint:'動き？ 状態？ 状態なら -ing に しない'}},
 stYes:()=>{const x=pick(STY);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:'動きの 意味なら -ing',mis:x[4],hint:'今 している 最中の 動き？ それとも ずっと そうの 状態？'}},
});

/* ================================================================ 🎯 自動詞・他動詞 */
/* 前置詞なしの 他動詞: [文, 日本語, 正解, まちがい, つまずき] */
const TRO=[
 ['She married ___ last year.','彼女は 去年 トムと 結婚した','Tom','with Tom','marry は 「〜と」でも 前置詞なし（get married to なら to）'],
 ["Let's discuss ___.",'その 計画に ついて 話し合おう','the plan','about the plan','discuss ＝ 〜について 話し合う。 about は もう 中に 入っている'],
 ['We reached ___ at noon.','正午に 頂上に 着いた','the top','to the top','reach の すぐ後ろに 場所'],
 ['He entered ___.','彼は 部屋に 入った','the room','into the room','enter ＝ 〜に 入る（into は いらない）'],
 ['Please answer ___.','わたしの 質問に 答えて','my question','to my question','動詞の answer は 前置詞なし（名詞なら the answer to〜）'],
 ['She resembles ___.','彼女は お父さんに 似ている','her father','to her father','resemble ＝ 〜に 似ている'],
 ['The ship approached ___.','船が 島に 近づいた','the island','to the island','approach ＝ 〜に 近づく'],
 ['We visited ___ last summer.','去年の 夏 沖縄を おとずれた','Okinawa','to Okinawa','visit の すぐ後ろに 場所（go to と まぜない）'],
 ['I contacted ___ by email.','メールで 彼女に 連絡した','her','to her','contact ＝ 〜に 連絡する'],
 ['Did you attend ___?','会議に 出た？','the meeting','to the meeting','attend ＝ 〜に 出席する'],
 ['Can I join ___?','いっしょに 入っても いい？','you','with you','join ＝ 〜に 加わる'],
 ['Please call ___ tonight.','今夜 わたしに 電話して','me','to me','call ＝ 〜に 電話する'],
];
/* 前置詞が いる 自動詞: [正しい 文, まちがい, 日本語, つまずき] */
const TRP=[
 ['I listened to music.','I listened music.','音楽を 聞いた','listen は 目的語を とれない → listen to'],
 ["I'm waiting for the bus.","I'm waiting the bus.",'バスを 待っている','wait for 〜 ＝ 〜を 待つ'],
 ['We arrived at the station.','We arrived the station.','駅に 着いた','arrive at（場所）・ arrive in（町・国）'],
 ['Look at the moon!','Look the moon!','月を 見て！','look at 〜 ＝ 〜に 目を 向ける'],
 ["Let's talk about the plan.","Let's talk the plan.",'計画に ついて 話そう','talk about 〜（discuss なら about なし）'],
 ['Please reply to my email.','Please reply my email.','メールに 返事して','reply to 〜'],
 ['He apologized to me.','He apologized me.','彼は わたしに あやまった','apologize to 人'],
 ['I agree with you.','I agree you.','あなたに 賛成','agree with 人'],
 ["I'm looking for my key.","I'm looking my key.",'かぎを さがしている','look for 〜 ＝ 〜を さがす'],
 ['Something happened to him.','Something happened him.','彼に 何かが 起きた','happen は 自動詞。 to 人'],
 ['I got to the station at six.','I got the station at six.','6時に 駅に 着いた','「着く」の get は get to 場所'],
 ['She complained about the noise.','She complained the noise.','彼女は 音に 文句を 言った','complain about 〜'],
];
/* ペア: [文, 日本語, 正解, まちがい, つまずき] */
const PAIR=[
 ['I ___ down on the sofa.','ソファに 横に なった','lay','laid','lie（横に なる）の 過去形は lay。 laid は lay（置く）の 過去形'],
 ['She ___ the baby on the bed.','赤ちゃんを ベッドに 寝かせた','laid','lay','「〜を 横に 置く」は lay → 過去形 laid'],
 ["Don't ___ on the wet grass.",'ぬれた 芝生に ねころばないで','lie','lay','自分が 横に なる → lie（自動詞）'],
 ['Our hens ___ eggs every day.','うちの にわとりは 毎日 たまごを うむ','lay','lie','たまごを（〜を）うむ → lay'],
 ['The sun ___ in the east.','太陽は 東から のぼる','rises','raises','自分で 上がる → rise'],
 ['___ your hand if you know.','わかったら 手を 上げて','Raise','Rise','手を（〜を）上げる → raise'],
 ['Prices have ___ a lot.','値段が すごく 上がった','risen','raised','自分で 上がる → rise – rose – risen'],
 ['They ___ money for the school.','学校の ために お金を 集めた','raised','rose','raise money ＝ お金を 集める（〜を）'],
 ['Please ___ down.','すわって ください','sit','set','自分が すわる → sit'],
 ['She ___ the table for dinner.','夕食の テーブルを ととのえた','set','sat','set the table（〜を）→ set'],
 ['Tears ___ in her eyes.','彼女の 目に なみだが こみあげた','rose','raised','なみだが 自分で 上がってくる → rise の 過去形 rose'],
];
/* 目的語 2つ（to か for）: [文, 日本語, 正解, まちがい, つまずき] */
const SVO=[
 ['I gave a present ___ her.','彼女に プレゼントを あげた','to','for','give は 相手に とどく → to'],
 ['He bought a ring ___ her.','彼は 彼女に 指輪を 買った','for','to','buy は 相手の ために → for'],
 ['She showed the photo ___ me.','彼女は わたしに 写真を 見せた','to','for','show → to'],
 ['Mom made a cake ___ us.','母が ケーキを 作って くれた','for','to','make → for'],
 ['I sent a letter ___ my friend.','友だちに 手紙を 送った','to','for','send → to'],
 ['Can you get a drink ___ me?','飲みもの とって きて くれる？','for','to','get（とってくる）→ for'],
 ['He told the story ___ the kids.','彼は 子どもたちに その 話を した','to','for','tell → to'],
 ['Dad cooked dinner ___ me.','父が 夕食を 作って くれた','for','to','cook → for'],
 ['She lent her bike ___ me.','彼女は わたしに 自転車を 貸して くれた','to','for','lend → to（相手に とどく）'],
 ['Could you explain it ___ me?','わたしに 説明して いただけますか','to','for','explain は 目的語 2つ ✕。 explain 物 to 人'],
];
Object.assign(T,{
 trObj:()=>{const x=pick(TRO);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:'他動詞は すぐ後ろに 目的語',mis:x[4],hint:'日本語の 「と・に」に つられないで。 この 動詞、 そのまま 目的語を とれる？'}},
 trPrep:()=>{const x=pick(TRP);return {ja:x[2],p:'正しい 文は？',o:[x[0],x[1]],why:'自動詞は 前置詞で つなぐ',mis:x[3],hint:'この 動詞、 そのまま 「〜を」を とれる？ とれないなら 前置詞'}},
 pair:()=>{const x=pick(PAIR);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:'自分が 動く → 自動詞、 何かを 動かす → 他動詞',mis:x[4],hint:'後ろに 「〜を」が ある？ あれば lay・raise・set'}},
 svoo:()=>{const x=pick(SVO);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:'とどく 動詞は to、 ために する 動詞は for',mis:x[4],hint:'相手に とどく？ 相手の ために する？'}},
});

/* ================================================================ 🔗 to？ -ing？ */
/* [文, 日本語, 正解, まちがい, つまずき] */
const AFT=[
 ['I enjoyed ___ with you.','あなたと 話せて 楽しかった','talking','to talk','enjoy の 後ろは -ing'],
 ['I want ___ Okinawa someday.','いつか 沖縄に 行きたい','to visit','visiting','want の 後ろは to（これから）'],
 ['Have you finished ___ the report?','レポート 書きおわった？','writing','to write','finish の 後ろは -ing'],
 ['She decided ___ abroad.','彼女は 留学すると 決めた','to study','studying','decide の 後ろは to'],
 ['Do you mind ___ the window?','まどを 開けて いただけますか','opening','to open','mind の 後ろは -ing'],
 ['He gave up ___.','彼は たばこを やめた','smoking','to smoke','give up の 後ろは -ing'],
 ['I hope ___ you again.','また 会えると いいな','to see','seeing','hope の 後ろは to'],
 ['We plan ___ a party.','パーティーを 開く 予定','to have','having','plan の 後ろは to'],
 ['She practices ___ the piano every day.','彼女は 毎日 ピアノを 練習する','playing','to play','practice の 後ろは -ing'],
 ['Try to avoid ___ too much sugar.','さとうの とりすぎを さけてね','eating','to eat','avoid の 後ろは -ing'],
 ['He promised ___ on time.','彼は 時間どおりに 来ると 約束した','to come','coming','promise の 後ろは to'],
 ['Keep ___! You are almost there!','走りつづけて！ もう すぐだよ！','running','to run','keep の 後ろは -ing（〜しつづける）'],
 ['I need ___ some milk.','牛乳を 買わなきゃ','to buy','buying','need の 後ろは to'],
 ['She refused ___ the money.','彼女は その お金を 受けとるのを ことわった','to take','taking','refuse の 後ろは to'],
 ["I'm learning ___.",'料理を 習っている','to cook','cooking','learn の 後ろは to'],
 ['Thank you for ___ me.','手伝って くれて ありがとう','helping','to help','前置詞（for）の 後ろは -ing'],
 ["I'm good at ___.",'およぐのが とくい','swimming','to swim','前置詞（at）の 後ろは -ing'],
 ['He suggested ___ a taxi.','彼は タクシーに 乗ろうと 言った','taking','to take','suggest の 後ろは -ing'],
];
/* 両方 OK だけど 意味が かわる */
const AFB=[
 ['Remember ___ the door.','わすれずに ドアの かぎを かけてね','to lock','locking','remember to ＝ わすれずに 〜する（これから）。 -ing は 「した ことを 覚えている」'],
 ['I remember ___ him at the party.','パーティーで 彼に 会ったのを 覚えている','meeting','to meet','remember -ing ＝ 〜したのを 覚えている（もう した こと）'],
 ["Don't forget ___ me.",'わすれずに 電話してね','to call','calling','forget to ＝ 〜するのを わすれる（これから）'],
 ["I'll never forget ___ Mt. Fuji.",'富士山を 見た ことは ぜったい わすれない','seeing','to see','forget -ing ＝ 〜した ことを わすれる（もう した こと）'],
 ['He stopped ___ a picture.','彼は 写真を とるために 立ち止まった','to take','taking','stop to ＝ 〜するために 立ち止まる。 stop taking は 「とるのを やめた」'],
 ['Please stop ___. I\'m studying.','しゃべるのを やめて。 勉強中なの','talking','to talk','stop -ing ＝ 〜するのを やめる'],
 ['I tried ___ the door, but it was locked.','ドアを 開けようと したけど、 かぎが かかっていた','to open','opening','try to ＝ 〜しようと がんばる（できたか わからない・できなかった）'],
 ['Try ___ this sauce. It\'s great!','この ソース、 ためしに 使ってみて。 最高だよ','using','to use','try -ing ＝ ためしに 〜してみる'],
];
Object.assign(T,{
 aftOne:()=>{const x=pick(AFT);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:/^to /.test(x[2])?'これから → to':'している こと → -ing',mis:x[4],hint:'前の 動詞は 「これから」の 気もち？ 「している こと」？'}},
 aftBoth:()=>{const x=pick(AFB);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:/^to /.test(x[2])?'to ＝ これから':'-ing ＝ もう した こと・している こと',mis:x[4],hint:'これから する こと？ もう した こと？'}},
});

/* ================================================================ 🎭 させる・見る・聞く */
const CAU=[
 ['My mother made me ___ my room.','母は わたしに 部屋を そうじ させた','clean','to clean','make 人 原形（to なし）'],
 ['Let me ___ you.','手伝わせて','help','to help','let 人 原形（to なし）'],
 ['My parents let me ___ a dog.','両親は 犬を かわせて くれた','have','to have','let 人 原形'],
 ['The movie made me ___.','その 映画で ないちゃった','cry','to cry','make 人 原形 ＝ 人を 〜させる'],
 ['I had him ___ my bike.','彼に 自転車を なおして もらった','fix','to fix','have 人 原形 ＝ （役目・たのんで）〜して もらう'],
 ['I got my brother ___ me.','弟に （たのんで）手伝って もらった','to help','help','get 人 to 原形（get だけは to が いる）'],
 ['I want you ___ to my party.','あなたに パーティーに 来て ほしい','to come','come','want 人 to 原形'],
 ['The teacher told us ___ quiet.','先生は しずかに するよう 言った','to be','be','tell 人 to 原形'],
 ['She asked me ___ the window.','彼女は わたしに まどを 開けて と たのんだ','to open','open','ask 人 to 原形'],
 ['My parents allowed me ___ out late.','両親は おそくまで 出かけるのを 許して くれた','to stay','stay','allow 人 to 原形'],
 ['I want ___ you.','あなたを 手伝いたい','to help','help you to','自分が する ときは want to 原形'],
];
const PER=[
 ['I heard someone ___ my name.','だれかが わたしの 名前を よぶのが 聞こえた','call','to call','hear 人 原形（または -ing）。 to は いらない'],
 ['I saw him ___ the street.','彼が 通りを わたるのを 見た','cross','to cross','see 人 原形 ＝ （さいごまで）〜するのを 見る'],
 ['I felt the ground ___.','地面が ゆれているのを 感じた','shaking','to shake','feel 物 -ing ＝ 〜している のを 感じる'],
 ['We watched the sun ___.','夕日が しずむのを ながめた','set','to set','watch 物 原形'],
 ['I can hear the birds ___.','鳥が 歌っているのが 聞こえる','singing','to sing','hear 物 -ing ＝ 〜している ところが 聞こえる'],
 ['I had my hair ___.','髪を 切って もらった','cut','to cut','have 物 過去分詞 ＝ 物を 〜して もらう（cut の 過去分詞も cut）'],
 ['I had my bike ___.','自転車を なおして もらった','fixed','fix','have 物 過去分詞。 自転車は 「なおされる」側'],
 ['She got her phone ___.','彼女は スマホを なおして もらった','repaired','repair','get 物 過去分詞 ＝ 物を 〜して もらう'],
];
Object.assign(T,{
 caus:()=>{const x=pick(CAU);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:/^to /.test(x[2])?'want・tell・ask・allow・get 人 to':'make・let・have 人 原形',mis:x[4],hint:'make・let・have なら to なし、 want・tell・ask なら to'}},
 perc:()=>{const x=pick(PER);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:/had|got/.test(x[0])?'have・get 物 過去分詞':'see・hear・feel 人 原形 ／ -ing',mis:x[4],hint:'見る・聞く なら to なし。 物が 「される」 側なら 過去分詞'}},
});

/* ================================================================ ⚖️ 使い分け */
const PK=[
 ["Don't worry. Everyone ___ mistakes.",'心配しないで。 だれでも まちがえるよ','makes','does','make a mistake（まちがいは 作り出す もの）'],
 ['I have to ___ my homework.','宿題を しなきゃ','do','make','do my homework（作業を こなす）'],
 ['Can you ___ me the way to the station?','駅への 道を 教えて くれる？','tell','teach','道・情報を 教えるのは tell。 teach は 勉強・技'],
 ['Ken ___ he was busy.','ケンは いそがしいと 言った','said','told','tell の すぐ後ろには 人が いる（told me）'],
 ['She ___ me a funny story.','彼女は おもしろい 話を して くれた','told','said','tell 人 a story。 say の 後ろに 人は 置けない'],
 ['Do you ___ English?','英語を 話せますか','speak','talk','言語を 話すのは speak'],
 ["Let's ___ about it later.",'その ことは あとで 話そう','talk','say','talk about 〜（おしゃべり・話し合い）'],
 ["Mom, I'm ___!",'（よばれて）お母さん、 今 行く！','coming','going','相手の ところへ 行くのは come'],
 ['Can I ___ your pen?','ペンを 借りても いい？','borrow','lend','borrow ＝ 借りる、 lend ＝ 貸す'],
 ['Could you ___ me your umbrella?','かさを 貸して くれる？','lend','borrow','lend 人 物 ＝ 人に 物を 貸す'],
 ['I ___ TV after dinner.','夕食の あと テレビを 見る','watch','see','動く ものを じっと 見るのは watch'],
 ['Can you ___ the island over there?','あそこの 島、 見える？','see','watch','自然に 見えるのは see'],
 ['___ to me carefully.','よく 聞いて','Listen','Hear','耳を かたむけるのは listen to'],
 ["Did you ___ that noise?",'今の 音、 聞こえた？','hear','listen','自然に 聞こえるのは hear'],
 ['Please ___ this letter to Ms. Ito.','この 手紙を 伊藤さんの ところへ 持っていって','take','bring','ほかの 場所へ 持っていくのは take'],
 ['Can you ___ your photos next time?','つぎ（ここへ 来る とき）写真を 持ってきて','bring','take','こちらへ 持ってくるのは bring'],
 ['She is ___ a red dress today.','彼女は 今日 赤い ドレスを 着ている','wearing','putting on','着ている 状態は wear。 put on は 着る 動作'],
 ['___ your coat. It\'s cold.','コートを 着て。 寒いよ','Put on','Wear','着る 動作は put on'],
 ['I ___ the bus this morning.','けさ バスに 乗りおくれた','missed','lost','乗りおくれるは miss。 lose は なくす・負ける'],
 ['Our team ___ the game!','わたしたちの チームが 試合に 勝った！','won','beat','試合に 勝つは win。 beat の 後ろは 相手（beat the other team）'],
];
Object.assign(T,{pick:()=>{const x=pick(PK);return {s:x[0],ja:x[1],o:[x[2],x[3]],why:`${x[2]} と ${x[3]} の ちがい`,mis:x[4],hint:'自然に？ 自分から？ 向きは？ 作る？ こなす？'}}});

/* ================================================================ 🧩 句動詞 */
const PH=[
 ['I ___ at six every morning.','毎朝 6時に 起きる','get up','get off','get up ＝ 起きる（get off は 降りる）'],
 ["I'm ___ my glasses.",'めがねを さがしている','looking for','looking after','look for ＝ さがす（look after は 世話を する）'],
 ["Don't ___! You can do it!",'あきらめないで！ きみなら できる！','give up','give out','give up ＝ あきらめる（give out は くばる）'],
 ['Please ___ the light.','電気を けして','turn off','turn on','off ＝ はなれる → けす'],
 ['Can you ___ the TV?','テレビを つけて くれる？','turn on','turn off','on ＝ くっつく・つづく → つける'],
 ['The plane will ___ soon.','飛行機は まもなく 離陸する','take off','take out','take off ＝ 離陸する・ぬぐ'],
 ['Please ___ your shoes here.','ここで くつを ぬいでね','take off','put on','take off ＝ ぬぐ（put on は 着る・はく）'],
 ['I need to ___ what happened.','何が あったのか 調べて わからなきゃ','find out','find up','find out ＝ （調べて）わかる'],
 ['We ___ of milk.','牛乳が きれちゃった','ran out','ran up','run out of ＝ 〜が なくなる'],
 ['I\'ll ___ you ___ at the station.','駅に むかえに 行くね','pick / up','pick / on','pick 人 up ＝ 車で むかえに 行く（pick on は いじめる）',1],
 ['Can you ___ my cat while I\'m away?','るすの 間 ねこの 世話を して くれる？','look after','look for','look after ＝ 世話を する'],
 ['___ down. Everything is OK.','おちついて。 だいじょうぶだよ','Calm','Slow','calm down ＝ おちつく（slow down は スピードを おとす）'],
 ['Please ___ the form.','用紙に 記入して ください','fill in','fill up','fill in ＝ （用紙に）記入する'],
 ["Let's ___ the meeting until Friday.",'会議を 金曜日まで のばそう','put off','put on','put off ＝ のばす（postpone）'],
 ['I ___ my old friend at the mall.','モールで 昔の 友だちに ばったり 会った','ran into','ran out','run into ＝ ばったり 会う'],
 ['She ___ her mother.','彼女は お母さんに 似ている','takes after','takes off','take after ＝ （親に）似ている'],
 ['How do you ___ with your new classmates?','新しい クラスメートと うまく やってる？','get along','get off','get along with ＝ 仲よく やる'],
];
/* it・them の 場所: [正しい, まちがい, 日本語, つまずき] */
const PHP=[
 ['Put it on.','Put on it.','それを 着て','it・them は 動詞と 小さな ことばの 間'],
 ['Turn it off.','Turn off it.','それを けして','it は 間に'],
 ['Pick them up.','Pick up them.','それらを ひろって','them も 間に'],
 ['Take it off.','Take off it.','それを ぬいで','it は 間に'],
 ['Throw it away.','Throw away it.','それを すてて','throw away も it は 間'],
 ["I'm looking for it.","I'm looking it for.",'それを さがしている','look for は 前置詞の なかま → 分けない（look for it）'],
 ['Write it down.','Write down it.','それを 書きとめて','it は 間に'],
 ['Can you look after them?','Can you look them after?','あの子たちの 世話を して くれる？','look after は 分けない'],
];
Object.assign(T,{
 phrMean:()=>{const x=pick(PH);if(x[5]){const f=(a)=>{const p=a.split(' / ');let i=0;return x[0].replace(/___/g,()=>p[i++]||'')};
     return {ja:x[1],p:'正しい 文は？',o:[f(x[2]),f(x[3])],why:x[4].split('（')[0],mis:x[4],hint:'up＝上へ・すっかり、 out＝外へ、 off＝はなれる、 on＝くっつく'}}
   return {s:x[0],ja:x[1],o:[x[2],x[3]],why:x[4].split('（')[0],mis:x[4],hint:'up＝上へ・すっかり、 out＝外へ、 off＝はなれる、 on＝くっつく'}},
 phrPos:()=>{const x=pick(PHP);return {ja:x[2],p:'正しい 文は？',o:[x[0],x[1]],why:'it・them は 間に',mis:x[3],hint:'it・them は どこに 入る？'}},
});

/* ================================================================ 名前・くわしく・カテゴリー */
const KN={irrPast:'不規則動詞の 過去形',irrPP:'不規則動詞の 過去分詞',spell:'-s・-ed・-ing の つづり',stNo:'進行形に しない 動詞',stYes:'動きなら -ing OK',
  trObj:'前置詞なしの 他動詞',trPrep:'前置詞が いる 自動詞',pair:'lie / lay ・ rise / raise',svoo:'to か for か',aftOne:'to？ -ing？',aftBoth:'意味が かわる to と -ing',
  caus:'make・let・want 人 〜',perc:'見る・聞く・have 物 〜',pick:'にている 動詞',phrMean:'句動詞の 意味',phrPos:'it の 場所'};
const U='verb';
const DET={
 irrPast:{t:'不規則動詞は 4つの グループ',u:U,ch:2,b:'-ed に ならない 動詞が <b>不規則動詞</b>。 形の パターンで <b>A-A-A（cut）・A-B-B（buy – bought – bought）・A-B-A（come – came – come）・A-B-C（eat – ate – eaten）</b>の 4グループに 分けると 覚えやすいよ。 ひとりで 「〜した」と 言うのは <b>過去形</b>',
  ok:['I went to the beach.','I bought a bag.','I cut my finger.'],ng:['I goed to the beach.','I gone to the beach.','I buyed a bag.'],tip:'よく 使う 動詞ほど 不規則（古い 英語の なごり）'},
 irrPP:{t:'have・be の あとは 過去分詞',u:U,ch:2,b:'過去分詞は <b>have の あと（完了形）</b>と <b>be の あと（受け身）</b>で 使う 形。 A-B-C の グループは <b>-en・-n で おわるのが 過去分詞</b>（eaten・taken・written・seen・known）',
  ok:['I have seen it.','It was written in 1900.','She has become famous.'],ng:['I have saw it.','It was wrote in 1900.','She has became famous.'],tip:'A-B-B の グループは 過去形 ＝ 過去分詞。 過去形を 覚えれば OK'},
 spell:{t:'-s・-ed・-ing の つづり',u:U,ch:1,b:'<b>s・sh・ch・x・o</b> で おわる → -es。 <b>子音＋y</b> → y を i に（studies・studied、 でも studying）。 <b>e で おわる</b> → -ed は d だけ、 -ing は e を とる。 <b>短い 母音＋子音 1つ</b> → 子音を 重ねる（stopped・swimming）',
  ok:['She watches TV.','He studies hard.','The bus stopped.','They are swimming.'],ng:['She watchs TV.','He studys hard.','The bus stoped.','They are swiming.'],tip:'visit・open みたいに 前を 強く 読む 動詞は 重ねない（visited）'},
 stNo:{t:'状態の 動詞は 進行形に しない',u:U,ch:4,b:'<b>気もち（like・want・need）・頭の 中（know・understand・remember・believe）・持つ（have・belong）・感覚（hear・smell・taste）・そのほか（cost・resemble・contain）</b>は 「ずっと そう」の 状態。 日本語で 「〜ている」でも <b>-ing に しない</b>',
  ok:['I know the answer.','She has two brothers.','This bag costs 3,000 yen.'],ng:["I'm knowing the answer.",'She is having two brothers.','This bag is costing 3,000 yen.'],tip:'「知っている・持っている・似ている・覚えている」の 「ている」に つられない'},
 stYes:{t:'動きの 意味なら -ing に できる',u:U,ch:4,b:'同じ 動詞でも <b>動きの 意味</b>に なると -ing に できるよ。 <b>have（食べる・すごす）・think（考える）・taste（味見する）・see（会う）・look at（目を 向ける）</b>',
  ok:["I'm having lunch.","I'm thinking about it.",'He is tasting the soup.'],ng:['I have lunch now.','I think about it now.'],tip:'「今 その 最中？」と 聞いて YES なら 動き'},
 trObj:{t:'前置詞なしの 他動詞',u:U,ch:5,b:'<b>marry（〜と 結婚する）・enter（〜に 入る）・reach（〜に 着く）・discuss（〜について 話し合う）・approach・answer・resemble・visit・contact・attend・join</b>は すぐ後ろに 目的語。 日本語の 「と・に・について」に つられて 前置詞を 入れない',
  ok:['She married Tom.','He entered the room.',"Let's discuss the plan."],ng:['She married with Tom.','He entered into the room.',"Let's discuss about the plan."],tip:'get married to・talk about・go to なら 前置詞が いる。 動詞ごとに 決まっている'},
 trPrep:{t:'前置詞が いる 自動詞',u:U,ch:5,b:'<b>listen to・wait for・look at・look for・arrive at・reply to・apologize to・agree with・talk about</b>は 動詞が 目的語を とれないので 前置詞で つなぐ。 日本語が 「〜を」でも 前置詞が いるよ',
  ok:['I listened to music.',"I'm waiting for the bus.",'We arrived at the station.'],ng:['I listened music.',"I'm waiting the bus.",'We arrived the station.'],tip:'「着く」は reach（なし）・ arrive at・ get to と 3つ'},
 pair:{t:'自分が 動く？ 何かを 動かす？',u:U,ch:6,b:'<b>lie（横に なる）／ lay（横に 置く）、 rise（上がる）／ raise（上げる）、 sit（すわる）／ set（置く）</b>。 後ろに 「〜を」が あるのが 他動詞の ほう。 lie の 過去形が lay なのが いちばんの ひっかけ',
  ok:['I lay down.','She laid the baby on the bed.','The sun rises.','Raise your hand.'],ng:['I laid down.','The sun raises.','Rise your hand.'],tip:'lie – lay – lain ／ lay – laid – laid ／ rise – rose – risen'},
 svoo:{t:'目的語 2つ: to か for か',u:U,ch:6,b:'「人に 物を」の 2つを とる 動詞。 物を 先に 言うと 人の 前に 前置詞が いる。 <b>相手に とどく</b>（give・show・tell・send・teach・lend）は <b>to</b>、 <b>相手の ために する</b>（buy・make・cook・get・find）は <b>for</b>',
  ok:['I gave a book to him.','He bought a ring for her.','Please explain it to me.'],ng:['I gave a book for him.','He bought a ring to her.','Please explain me it.'],tip:'explain・say は 「人 物」の ならびが できない'},
 aftOne:{t:'to ＝ これから、 -ing ＝ している こと',u:U,ch:7,b:'動詞の 後ろに 動詞を つなぐ とき、 <b>want・hope・decide・plan・promise・need・learn・refuse</b>は <b>to</b>（これから する）。 <b>enjoy・finish・mind・give up・practice・avoid・keep・suggest</b>は <b>-ing</b>（している こと）。 前置詞の 後ろは いつも -ing',
  ok:['I want to go.','I enjoyed talking.','Thank you for helping me.'],ng:['I want going.','I enjoyed to talk.','Thank you for help me.'],tip:'-ing の なかまは 「メガフェップス」（mind・enjoy・give up・avoid・finish・escape・practice・stop・suggest）'},
 aftBoth:{t:'to と -ing で 意味が かわる 動詞',u:U,ch:7,b:'<b>remember・forget・stop・try</b>は どっちも 使えるけど 意味が かわる。 <b>to は これから</b>（わすれずに 〜する・〜するのを わすれる・〜するために 立ち止まる・〜しようと がんばる）、 <b>-ing は もう した こと・している こと</b>（〜したのを 覚えている・〜するのを やめる・ためしに 〜する）',
  ok:['Remember to call me.','I remember calling you.','He stopped to take a picture.','Stop talking.'],ng:['Remember calling me tomorrow.'],tip:'stop to 〜 の to は 「〜するために」'},
 caus:{t:'人に 〜させる・して ほしい',u:U,ch:8,b:'<b>make・let・have ＋ 人 ＋ 原形</b>（to なし）。 make は むりやり、 let は 許す、 have は 役目で して もらう。 <b>want・tell・ask・allow・get ＋ 人 ＋ to 原形</b>',
  ok:['My mom made me clean my room.','Let me help you.','I want you to come.'],ng:['My mom made me to clean my room.','Let me to help you.','I want you come.'],tip:'help 人 (to) 原形 だけは to が あっても なくても OK'},
 perc:{t:'見る・聞く・感じる と have 物 過去分詞',u:U,ch:8,b:'<b>see・hear・watch・feel ＋ 人・物 ＋ 原形</b>（さいごまで）か <b>-ing</b>（とちゅう）。 to は いらない。 <b>have・get ＋ 物 ＋ 過去分詞</b>は 「物を 〜して もらう」（物は される 側）',
  ok:['I heard someone call my name.','I saw him crossing the street.','I had my hair cut.'],ng:['I heard someone to call my name.','I had my hair to cut.'],tip:'I cut my hair. は 自分で 切った。 美容院なら I had my hair cut.'},
 pick:{t:'にている 動詞の 使い分け',u:U,ch:9,b:'<b>make（作り出す）／ do（こなす）</b>、 <b>say（ことば）／ tell（人に 伝える）／ speak（言語・話しかける）／ talk（おしゃべり）</b>、 <b>see・hear（自然に）／ look at・watch・listen to（自分から）</b>、 <b>come・bring（相手・こちらへ）／ go・take（ほかへ）</b>、 <b>borrow（借りる）／ lend（貸す）</b>、 <b>wear（着ている）／ put on（着る）</b>',
  ok:['I made a mistake.','Tell me the way.',"I'm coming!",'Can I borrow your pen?'],ng:['I did a mistake.','Teach me the way to the station.',"I'm going!（よばれて）",'Can I lend your pen?'],tip:'道や 情報を 教えるのは tell。 teach は 勉強・技'},
 phrMean:{t:'句動詞は 小さな ことばの イメージで',u:U,ch:10,b:'<b>up</b>＝ 上へ・すっかり（get up・give up）、 <b>out</b>＝ 外へ・さいごまで（find out・run out）、 <b>off</b>＝ はなれる（take off・turn off）、 <b>on</b>＝ くっつく・つづく（put on・turn on）、 <b>down</b>＝ 下へ・へる（sit down・calm down）。 <b>after</b>は 後を 追う（look after・take after）',
  ok:['I get up at six.',"I'm looking for my key.",'Turn off the light.'],ng:['I get on at six.（乗る）',"I'm looking after my key.（世話を する）"],tip:'会話は 句動詞、 書きことばは 1語の 動詞（give up ＝ quit）が 多い'},
 phrPos:{t:'it・them は 間に',u:U,ch:10,b:'put on your coat も put your coat on も OK。 でも <b>it・them</b>（かんたんな 代名詞）は <b>かならず 間</b>に 入れる。 ただし look for・look after・get on など <b>前置詞の なかま</b>は 分けない',
  ok:['Put it on.','Turn it off.',"I'm looking for it."],ng:['Put on it.','Turn off it.',"I'm looking it for."],tip:'Pick me up at the station. の me も 間'},
};
const CATS=[
 {id:'irr',ico:'🌀',t:'不規則動詞と つづり',sub:'went・gone ・ stopped・swimming',ks:['irrPast','irrPP','spell'],n:20,g:'vb',nw:1,hint:'ひとりで 「〜した」→ 過去形、 have・be の あと → 過去分詞',
  les:{jp:['「来る → 来た」と よく 使う ことばほど 形が かわる','不規則動詞は 4つの グループ。 -en で おわるのは 過去分詞'],
   p:['🌀 <b>A-B-B</b>（buy – bought – bought）が いちばん 多い。 過去形 ＝ 過去分詞','🔤 <b>A-B-C</b>（eat – ate – eaten）は -en・-n が 過去分詞','✂️ <b>A-A-A</b>（cut・put・read）と <b>A-B-A</b>（come・become・run）','✏️ つづり: 子音＋y → ied、 短い 母音＋子音 → 重ねる（stopped）'],
   ex:[['I went to the beach.','浜辺へ 行った'],['Have you seen my keys?','かぎ 見た？'],['The bus stopped.','バスが 止まった']]}},
 {id:'state',ico:'🧭',t:'進行形に しない 動詞',sub:'I know ・ I\'m having lunch',ks:['stNo','stYes'],n:20,g:'vb',nw:1,hint:'動き？ 状態？ 状態なら -ing に しない',
  les:{jp:['「知って<b>いる</b>」「持って<b>いる</b>」も 「〜ている」','状態の 動詞は 「〜ている」でも そのままの 形'],
   p:['🧭 <b>状態</b>（ずっと そう）の 動詞は -ing に しない: know・like・want・need・have（もつ）・belong・hear','🏃 <b>動き</b>の 意味なら -ing OK: have lunch（食べる）・think about（考える）・taste（味見）','❓ まよったら 「今 その 最中？」'],
   ex:[['I know the answer.','答えを 知っている'],["I'm having lunch.",'お昼を 食べている']]}},
 {id:'tr',ico:'🎯',t:'自動詞・他動詞',sub:'marry ・ listen to ・ lie / lay',ks:['trObj','trPrep','pair','svoo'],n:20,g:'vb',nw:1,hint:'この 動詞、 そのまま 「〜を」を とれる？',
  les:{jp:['「彼<b>と</b> 結婚する」「音楽<b>を</b> 聞く」と 「と・を」で つなぐ','前置詞が いるかは 動詞が 決める。 日本語の 「と・に・を」と 1対1じゃ ない'],
   p:['🎯 前置詞なし: <b>marry・enter・reach・discuss・answer・visit</b>','🔗 前置詞が いる: <b>listen to・wait for・look at・arrive at・agree with</b>','🛏 <b>lie</b>（横に なる）／ <b>lay</b>（置く）、 <b>rise</b>（上がる）／ <b>raise</b>（上げる）','🎁 give・show・send は <b>to</b>、 buy・make・cook は <b>for</b>'],
   ex:[['She married Tom.','トムと 結婚した'],['I listened to music.','音楽を 聞いた'],['Raise your hand.','手を あげて']]}},
 {id:'after',ico:'🔗',t:'to？ -ing？',sub:'want to ・ enjoy -ing ・ remember',ks:['aftOne','aftBoth'],n:20,g:'vb',nw:1,hint:'前の 動詞は 「これから」？ 「している こと」？',
  les:{jp:['「行き<b>たい</b>」「話すの<b>を</b> 楽しむ」と 動詞に くっつける','前の 動詞が to か -ing かを 決める'],
   p:['➡️ <b>to ＝ これから</b>: want・hope・decide・plan・promise・need','🔁 <b>-ing ＝ している こと</b>: enjoy・finish・mind・give up・practice・avoid','🔀 意味が かわる: <b>remember・forget・stop・try</b>','📌 前置詞の 後ろは いつも -ing（Thank you for coming.）'],
   ex:[['I want to go.','行きたい'],['I enjoyed talking.','話せて 楽しかった'],['Remember to call me.','わすれずに 電話してね']]}},
 {id:'cause',ico:'🎭',t:'させる・見る・聞く',sub:'make me cry ・ want you to ・ saw him cross',ks:['caus','perc'],n:20,g:'vb',nw:1,hint:'make・let・have・see・hear なら to なし。 want・tell・ask なら to',
  les:{jp:['「そうじ<b>させる</b>」「来て<b>ほしい</b>」と おしりに つける','前の 動詞 ＋ 人 ＋ 原形 ／ to 原形'],
   p:['🎭 <b>make・let・have ＋ 人 ＋ 原形</b>（to なし）','🙏 <b>want・tell・ask・allow・get ＋ 人 ＋ to 原形</b>','👀 <b>see・hear・feel ＋ 人 ＋ 原形 ／ -ing</b>','✂️ <b>have ＋ 物 ＋ 過去分詞</b>＝ 〜して もらう（I had my hair cut.）'],
   ex:[['Let me help you.','手伝わせて'],['I want you to come.','来て ほしい'],['I had my hair cut.','髪を 切って もらった']]}},
 {id:'pick',ico:'⚖️',t:'にている 動詞の 使い分け',sub:'make / do ・ say / tell ・ borrow / lend',ks:['pick'],n:20,g:'vb',nw:1,hint:'作る？ こなす？ 自然に？ 自分から？ どっち向き？',
  les:{jp:['「する」「言う」「見る」「かりる・かす」を 1つの ことばで','日本語の 1語が 英語では 2〜4つに 分かれる'],
   p:['🛠 <b>make</b>＝ 作り出す（a mistake）／ <b>do</b>＝ こなす（homework）','🗣 <b>say</b> ことば ／ <b>tell</b> 人に 伝える（道も tell）／ <b>speak</b> 言語 ／ <b>talk</b> おしゃべり','👀 <b>see・hear</b> 自然に ／ <b>watch・listen to</b> 自分から','↔️ <b>come・bring</b> こちら・相手へ ／ <b>borrow</b> 借りる・ <b>lend</b> 貸す'],
   ex:[['I made a mistake.','まちがえちゃった'],['Can you tell me the way?','道を 教えて くれる？'],["I'm coming!",'今 行く！']]}},
 {id:'phr',ico:'🧩',t:'句動詞',sub:'get up ・ look for ・ put it on',ks:['phrMean','phrPos'],n:20,g:'vb',nw:1,hint:'up＝上へ・すっかり、 out＝外へ、 off＝はなれる、 on＝くっつく',
  les:{jp:['「立ち<b>あがる</b>」「とり<b>だす</b>」と 動詞に 動詞を 足す','かんたんな 動詞に up・out・off・on を 足す'],
   p:['⬆️ <b>up</b> 上へ・すっかり（get up・give up）','🚪 <b>out</b> 外へ（find out・run out）／ <b>off</b> はなれる（turn off・take off）','🔛 <b>on</b> くっつく（put on・turn on）／ <b>after</b> 後を 追う（look after）','📍 <b>it・them は 間</b>（put it on）。 look for は 分けない'],
   ex:[['I get up at six.','6時に 起きる'],['Put it on.','それを 着て'],["I'm looking for my key.",'かぎを さがしている']]}},
];
/* まちがえた とき 苦手とっくん（SENSEI.gram）に のこす 文法ノート */
const GM={irrPast:'jh_past2',irrPP:'jh_past2',spell:'jh_3s',stNo:'jh_prog',stYes:'jh_prog',trObj:'hs_5',trPrep:'hs_5',pair:'hs_5',svoo:'jh_svoo',aftOne:'jh_ger',aftBoth:'hs_ginf',caus:'hs_caus',perc:'hs_caus',pick:'jh_do',phrMean:'jh_prep',phrPos:'jh_prep'};
window.SKVB={T,KN,DET,CATS,GM};

/* ================================================================ ミナ先生の セリフ */
Object.assign(MINA_LINES,{
 kd_menuVb:[['happy','🏃 動詞を とことん の 練習を 7つ 足したよ！ 不規則動詞・進行形に しない 動詞・自動詞と 他動詞・to か -ing か・させる・使い分け・句動詞'],['love','動詞の 授業と セットの 練習だよ。 授業で わかったら、 ここで 連発して 体に しみこませよう']],
 kd_c_irr1:[['happy','不規則動詞は グループで 覚えると 楽だよ。 A-B-B（bought）が いちばん 多いの'],['think','-en で おわるのが 過去分詞。 eaten・taken・written。 have と be の あとに 来るよ']],
 kd_c_irr:[['smile','不規則動詞と つづり、 {n}問！'],['happy','went？ gone？ ぱっと えらんでね']],
 kd_c_state1:[['think','日本語の 「〜ている」は 英語の -ing と はかぎらないの。 「知っている」は I know だけ'],['happy','動き？ 状態？ の 見分け だけ 連発！ have は 「もつ」なら 状態、 「食べる」なら 動き']],
 kd_c_state:[['smile','進行形に する？ しない？ {n}問！'],['think','今 その 最中の 動き？ それとも ずっと そうの 状態？']],
 kd_c_tr1:[['think','「彼と 結婚する」は marry him。 「音楽を 聞く」は listen to music。 日本語の 「と・を」と ぎゃくなの、 おもしろいでしょ'],['happy','lie と lay、 rise と raise も まぜたよ。 後ろに 「〜を」が あるかを 見てね']],
 kd_c_tr:[['smile','自動詞・他動詞、 {n}問！ 前置詞 いる？ いらない？'],['happy','後ろに 「〜を」 ある？ ない？ で 決めよう']],
 kd_c_after1:[['happy','to は 「これから」、 -ing は 「している こと」。 want to go と enjoy going、 イメージで 分けよう'],['think','remember to と remember -ing は 意味が ちがうの。 ここが いちばんの ひっかけ']],
 kd_c_after:[['smile','to？ -ing？ {n}問！'],['happy','前の 動詞を 見て、 ぱっと えらんでね']],
 kd_c_cause1:[['happy','make・let・have は to なし、 want・tell・ask は to。 これだけで ほぼ 解けるよ'],['think','I had my hair cut. は 美容院で 切って もらった。 I cut my hair. だと 自分で 切ったに なるの']],
 kd_c_cause:[['smile','させる・見る・聞く、 {n}問！'],['happy','to が いる？ いらない？']],
 kd_c_pick1:[['happy','日本語の 「する・言う・見る」は 英語だと いくつにも 分かれるの。 ここを 連発で なれちゃおう'],['think','道を 教えるのは tell。 teach じゃ ないよ。 日本人が いちばん まちがえる ところ']],
 kd_c_pick:[['smile','使い分け、 {n}問！'],['happy','make？ do？ say？ tell？ ぱっと えらんでね']],
 kd_c_phr1:[['happy','句動詞は 小さな ことばの イメージで。 up は 上へ・すっかり、 off は はなれる'],['think','put it on の it は 間に 入るの。 put on it は ✕ だよ']],
 kd_c_phr:[['smile','句動詞、 {n}問！'],['happy','get up・look for・give up… ぱっと 出るかな？']],
 r_kd_vb:[['proud','動詞の 練習、 {n}問で {ok}問 正解！ 動詞が 手に なじんできたね'],['happy','🏃 動詞を とことん、 おつかれさま。 動詞が わかると 文が 組み立てられるよ']],
 x_kdVb:[['happy','🧩型の練習に 🏃動詞を とことん の 練習を 7つ 足したよ。 不規則動詞・句動詞・to か -ing か…'],['think','marry with？ listen music？ まよったら 🧩型の練習の 🎯自動詞・他動詞 で 連発しよう']],
});
})();
