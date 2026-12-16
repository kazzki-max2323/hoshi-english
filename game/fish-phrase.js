/* 🎣 釣りの ファイトに ときどき まざる 「💬ひとこと」（短い 決まり文句・2〜4語。 釣りに かぎらない ふだんの 言いかた）。
   英語の 声＋英語の 文字 → 日本語を えらぶ。 声は audio/phrase（tools/make_audio.py phrase）。
   足すときは [英語, 日本語] を その レベルに。 日本語は ほかと かぶらないように（まちがいの 選択肢に なる）。
   12/16 ユーザー希望「短い フレーズも いいね。 釣りに かぎらず」 */
const FISH_PHRASES={
 es:[
  ['Good job!','よく できたね！'],['Nice catch!','いいの つれたね！'],["Let's go!",'行こう！'],['Me too.','わたしも。'],
  ['Not yet.','まだだよ。'],['Watch out!','あぶない！'],['Hold on!','ちょっと まって！'],['Come on!','ほら、 がんばって！'],
  ['Take care.','元気でね。'],['Be careful!','気をつけて！'],["I'm full.",'おなか いっぱい。'],["I'm hungry.",'おなか すいた。'],
  ["I'm sleepy.",'ねむい。'],["I'm home!",'ただいま！'],['Welcome home!','おかえり！'],['Here you are.','はい、 どうぞ。'],
  ['Thank you so much!','本当に ありがとう！'],["You're welcome.",'どういたしまして。'],['Excuse me.','すみません。'],["I'm sorry.",'ごめんなさい。'],
  ["That's OK.",'いいよ、 気にしないで。'],['Are you OK?','だいじょうぶ？'],['Good luck!','うまく いくと いいね！'],['Of course!','もちろん！'],
  ['Me neither.','わたしも 〜ない。'],['How cute!','かわいい！'],['Look at this!','これ 見て！'],['I did it!','できた！'],
  ["It's my turn.",'わたしの ばんだ。'],['Your turn.','きみの ばんだよ。'],['Not bad.','わるくないね。'],['Great idea!','いい 考え！'],
  ['Just a little.','ちょっとだけ。'],['So fun!','すごく たのしい！'],['Help me!','たすけて！'],["I don't know.",'わからない。'],
  ['Really?','ほんとう？'],['Hurry up!','いそいで！'],["Let's try!",'やってみよう！'],['Nice to meet you.','はじめまして。'],
  ['I like it!','これ 好き！'],["It's hot today.",'きょうは あついね。'],['See you tomorrow.','また あしたね。'],['Good morning!','おはよう！'],
 ],
 jh:[
  ['No way!','まさか！'],["That's right.",'その とおり。'],['Sounds good.','いいね、 それで いこう。'],['Never mind.','気に しないで。'],
  ['No problem.','問題ないよ。'],['Just kidding.','じょうだんだよ。'],["I'm not sure.",'よく わからないな。'],["It's up to you.",'きみ しだいだよ。'],
  ['Take your time.','ゆっくりで いいよ。'],["What's up?",'やあ、 どうしてる？'],['Long time no see.','ひさしぶり。'],['Cheer up!','元気 だして！'],
  ['Calm down.','落ち着いて。'],['Same here.','こっちも 同じ。'],['Good for you!','よかったね！'],["That's too bad.",'それは 残念。'],
  ['I hope so.','そうだと いいね。'],["I'm afraid not.",'残念だけど ちがうみたい。'],['Help yourself.','自由に 食べてね。'],['After you.','お先に どうぞ。'],
  ['Go for it!','やっちゃえ！'],['Keep it up!','その ちょうし！'],['I made it!','まにあった！'],['So close!','おしい！'],
  ['Lucky me!','ついてる！'],['What a surprise!','びっくり！'],['Let me see.','ええと…'],['Here we go!','さあ、 いくよ！'],
  ['Leave it to me.','まかせて。'],['Not at all.','ぜんぜん だいじょうぶ。'],['You did it!','やったね！'],["I can't wait!",'待ちきれない！'],
  ["Time's up.",'時間ぎれ。'],['Any questions?','質問は ある？'],["That's it!",'それだ！'],['Is that so?','そうなの？'],
  ["Sorry I'm late.",'おくれて ごめん。'],['How was it?','どうだった？'],['Guess what!','ねえ、 聞いて！'],['Here it comes!','来た 来た！'],
  ["It's a big one!",'大物だ！'],['Why not?','いいじゃない、 やろう。'],['Same to you.','あなたもね。'],["I'm coming!",'いま 行く！'],
 ],
 hs:[
  ['No worries.','心配 いらないよ。'],['My bad.','ごめん、 ぼくの せい。'],['Fair enough.','まあ、 もっともだね。'],["I'm in.",'のった！'],
  ['Count me in.','わたしも 入れて。'],['Count me out.','わたしは やめとく。'],["It's a deal.",'それで 決まり。'],['You bet!','もちろんさ！'],
  ['Hang in there.','もう少しの しんぼうだよ。'],['Easy does it.','そっと、 ゆっくりね。'],['Give me a break.','かんべんしてよ。'],['Speak of the devil.','うわさを すれば。'],
  ['Suit yourself.','好きに すれば。'],['Way to go!','よく やった！'],['Not again!','またか！'],["I'm all ears.",'ちゃんと 聞いてるよ。'],
  ['Point taken.','言いたい ことは わかった。'],["I'll pass.",'えんりょ しとく。'],['That figures.','やっぱりね。'],['Small world!','世間は せまいね！'],
  ['You never know.','どう なるか わからないよ。'],["Don't mention it.",'お礼なんて いいよ。'],['Keep in touch.','連絡してね。'],["Here's the thing.",'じつはね…'],
  ['Good call.','いい 判断だね。'],["I've got this.",'自分で できるよ。'],['What a relief!','ほっとした！'],['Bless you.','おだいじに。（くしゃみの あと）'],
  ['Not a chance.','ぜったい ない。'],['Hands off!','さわらないで！'],['Better late than never.','おそくても やらないより まし。'],['Rain or shine.','雨でも 晴れでも。'],
  ["What's the catch?",'うらが あるんでしょ？'],['Keep it down.','しずかにして。'],['Tell me about it.','ほんと それ。'],['Just in case.','ねんの ため。'],
 ],
 adv:[
  ['Beats me.','さっぱり わからない。'],["I'm swamped.",'手が いっぱい。'],["It's on me.",'ここは おごるよ。'],['Break a leg!','がんばって、 うまく いくよ！'],
  ["Couldn't be better.",'さいこうだよ。'],["I'll sleep on it.",'ひと晩 考えるよ。'],['Fingers crossed.','うまく いきますように。'],['Cut it out!','いいかげん やめて！'],
  ['My lips are sealed.','ぜったい 言わない。'],['That rings a bell.','聞きおぼえが ある。'],["I'm on it.",'すぐ やるよ。'],['Got a minute?','ちょっと いい？'],
  ['No hard feelings.','うらみっこ なし。'],["It's a long shot.",'見こみは うすい。'],["Let's hit the road.",'さあ、 出発しよう。'],['Keep your chin up.','うつむかないで。'],
  ['So far, so good.','いまの ところ 順調。'],["That's the spirit!",'その 意気だ！'],['Fat chance.','まず ありえない。'],['Better safe than sorry.','用心に こした ことは ない。'],
  ["You can't miss it.",'すぐ わかるよ。'],["I'll take a rain check.",'また こんど ね。'],['Long story short,','手みじかに 言うと、'],["It's not my cup of tea.",'あまり 好みじゃない。'],
  ['Easy come, easy go.','楽に 入れば 楽に 出ていく。'],["I couldn't agree more.",'大さんせい。'],['Let it go.','もう 気に しないで。'],["We're even.",'これで おあいこ。'],
  ["That's a first.",'はじめての ことだ。'],['Go easy on me.','お手やわらかに。'],["Don't push it.",'ちょうしに 乗らないで。'],["It's now or never.",'いまが その時だ。'],
 ],
};
