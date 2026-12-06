/* 🎣 つりの データ 追加 その7（12/6 ユーザー「魚の種類100種くらいふやして」）
   - 釣り場は 12か所の まま。 渓流・深海・湖・流氷・マングローブ・地底湖を 多めに、 ほかの 釣り場にも 少しずつ
   - かたちは fish-data3.js と 同じ（mo=季節・no=かえす子・junk+gold=お宝） */
(()=>{
/* [id, ico, en, ja, sp, c, r, z, bt, w, くう(hp,p) か かえす(no), d, dj, m, その他] */
const E=(hp,p,v)=>({hp,p,v:v||'grilled'}),N=no=>({no,p:0});
const A=[
 /* ---------- 渓流 ---------- */
 ['gigi','🐟','Japanese bullhead','ぎぎ',['stream','river'],'s',2,[15,25],'worm',4,E(10,40),'A brown catfish that makes a "gigi" sound with its fins.','ひれで「ギギッ」と 音を 出す 茶色の なまず。','sound は「音」。 make a sound で「音を 出す」',{t:'n'}],
 ['akaza','🐟','torrent catfish','あかざ',['stream'],'s',3,[6,10],'worm',2,N('小さな 赤い なまず。 かえそう'),'A tiny red catfish that hides under stones in fast water.','はやい 流れの 石の 下に かくれる 小さな 赤い なまず。','hide は「かくれる」。 under the stone で「石の 下に」',{t:'n'}],
 ['kamatsuka','🐟','pike gudgeon','かまつか',['stream','river'],'s',1,[12,20],'worm',5,E(8,25),'A fish that digs into the sand when it is scared.','こわいと 砂に もぐる 魚。','scared は「こわがって いる」。 dig into で「もぐりこむ」'],
 ['takahaya','🐟','Amur minnow','たかはや',['stream'],'s',1,[8,14],'worm',6,E(5,12),'A small brown fish of cool mountain streams.','つめたい 山の 川の 小さな 茶色の 魚。','cool は「すずしい・ひんやり」。 cold より やさしい'],
 ['oshorokoma','🐟','Dolly Varden','おしょろこま',['stream','ice'],'m',3,[20,35],'minnow',1.5,E(16,220),'A char with orange spots. It lives in very cold northern streams.','オレンジの 点の ある いわなの なかま。 北の とても つめたい 川に すむ。','spot は「点・もよう」。 spotted で「点もようの」'],
 ['shimadojo','🐟','striped spined loach','しまどじょう',['stream'],'s',2,[7,11],'worm',3,N('しまもようの どじょう。 かえそう'),'A loach with dark spots in a line. It has tiny spines near its eyes.','点が ならんだ どじょう。 目の 近くに 小さな とげが ある。','in a line で「一列に」。 line は「線・列」'],
 ['numaebi','🦐','freshwater shrimp','ぬまえび',['stream','lake'],'s',1,[2,4],'worm',6,N('すきとおった 小えび。 かえそう'),'A clear little shrimp that cleans moss from stones.','石の こけを きれいに する すきとおった 小さな えび。','clear は「すきとおった」。 clear water で「すんだ 水」'],
 ['kawanina','🐚','river snail','かわにな',['stream'],'s',1,[2,4],'worm',5,N('ほたるの 子の ごはん。 かえそう'),'A long snail. Firefly babies eat it, so fireflies live near it.','細長い まき貝。 ほたるの 子が 食べるので、 近くに ほたるが いる。','firefly は「ほたる」。 fire（火）＋ fly（とぶ もの）',{t:'n'}],
 ['brooktrout','🐟','brook trout','ブルックトラウト',['stream'],'m',3,[25,40],'spoon',1.5,E(18,260),'A beautiful trout with red spots in blue rings.','青い わの 中に 赤い 点の ある きれいな ます。','brook は「小川」。 stream と だいたい 同じ'],
 ['cutthroat','🐟','cutthroat trout','カットスロートトラウト',['stream','lake'],'m',3,[30,50],'spoon',1.2,E(20,280),'A trout with a red mark under its jaw.','あごの 下に 赤い しるしの ある ます。','jaw は「あご」。 mark は「しるし・あと」'],
 ['grayling','🐟','grayling','グレイリング',['stream'],'m',4,[30,45],'jig',.8,E(18,400),'A trout cousin with a big fin on its back like a flag.','せなかに 旗の ような 大きな ひれの ある ますの なかま。','flag は「旗」。 cousin は「いとこ・なかま」'],
 ['mugitsuku','🐟','mugitsuku minnow','むぎつく',['stream','river'],'s',2,[8,13],'worm',3,N('黒い 線の 小魚。 かえそう'),'A small fish with a black line. It lays eggs in other fish nests.','黒い 線の ある 小魚。 ほかの 魚の 巣に たまごを うむ。','nest は「巣」。 lay eggs で「たまごを うむ」'],
 /* ---------- 深海 ---------- */
 ['seatoad','🐸','sea toad','みどりふさあんこう',['deep'],'s',3,[10,20],'krill',2,N('海の かえる？ かえそう'),'A round deep-sea fish that walks on the sea floor with its fins.','ひれで 海の そこを 歩く まるい 深海魚。','toad は「ひきがえる」。 walk on the floor で「そこを 歩く」'],
 ['swallower','🐟','black swallower','おにぼうずぎす',['deep'],'s',4,[15,25],'kira',.8,N('自分より 大きな 魚を のむ！ かえそう'),'A small black fish that can swallow fish bigger than itself.','自分より 大きな 魚を のみこめる 小さな 黒い 魚。','swallow は「のみこむ」。 つばめも swallow だよ'],
 ['bristlemouth','🐟','bristlemouth','よこえそ',['deep'],'s',1,[3,7],'krill',6,N('世界で いちばん 多い 魚かも。 かえそう'),'A tiny glowing fish. There may be more of them than any other fish.','小さな 光る 魚。 世界で いちばん 数が 多い 魚かも しれない。','may be で「〜かも しれない」',{t:'n'}],
 ['cookiecutter','🦈','cookiecutter shark','だるまざめ',['deep'],'s',4,[30,45],'kira',.7,N('まるく かじる サメ。 かえそう'),'A small shark that bites round holes in big animals, like a cookie cutter.','大きな 動物に まるい あなを かじる 小さな サメ。 クッキーの 型みたい。','cookie cutter は「クッキーの 型」。 cut は「切る」'],
 ['yumekasago','🐟','blackbelly rosefish','ゆめかさご',['deep'],'m',2,[20,30],'krill',3,E(16,180),'A red rockfish with a black mouth. It lives in deep, dark water.','口の 中が 黒い 赤い かさご。 深くて 暗い 海に すむ。','dark は「暗い」。 darkness で「暗やみ」'],
 ['genge','🐟','eelpout','げんげ',['deep','ice'],'m',2,[20,30],'krill',3,E(10,90),'A soft, jelly-like fish. People once threw it away, but now it is a treat.','ぷるぷるの 魚。 むかしは すてられたけど、 いまは ごちそう。','throw away で「すてる」。 treat は「ごちそう」'],
 ['benizuwai','🦀','red snow crab','べにずわいがに',['deep'],'m',3,[10,15],'krill',1.5,E(22,420,'toasted'),'A bright red crab from very deep water. It is red even before cooking.','とても 深い 海の あかい かに。 ゆでる 前から 赤い。','before cooking で「料理する 前に」'],
 ['flashlightfish','🔦','flashlight fish','ひかりきんめ',['deep'],'s',4,[8,12],'kira',.8,N('目の 下が 光る！ かえそう'),'A fish with lights under its eyes. It can turn them on and off.','目の 下に ライトの ある 魚。 つけたり けしたり できる。','turn on / turn off で「つける・けす」',{t:'n'}],
 ['snipeeel','🐍','slender snipe eel','しぎうなぎ',['deep'],'m',3,[60,130],'krill',1.2,N('とても 細長い うなぎ。 かえそう'),'A very thin eel with a long beak like a bird.','鳥の くちばしの ような 長い 口の とても 細い うなぎ。','beak は「くちばし」。 slender は「ほっそりした」'],
 ['yeticrab','🦀','yeti crab','ゆきおとこがに',['deep'],'s',4,[12,16],'kira',.7,N('毛むくじゃらの かに！ かえそう'),'A white crab with hairy arms. It lives near hot water vents in the deep sea.','毛むくじゃらの うでの 白い かに。 深海の 熱い 水の ふき出し口の 近くに すむ。','hairy は「毛の 多い」。 hair は「毛・かみの毛」'],
 ['colossalsquid','🦑','colossal squid','だいおうほうずきいか',['deep'],'b',5,[400,1000],'kira',.15,N('海の 大怪物！ かえそう'),'The heaviest squid in the world. It has hooks on its arms.','世界で いちばん 重い いか。 うでに かぎづめが ある。','colossal は「ものすごく 大きい」。 heaviest は「いちばん 重い」',{hp:60}],
 ['sleepershark','🦈','Pacific sleeper shark','おんでんざめ',['deep','ice'],'b',4,[300,500],'kira',.3,N('ねむそうな 大きな サメ。 かえそう'),'A huge, slow shark of the cold deep sea. It moves like it is sleeping.','つめたい 深海の 大きくて ゆっくりな サメ。 ねている みたいに うごく。','sleeper は「ねる 人」。 sleep に er',{hp:50}],
 /* ---------- 湖 ---------- */
 ['nigorobuna','🐟','nigorobuna crucian carp','にごろぶな',['lake'],'m',2,[20,35],'paste',4,E(16,160),'A carp from Lake Biwa. It is used to make funa-zushi.','びわ湖の ふな。 ふなずしに つかわれる。','be used to make で「〜を 作るのに つかわれる」'],
 ['biwacatfish','🐟','Lake Biwa giant catfish','びわこおおなまず',['lake'],'b',4,[80,120],'minnow',.4,N('湖の 王さま！ かえそう'),'The biggest catfish in Japan. It lives only in Lake Biwa and nearby rivers.','日本で いちばん 大きな なまず。 びわ湖と その近くの 川だけに すむ。','only は「〜だけ」。 nearby は「近くの」',{t:'n',hp:44}],
 ['isaza','🐟','isaza goby','いさざ',['lake'],'s',2,[5,8],'worm',4,E(5,40),'A small goby found only in Lake Biwa. It is cooked with soy sauce.','びわ湖だけに いる 小さな はぜ。 しょうゆで にる。','found only in で「〜だけで 見つかる」'],
 ['herabuna','🐟','herabuna carp','へらぶな',['lake'],'m',2,[25,45],'paste',3,E(18,120),'A tall, flat carp. Many people enjoy fishing for it with special floats.','せの 高い 平たい ふな。 とくべつな うきで 釣りを たのしむ 人が 多い。','float は「うき」。 浮かぶ も float'],
 ['amemasu','🐟','white-spotted char','あめます',['lake','stream'],'m',3,[40,70],'spoon',1.2,E(22,300),'A big char with white spots. Some go to the sea and come back.','白い 点の 大きな いわな。 海へ 行って もどる ものも いる。','come back で「もどってくる」'],
 ['arcticchar','🐟','Arctic char','ほっきょくいわな',['lake','ice'],'m',3,[40,70],'spoon',1,E(22,340),'A char of the far north. In fall, its belly turns bright red.','北の はての いわな。 秋に おなかが あざやかな 赤に なる。','Arctic は「北極の」。 turn red で「赤く なる」',{mo:[9,10,11]}],
 ['smallmouth','🐟','smallmouth bass','スモールマウスバス',['lake','river'],'m',2,[25,45],'minnow',2,E(18,140),'A brown bass with a small mouth. It likes clear, rocky water.','口の 小さな 茶色の バス。 すんだ 岩の 多い 水が すき。','small mouth で「小さな 口」。 large mouth と くらべてね'],
 ['yellowperch','🐟','yellow perch','イエローパーチ',['lake'],'s',1,[15,25],'worm',5,E(10,50),'A yellow fish with dark bars. It swims in schools in big lakes.','こい しまの ある 黄色の 魚。 大きな 湖で むれで およぐ。','school は「学校」の ほかに「魚の むれ」'],
 ['bowfin','🐟','bowfin','ボウフィン',['lake'],'m',4,[50,80],'minnow',.6,N('大むかしから いる 魚。 かえそう'),'A very old kind of fish. It can breathe air when the water is bad.','とても 古い しゅるいの 魚。 水が わるいと 空気を すえる。','breathe は「いきを する」。 breath は「いき」'],
 ['ukigori','🐟','ukigori goby','うきごり',['lake','river'],'s',1,[8,12],'worm',5,N('ちょっと うく はぜ。 かえそう'),'A goby that floats a little above the bottom instead of resting on it.','そこに すわらずに 少し うかんで いる はぜ。','instead of で「〜の かわりに」'],
 ['zezera','🐟','zezera gudgeon','ぜぜら',['lake'],'s',2,[6,9],'worm',3,N('びわ湖の 小魚。 かえそう'),'A tiny fish of Lake Biwa. The father guards the eggs.','びわ湖の 小さな 魚。 お父さんが たまごを まもる。','guard は「まもる」。 ガードマンの ガード'],
 ['nileperch','🐟','Nile perch','ナイルパーチ',['lake'],'b',4,[100,180],'minnow',.3,E(46,1400),'A giant perch from African lakes. It can weigh more than 100 kg.','アフリカの 湖の 大きな パーチ。 100kg より 重く なる ことも。','weigh は「重さが ある」。 weight は「重さ」',{hp:46}],
 /* ---------- 流氷の海 ---------- */
 ['komai','🐟','saffron cod','こまい',['ice'],'s',1,[15,25],'krill',6,E(10,40),'A small cod caught through holes in the ice. It is dried and grilled.','氷の あなから 釣る 小さな たら。 干して やく。','through は「〜を 通って」。 through the ice で「氷を 通して」',{mo:[12,1,2,3]}],
 ['togekajika','🐟','great sculpin','とげかじか',['ice'],'m',2,[30,50],'krill',3,E(18,120),'A big sculpin with spines. It makes a rich hot pot.','とげの ある 大きな かじか。 こい だしの なべに なる。','hot pot は「なべ料理」。 rich は「こい・ゆたかな」'],
 ['kyuriuo','🐟','rainbow smelt','きゅうりうお',['ice'],'s',2,[15,20],'krill',4,E(8,50),'A smelt that smells like a cucumber!','きゅうりの においが する わかさぎの なかま！','smell like で「〜の においが する」。 cucumber は「きゅうり」'],
 ['chika','🐟','surf smelt','ちか',['ice','pier'],'s',1,[10,15],'krill',6,E(6,25),'A small silver smelt. People catch many from piers in winter.','小さな 銀色の わかさぎの なかま。 冬に 桟橋で たくさん 釣れる。','in winter で「冬に」。 in summer なら「夏に」',{mo:[11,12,1,2,3]}],
 ['aburagarei','🐟','Greenland halibut','あぶらがれい',['ice','deep'],'m',2,[40,70],'krill',2,E(22,200),'A deep-sea flatfish with a lot of fat. Both sides of its body are dark.','あぶらの 多い 深海の かれい。 体の 両がわが こい 色。','both sides で「両がわ」。 side は「がわ・面」'],
 ['hanasakigani','🦀','hanasaki crab','はなさきがに',['ice'],'m',4,[12,18],'krill',.8,E(26,700,'toasted'),'A spiky crab from Hokkaido. It turns bright red, like a flower, when cooked.','北海道の とげとげの かに。 ゆでると 花の ように まっ赤に なる。','when cooked で「料理すると」。 flower は「花」',{mo:[7,8,9]}],
 ['benizake','🐟','sockeye salmon','べにざけ',['ice','river'],'m',3,[50,65],'spoon',1.2,E(24,420),'A salmon that turns red with a green head when it goes up the river.','川を のぼるとき 体が 赤く 頭が 緑に なる さけ。','go up the river で「川を のぼる」',{mo:[7,8,9]}],
 ['karafutomasu','🐟','pink salmon','からふとます',['ice','river'],'m',2,[40,55],'spoon',2,E(20,240),'The smallest salmon. Males get a big hump on their backs.','いちばん 小さな さけ。 オスは せなかが 大きく もりあがる。','hump は「こぶ・もりあがり」。 ラクダの こぶも hump',{mo:[7,8,9]}],
 ['ginzake','🐟','coho salmon','ぎんざけ',['ice','sea'],'m',2,[50,70],'spoon',2,E(22,300),'A silver salmon. In Japan, many are raised in farms in the sea.','銀色の さけ。 日本では 海の いけすで 多く そだてられる。','farm は「農場」。 fish farm で「養しょく場」'],
 ['kingsalmon','🐟','king salmon','ますのすけ',['ice','sea'],'b',4,[80,120],'spoon',.5,E(40,1200),'The biggest salmon. In English it is called the king of salmon.','いちばん 大きな さけ。 英語では さけの 王さまと よばれる。','be called で「〜と よばれる」',{hp:44}],
 ['greenlandshark','🦈','Greenland shark','にしおんでんざめ',['ice'],'b',5,[400,600],'kira',.15,N('400年 生きるかも！ かえそう'),'A giant, slow shark. It may live for more than 400 years!','大きくて ゆっくりな サメ。 400年 いじょう 生きるかも しれない！','live for 400 years で「400年 生きる」',{hp:60}],
 ['amaebi','🦐','northern shrimp','あまえび',['ice','deep'],'s',2,[10,13],'krill',3,E(10,120),'A red shrimp that tastes sweet. It is called "sweet shrimp" in Japanese.','あまい 味の 赤い えび。 日本語で「あまえび」。','taste sweet で「あまい 味が する」'],
 /* ---------- マングローブ ---------- */
 ['tobihaze','🐟','barred mudskipper','みなみとびはぜ',['mangrove'],'s',1,[6,10],'worm',6,N('どろの 上を ぴょん！ かえそう'),'A goby that hops on the mud at low tide.','しおが ひいた どろの 上を ぴょんぴょん はねる はぜ。','hop は「ぴょんと はねる」。 low tide で「ひきしお」'],
 ['soldiercrab','🦀','soldier crab','みなみこめつきがに',['mangrove','sand'],'s',2,[1,2],'worm',4,N('へいたいの ように 行進！ かえそう'),'A small blue crab that walks forward in big groups like soldiers.','へいたいの ように 大ぜいで 前に 歩く 小さな 青い かに。','soldier は「へいたい」。 forward は「前へ」'],
 ['landcrab','🦀','land crab','おかがに',['mangrove'],'m',3,[8,12],'worm',1.5,N('陸で くらす かに。 かえそう'),'A purple crab that lives on land. It goes to the sea to lay eggs.','陸で くらす むらさきの かに。 たまごを うみに 海へ 行く。','land は「陸」。 on land で「陸で」',{t:'n'}],
 ['kotohiki','🐟','jarbua terapon','ことひき',['mangrove','river'],'s',1,[15,25],'worm',5,E(10,40),'A striped fish that makes a "grunt" sound like a koto.','しまもようで、 ことの ような 音を 出す 魚。','grunt は「ブーブー いう 声」'],
 ['gingameaji','🐟','bigeye trevally','ぎんがめあじ',['mangrove','cove'],'m',2,[40,70],'minnow',2,E(22,240),'A silver jack with big eyes. Young ones live in mangroves.','大きな 目の 銀色の あじ。 子どもは マングローブに すむ。','young ones で「子どもたち」'],
 ['minamikurodai','🐟','pikey bream','みなみくろだい',['mangrove','river'],'m',2,[30,45],'paste',2,E(18,220),'A black sea bream of southern rivers and mangroves.','南の 川や マングローブの くろだい。','southern は「南の」。 south は「南」'],
 ['oounagi','🐍','giant mottled eel','おおうなぎ',['mangrove','river'],'b',4,[100,150],'minnow',.4,N('まだらの 大うなぎ！ かえそう'),'A huge spotted eel. It can grow longer than a person.','大きな まだらもようの うなぎ。 人より 長く なる ことも。','longer than で「〜より 長い」',{t:'n',hp:42}],
 ['killifish','🐟','mangrove killifish','マングローブキリフィッシュ',['mangrove'],'s',3,[4,7],'worm',2,N('木の 中でも 生きる！ かえそう'),'A tiny fish that can live in wet logs out of water for weeks.','水の 外の しめった 木の 中で 何週間も 生きられる 小さな 魚。','out of water で「水の 外で」'],
 ['akame','🐟','Japanese barramundi','あかめ',['mangrove','river'],'b',5,[80,130],'minnow',.25,N('目が 赤く 光る まぼろしの 魚。 かえそう'),'A rare, giant fish. Its eyes shine red in the light.','めずらしい 大きな 魚。 光が あたると 目が 赤く 光る。','shine は「光る」。 sunshine で「日の 光」',{t:'n',hp:48}],
 ['shimaisaki','🐟','striped trumpeter','しまいさき',['mangrove','pier'],'s',1,[15,25],'worm',5,E(10,45),'A fish with black stripes. It makes a "gu-gu" sound when caught.','黒い しまの 魚。 つられると「グーグー」 鳴く。','when caught で「つられると」'],
 ['sailfinmolly','🐟','sailfin molly','セイルフィンモーリー',['mangrove'],'s',2,[6,10],'worm',3,N('ほの ような せびれ。 かえそう'),'A small fish with a big back fin like the sail of a boat.','船の ほの ような 大きな せびれの 小さな 魚。','sail は「ほ」。 sailboat で「ヨット」'],
 ['hirugishijimi','🐚','mangrove clam','ひるぎしじみ',['mangrove'],'s',2,[6,10],'worm',3,E(8,60),'A big clam that lives in the mud of mangrove forests.','マングローブの 林の どろの 中に すむ 大きな 貝。','forest は「森・林」。 mud は「どろ」'],
 /* ---------- 地底湖 ---------- */
 ['cavecrab','🦀','cave crab','どうくつがに',['cave'],'s',3,[2,4],'worm',2,N('白い 小さな かに。 かえそう'),'A pale crab that lives in dark caves near the sea.','海の 近くの 暗い 洞くつに すむ 白っぽい かに。','pale は「色が うすい・青白い」'],
 ['caveloach','🐟','cave loach','どうくつどじょう',['cave'],'s',3,[5,8],'worm',2,N('すきとおった どじょう。 かえそう'),'A see-through loach that finds food by touch.','さわって 食べ物を さがす すきとおった どじょう。','by touch で「さわって」。 touch は「さわる」'],
 ['gwshrimp','🦐','groundwater shrimp','ちかすいえび',['cave'],'s',2,[1,2],'worm',4,N('地下水の 小さな えび。 かえそう'),'A tiny shrimp that lives in water under the ground.','地面の 下の 水に すむ とても 小さな えび。','under the ground で「地面の 下」'],
 ['caveamphipod','🦐','cave amphipod','どうくつよこえび',['cave'],'s',1,[1,2],'worm',6,N('よこに すすむ えび。 かえそう'),'A tiny white shrimp-like animal that swims on its side.','よこに なって およぐ 白い 小さな えびの ような 生きもの。','on its side で「よこに なって」'],
 ['cavesnail','🐚','cave snail','どうくつまきがい',['cave'],'s',2,[0.3,0.6],'worm',3,N('ごまより 小さい 貝。 かえそう'),'A snail smaller than a sesame seed. It has no color.','ごまより 小さい まき貝。 色が ない。','smaller than で「〜より 小さい」。 seed は「たね」'],
 ['idomimizuhaze','🐟','well worm goby','いどみみずはぜ',['cave'],'s',4,[3,5],'kira',1,N('井戸で 見つかった はぜ。 かえそう'),'A thin, pale goby found in wells and water under the beach.','井戸や 浜の 下の 水で 見つかる 細くて 白っぽい はぜ。','well は「井戸」。 「よく」の well と 同じ つづり'],
 ['doctorfish','🐟','doctor fish','ドクターフィッシュ',['cave','lake'],'s',2,[8,12],'worm',3,N('足の 角質を 食べる 魚。 かえそう'),'A fish from warm springs. It nibbles dead skin on people\'s feet.','あたたかい いずみの 魚。 人の 足の 古い 皮を つつく。','nibble は「少しずつ かじる」。 spring は「いずみ」'],
 ['cavecrystal','💎','cave crystal','洞くつの 水晶',['cave'],'s',3,[0,0],'kira',.8,{junk:1,gold:150,p:0,no:'きらきら 光ってる！'},'A clear crystal from the bottom of the cave lake.','地底湖の そこに あった すきとおった 水晶。','crystal は「水晶・結晶」。 clear crystal で「すきとおった 水晶」'],
 /* ---------- 岩場 ---------- */
 ['kujime','🐟','spotty-bellied greenling','くじめ',['rock'],'s',1,[15,25],'worm',5,E(12,40),'A small cousin of the fat greenling. Its tail is round.','あいなめの 小さな なかま。 しっぽが まるい。','round は「まるい」。 square は「四角い」'],
 ['anahaze','🐟','anahaze sculpin','あなはぜ',['rock'],'s',1,[8,15],'worm',5,N('岩の あなの 小魚。 かえそう'),'A small fish that hides in holes in the rocks.','岩の あなに かくれる 小さな 魚。','hole は「あな」。 holes in the rocks で「岩の あな」'],
 ['haokoze','🐟','haokoze waspfish','はおこぜ',['rock'],'s',2,[5,10],'worm',3,N('どくの とげ！ さわらないで かえそう'),'A small fish with poison spines on its back. Do not touch it!','せなかに どくの とげの ある 小さな 魚。 さわらないで！','Do not touch で「さわらないで」。 命令文だよ'],
 ['nijiginpo','🐟','nijiginpo blenny','にじぎんぽ',['rock','pier'],'s',1,[5,8],'worm',4,N('貝がらの 家に すむ。 かえそう'),'A small blenny that lives in empty shells and cans.','からの 貝がらや かんに すむ 小さな ぎんぽ。','empty は「からっぽの」。 an empty can で「から かん」'],
 ['ohagurobera','🐟','ohaguro wrasse','おはぐろべら',['rock'],'s',1,[10,15],'worm',5,N('黒っぽい べら。 かえそう'),'A dark wrasse. Its name comes from black-dyed teeth of old Japan.','黒っぽい べら。 名前は むかしの 日本の 黒い 歯の おしゃれから。','come from で「〜から きている」'],
 ['kagokakidai','🐠','stripey','かごかきだい',['rock','cove'],'s',2,[10,15],'krill',3,N('黄色と 黒の しま。 かえそう'),'A yellow fish with black stripes. It looks like a tropical fish.','黒い しまの 黄色の 魚。 熱帯魚 みたい。','tropical は「熱帯の」'],
 /* ---------- 桟橋 ---------- */
 ['sappa','🐟','big-eyed herring','さっぱ',['pier'],'s',1,[10,15],'krill',7,E(6,15),'A small flat herring. It is pickled in vinegar.','小さな 平たい にしんの なかま。 すに つける。','vinegar は「す」。 pickle は「つけもの・つける」'],
 ['nenbutsudai','🐟','half-lined cardinal','ねんぶつだい',['pier','rock'],'s',1,[6,10],'krill',6,N('口で たまごを まもる。 かえそう'),'A small red fish. The father keeps the eggs in his mouth.','小さな 赤い 魚。 お父さんが たまごを 口の 中で まもる。','keep は「とっておく・もつ」',{t:'n'}],
 ['hiiragi','🐟','spotnape ponyfish','ひいらぎ',['pier','river'],'s',1,[6,10],'krill',5,E(5,15),'A small, slimy fish whose belly glows. It makes a sound with its teeth.','おなかが 光る ぬるぬるの 小魚。 歯で 音を 出す。','slimy は「ぬるぬるの」'],
 ['kusafugu','🐡','grass puffer','くさふぐ',['pier','sand'],'s',1,[8,14],'worm',6,N('どくが ある！ かえそう'),'A small puffer that eats bait very well. It is poisonous.','えさを よく 食べる 小さな ふぐ。 どくが ある。','poisonous は「どくの ある」。 poison は「どく」'],
 ['flagtail','🐟','barred flagtail','ぎんゆごい',['pier','cove'],'s',2,[15,22],'krill',3,E(8,40),'A silver fish with a striped tail like a flag.','旗の ような しまの しっぽの 銀色の 魚。','tail は「しっぽ」'],
 ['mekki','🐟','young trevally','めっき',['pier','river'],'s',2,[12,20],'spoon',3,E(8,45),'Young jacks that come from the south in fall. They chase lures fast.','秋に 南から くる あじの 子ども。 ルアーを はやく おいかける。','chase は「おいかける」',{mo:[9,10,11]}],
 /* ---------- 砂浜 ---------- */
 ['hoshigarei','🐟','spotted halibut','ほしがれい',['sand'],'m',4,[30,50],'worm',.8,E(22,700),'A rare flatfish with black spots on its fins. It is very expensive.','ひれに 黒い 点の ある めずらしい かれい。 とても 高い。','expensive は「ねだんが 高い」。 cheap は「安い」'],
 ['kyusen','🐠','multicolorfin rainbowfish','きゅうせん',['sand','rock'],'s',1,[15,22],'worm',6,E(8,30),'A colorful wrasse. It sleeps under the sand at night.','色とりどりの べら。 夜は 砂の 下で ねる。','at night で「夜に」。 sleep under で「〜の 下で ねる」'],
 ['toragisu','🐟','grub fish','とらぎす',['sand'],'s',1,[12,18],'worm',5,E(8,30),'A fish with tiger stripes that sits on the sand and waits.','とらの ような しまで、 砂の 上に すわって まつ 魚。','tiger は「とら」'],
 ['asari','🐚','littleneck clam','あさり',['sand'],'s',1,[3,5],'worm',6,E(6,20),'A small clam. You can dig for it on the beach at low tide.','小さな 貝。 ひきしおの 浜で ほって とれる。','dig for で「〜を ほって さがす」',{mo:[3,4,5]}],
 ['bakagai','🐚','surf clam','ばかがい',['sand'],'s',1,[7,10],'worm',4,E(8,40),'A clam that sticks out its orange foot like a tongue.','オレンジの 足を 舌の ように 出す 貝。','stick out で「つき出す」。 tongue は「舌」'],
 ['gazami','🦀','swimming crab','がざみ',['sand','pier'],'m',2,[15,25],'krill',2,E(18,300,'toasted'),'A crab with paddle legs. It can swim fast.','オールの ような 足の かに。 はやく およげる。','paddle は「オール・かい」。 paddle で こぐ'],
 /* ---------- 河口 ---------- */
 ['maruta','🐟','big-scaled redfin','まるた',['river'],'m',1,[30,45],'worm',4,E(14,40),'A big dace that goes up rivers from the sea in spring.','春に 海から 川を のぼる 大きな うぐい。','in spring で「春に」',{mo:[3,4,5]}],
 ['hakuren','🐟','silver carp','はくれん',['river','lake'],'b',3,[80,110],'paste',.6,N('とびはねる 大きな こい。 かえそう'),'A big silver carp that jumps out of the water when it is scared.','おどろくと 水から とびはねる 大きな 銀色の こい。','jump out of で「〜から とび出す」',{hp:40}],
 ['kawaanago','🐟','dusky sleeper','かわあなご',['river'],'s',2,[15,25],'worm',3,E(10,60),'A brown goby-like fish. It hides in rocks and waits for food.','岩に かくれて 食べ物を まつ 茶色の はぜの なかま。','wait for で「〜を まつ」',{t:'n'}],
 ['yamanokami','🐟','roughskin sculpin','やまのかみ',['river'],'s',4,[10,15],'worm',.8,N('めずらしい かじか。 かえそう'),'A rare sculpin with orange stripes. It is a protected animal.','オレンジの しまの めずらしい かじか。 まもられて いる 生きもの。','protect は「まもる」。 protected で「まもられた」'],
 ['ayukake','🐟','fourspine sculpin','あゆかけ',['river'],'s',3,[15,25],'worm',1.5,N('えらの とげで あゆを ひっかける？ かえそう'),'A sculpin with hooks on its gills. People say it can hook sweetfish.','えらに かぎの ある かじか。 あゆを ひっかけると 言われる。','People say で「〜と 言われて いる」'],
 ['wataka','🐟','wataka','わたか',['river','lake'],'s',2,[15,25],'worm',4,E(8,40),'A silver fish that eats water plants, like a horse eats grass.','馬が 草を 食べる ように 水草を 食べる 銀色の 魚。','plant は「植物」。 water plant で「水草」'],
 /* ---------- 沖 ---------- */
 ['hagatsuo','🐟','striped bonito','はがつお',['sea'],'m',2,[40,60],'jig',2,E(20,200),'A bonito with big teeth and stripes on its back.','大きな 歯と せなかに しまの ある かつお。','tooth は「歯」。 2本 いじょうは teeth'],
 ['soudagatsuo','🐟','frigate tuna','そうだがつお',['sea'],'m',1,[30,45],'jig',4,E(18,80),'A small tuna. It is used to make dashi flakes.','小さな まぐろの なかま。 だしの けずりぶしに なる。','flake は「うすい かけら」。 corn flakes の flake'],
 ['tsumuburi','🐟','rainbow runner','つむぶり',['sea','cove'],'m',3,[50,80],'jig',1.2,E(24,320),'A long, fast fish with blue and yellow lines like a rainbow.','にじの ような 青と 黄色の 線の、 細長い はやい 魚。','runner は「走る 人」。 run に ner'],
 ['usubahagi','🐟','unicorn leatherjacket','うすばはぎ',['sea','pier'],'m',2,[40,60],'krill',2,E(18,160),'A big, thin filefish. It drifts with seaweed in the open sea.','大きくて うすい かわはぎ。 沖で 海そうと いっしょに ただよう。','drift は「ただよう」'],
 /* ---------- 入り江 ---------- */
 ['pinkclown','🐠','pink anemonefish','はなびらくまのみ',['cove'],'s',3,[7,10],'krill',1.5,N('ピンクの くまのみ。 かえそう'),'A pink clownfish with a thin white line on its back. It lives in a sea anemone.','せなかに 細い 白い 線の ある ピンクの くまのみ。 いそぎんちゃくに すむ。','anemone は「いそぎんちゃく」。 sea anemone とも いう'],
 ['onihitode','⭐','crown-of-thorns starfish','おにひとで',['cove'],'m',2,[25,40],'krill',2,N('とげだらけ！ さわらないで かえそう'),'A big starfish covered with poison spines. It eats coral.','どくの とげに おおわれた 大きな ひとで。 さんごを 食べる。','crown は「王かん」。 thorn は「とげ」'],
 ['hekoayu','🐟','razorfish','へこあゆ',['cove'],'s',3,[10,15],'krill',2,N('さかだちで およぐ！ かえそう'),'A thin fish that swims standing on its head!','さかだちで およぐ 細い 魚！','stand on its head で「さかだちする」'],
 ['nishikiebi','🦞','painted spiny lobster','にしきえび',['cove','rock'],'m',4,[30,50],'krill',.8,E(30,900,'toasted'),'A spiny lobster with beautiful painted colors.','絵の ぐで ぬった ような きれいな 色の いせえび。','painted は「ぬられた」。 paint は「ペンキ・えのぐで ぬる」',{t:'n'}],
];
const FIX={worm:'worm',krill:'krill',paste:'paste',minnow:'minnow',spoon:'spoon',jig:'jig',kira:'kira',egi:'egi'};
A.forEach(a=>{const [id,ico,en,ja,sp,c,r,z,bt,w,k,d,dj,m,o]=a;
  const x=Object.assign({id,ico,en,ja,sp,c,r,z,bt:FIX[bt],w},k,{d,dj,m},o||{});
  if(!x.no&&!x.junk&&!x.hp)x.hp=Math.round(z[1]/2+6);
  if(x.no||x.junk){delete x.v;delete x.hp}
  FISH_LIST.push(x)});
})();
