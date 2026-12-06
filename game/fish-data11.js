/* 🎣 つりの データ 追加 その10（12/6 ユーザー「メジャーな魚は全部入った？」→「追加して」）
   有名なのに まだ いなかった 10しゅ。 かたちは fish-data8.js と 同じ */
(()=>{
const E=(hp,p,v)=>({hp,p,v:v||'grilled'}),N=no=>({no,p:0});
const A=[
 ['hamo','🐍','daggertooth pike conger','はも',['pier','sea'],'m',3,[60,120],'krill',1.5,E(26,380),'A long eel with very sharp teeth. In Kyoto, people eat it in summer.','とても するどい 歯の 長い うなぎの なかま。 京都では 夏に 食べる。','sharp teeth で「するどい 歯」。 teeth は tooth の ふくすう',{t:'n',mo:[6,7,8]}],
 ['piranha','🐟','red-bellied piranha','ピラニア',['mangrove','lake'],'s',3,[20,30],'krill',1.5,E(12,120),'A fish from South America with very sharp teeth. It has a red belly.','とても するどい 歯の 南アメリカの 魚。 おなかが 赤い。','belly は「おなか」。 red-bellied で「おなかの 赤い」'],
 ['electriceel','⚡','electric eel','デンキウナギ',['mangrove','lake'],'b',4,[100,200],'minnow',.5,N('ビリビリ！ さわらずに そっと かえそう'),'A long fish that makes strong electricity to stun other fish.','強い 電気を 出して ほかの 魚を しびれさせる 長い 魚。','electricity は「電気」。 electric で「電気の」',{t:'n'}],
 ['arowana','🐉','silver arowana','アロワナ',['mangrove','lake'],'b',4,[60,100],'minnow',.6,N('ドラゴンみたいな 魚！ かえそう'),'A long silver fish that can jump out of the water to catch bugs.','水から とびだして 虫を つかまえる 長い 銀色の 魚。','jump out of で「〜から とびだす」'],
 ['oscar','🐟','oscar','オスカー',['mangrove','lake'],'m',3,[25,35],'worm',1.5,N('かしこい 顔の 魚。 かえそう'),'A smart cichlid with an orange eye spot on its tail.','しっぽに オレンジの 目玉もようの ある かしこい シクリッド。','smart は「かしこい」。 tail は「しっぽ」'],
 ['discus','🔵','discus','ディスカス',['mangrove'],'m',4,[15,20],'worm',.8,N('まるい おさらの 魚！ かえそう'),'A round, flat fish like a plate. It is called the king of aquarium fish.','おさらの ように まるくて 平たい 魚。 熱帯魚の 王さまと よばれる。','aquarium は「水そう」。 king は「王さま」'],
 ['neontetra','💙','neon tetra','ネオンテトラ',['mangrove'],'s',2,[2,4],'worm',5,N('ちいさくて キラキラ。 かえそう'),'A tiny fish with a shiny blue line like a neon light.','ネオンの ように 光る 青い 線の 小さな 魚。','shiny は「きらきら 光る」'],
 ['betta','🎀','betta','ベタ',['mangrove'],'s',3,[5,7],'worm',2,N('ひらひらの ひれ！ かえそう'),'A small fish with long, colorful fins. Two males will fight, so people keep one alone.','長くて 色あざやかな ひれの 小さな 魚。 オスどうしは けんかするので 1ぴきで かう。','fight は「たたかう・けんかする」。 alone は「1人で」'],
 ['guppy','🐠','guppy','グッピー',['mangrove','river'],'s',1,[2,4],'worm',6,N('しっぽが カラフル。 かえそう'),'A tiny fish with a colorful tail. It has babies, not eggs.','しっぽが カラフルな 小さな 魚。 たまごでなく 赤ちゃんを うむ。','not eggs で「たまごでは なく」'],
 ['nishikigoi','🎏','koi','にしきごい',['lake','river'],'b',4,[50,80],'paste',.6,N('きれいな もよう！ かえそう'),'A carp with beautiful red, white and black colors. Koi is also an English word.','赤・白・黒の きれいな 色の こい。 Koi は 英語でも つうじる。','also は「〜も」。 koi は 英語でも koi'],
];
A.forEach(a=>{const [id,ico,en,ja,sp,c,r,z,bt,w,k,d,dj,m,o]=a;
  const x=Object.assign({id,ico,en,ja,sp,c,r,z,bt,w},k,{d,dj,m},o||{});
  if(x.no||x.junk){delete x.v;delete x.hp}
  FISH_LIST.push(x)});
})();
