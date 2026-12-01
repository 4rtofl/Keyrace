import type { GameMode, PromptItem } from './types.js';

const JA_PROMPTS: PromptItem[] = [
  // Easy (35): 短く平易で打ちやすい文
  { id: 'ja-e01', difficulty: 'easy', display: '朝の日差しが暖かい', kana: 'あさのひざしがあたたかい', target: 'asanohizashigaatatakai' },
  { id: 'ja-e02', difficulty: 'easy', display: '青い空を鳥が飛ぶ', kana: 'あおいそらをとりがとぶ', target: 'aoisorawotorigatobu' },
  { id: 'ja-e03', difficulty: 'easy', display: '静かな夜に音楽を聴く', kana: 'しずかなよるにおんがくをきく', target: 'shizukanayoruniongakuwokiku' },
  { id: 'ja-e04', difficulty: 'easy', display: '冷たい水を一杯飲む', kana: 'つめたいみずをいっぱいのむ', target: 'tsumetaimizuwoippainomu' },
  { id: 'ja-e05', difficulty: 'easy', display: '窓を開けて風を入れる', kana: 'まどをあけてかぜをいれる', target: 'madowoaketekazewoireru' },
  { id: 'ja-e06', difficulty: 'easy', display: '白い雲がゆっくり流れる', kana: 'しろいくもがゆっくりながれる', target: 'shiroikumogayukkurinagareru' },
  { id: 'ja-e07', difficulty: 'easy', display: '机の上をきれいに片付ける', kana: 'つくえのうえをきれいにかたづける', target: 'tsukuenouewokireinikatadukeru' },
  { id: 'ja-e08', difficulty: 'easy', display: '駅まで歩いて十分かかる', kana: 'えきまであるいてじゅっぷんかかる', target: 'ekimadearuitejuppunkakaru' },
  { id: 'ja-e09', difficulty: 'easy', display: '温かいお茶をゆっくり飲む', kana: 'あたたかいおちゃをゆっくりのむ', target: 'atatakaiochawoyukkurinomu' },
  { id: 'ja-e10', difficulty: 'easy', display: '小さな花に水をあげる', kana: 'ちいさなはなにみずをあげる', target: 'chiisanahananimizuwoageru' },
  { id: 'ja-e11', difficulty: 'easy', display: '猫が椅子の上で眠る', kana: 'ねこがいすのうえでねむる', target: 'nekogaisunouedenemuru' },
  { id: 'ja-e12', difficulty: 'easy', display: '新しいノートを開く', kana: 'あたらしいのーとをひらく', target: 'atarashiino-towohiraku' },
  { id: 'ja-e13', difficulty: 'easy', display: '雨がやんで虹が出た', kana: 'あめがやんでにじがでた', target: 'amegayandenijigadeta' },
  { id: 'ja-e14', difficulty: 'easy', display: '公園のベンチで本を読む', kana: 'こうえんのべんちでほんをよむ', target: 'kouennnobenchidehonwoyomu' },
  { id: 'ja-e15', difficulty: 'easy', display: '今夜は月がとても明るい', kana: 'こんやはつきがとてもあかるい', target: 'konnyahatsukigatotemoakarui' },
  { id: 'ja-e16', difficulty: 'easy', display: '指を動かして感覚をつかむ', kana: 'ゆびをうごかしてかんかくをつかむ', target: 'yubiwougokashitekankakuwotsukamu' },
  { id: 'ja-e17', difficulty: 'easy', display: '同じリズムで打ち続ける', kana: 'おなじりずむでうちつづける', target: 'onajirizumudeuchitsudukeru' },
  { id: 'ja-e18', difficulty: 'easy', display: '画面の文字をよく見る', kana: 'がめんのもじをよくみる', target: 'gamennnomojiwoyokumiru' },
  { id: 'ja-e19', difficulty: 'easy', display: '深呼吸して気持ちを落ち着ける', kana: 'しんこきゅうしてきもちをおちつける', target: 'shinkokyuushitekimochiwoochitsukeru' },
  { id: 'ja-e20', difficulty: 'easy', display: '春の風が心地よく吹く', kana: 'はるのかぜがここちよくふく', target: 'harunokazegakokochiyokufuku' },
  { id: 'ja-e21', difficulty: 'easy', display: '海の音が遠くから聞こえる', kana: 'うみのおとがとおくからきこえる', target: 'uminootogatookukarakikoeru' },
  { id: 'ja-e22', difficulty: 'easy', display: '時計の針が十二時を指す', kana: 'とけいのはりがじゅうにじをさす', target: 'tokeinoharigajuunijiwosasu' },
  { id: 'ja-e23', difficulty: 'easy', display: '焼きたてのパンが美味しい', kana: 'やきたてのぱんがおいしい', target: 'yakitatenopangaoishii' },
  { id: 'ja-e24', difficulty: 'easy', display: '友達と駅の前で待ち合わせる', kana: 'ともだちとえきのまえでまちあわせる', target: 'tomodachitoekinomaedemachiawaseru' },
  { id: 'ja-e25', difficulty: 'easy', display: '休日の午後は映画を観る', kana: 'きゅうじつのごごはえいがをみる', target: 'kyuujitsunogogohaeigawomiru' },
  { id: 'ja-e26', difficulty: 'easy', display: '木陰に入ると涼しくなる', kana: 'こかげにはいるとすずしくなる', target: 'kokagenihairutosuzushikunaru' },
  { id: 'ja-e27', difficulty: 'easy', display: '電車の窓から街を見る', kana: 'でんしゃのまどからまちをみる', target: 'denshanomadokaramachiwomiru' },
  { id: 'ja-e28', difficulty: 'easy', display: '星が夜空に光っている', kana: 'ほしがよぞらにひかっている', target: 'hoshigayozoranihikatteiru' },
  { id: 'ja-e29', difficulty: 'easy', display: '朝の散歩は気分がいい', kana: 'あさのさんぽはきぶんがいい', target: 'asanosanpohakibungaii' },
  { id: 'ja-e30', difficulty: 'easy', display: '肩の力を抜いて座る', kana: 'かたのちからをぬいてすわる', target: 'katanochikarawonuitesuwaru' },
  { id: 'ja-e31', difficulty: 'easy', display: '次の単語へ目を移す', kana: 'つぎのたんごへめをうつす', target: 'tsuginotangohemewoutsusu' },
  { id: 'ja-e32', difficulty: 'easy', display: '手元の音だけが響く', kana: 'てもとのおとだけがひびく', target: 'temotonootodakegahibiku' },
  { id: 'ja-e33', difficulty: 'easy', display: '白い紙に文字を書く', kana: 'しろいかみにもじをかく', target: 'shiroikaminimojiwokaku' },
  { id: 'ja-e34', difficulty: 'easy', display: '秋の空は高く澄んでいる', kana: 'あきのそらはたかくすんでいる', target: 'akinosorahatakakusundeiru' },
  { id: 'ja-e35', difficulty: 'easy', display: '毎日の練習が力になる', kana: 'まいにちのれんしゅうがちからになる', target: 'mainichinorenshuugachikaraninaru' },

  // Medium (35): 少し難しめの中文
  { id: 'ja-m01', difficulty: 'medium', display: '正確な打鍵が速度を連れてくる', ruby: '正確な{打鍵|だけん}が速度を連れてくる', kana: 'せいかくなだけんがそくどをつれてくる', target: 'seikakunadakengasokudowotsuretekuru' },
  { id: 'ja-m02', difficulty: 'medium', display: '迷いなく指先を次の文字へ運ぶ', kana: 'まよいなくゆびさきをつぎのもじへはこぶ', target: 'mayoinakuyubisakiwotsuginomojihehakobu' },
  { id: 'ja-m03', difficulty: 'medium', display: '短い呼吸を整えてから打ち始める', kana: 'みじかいこきゅうをととのえてからうちはじめる', target: 'mijikaikokyuuwototonoetekarauchihajimeru' },
  { id: 'ja-m04', difficulty: 'medium', display: '焦るほど誤入力は静かに増えていく', kana: 'あせるほどごにゅうりょくはしずかにふえていく', target: 'aseruhodogonyuuryokuhashizukanifueteiku' },
  { id: 'ja-m05', difficulty: 'medium', display: '画面の端に並んだ記録を確かめる', kana: 'がめんのはしにならんだきろくをたしかめる', target: 'gamennnohashininarandakirokuwotashikameru' },
  { id: 'ja-m06', difficulty: 'medium', display: '手元のリズムがそのまま得点になる', kana: 'てもとのりずむがそのままとくてんになる', target: 'temotonorizumugasonomamatokutennninaru' },
  { id: 'ja-m07', difficulty: 'medium', display: '雨上がりの舗道に街灯が映っている', ruby: '雨上がりの{舗道|ほどう}に{街灯|がいとう}が映っている', kana: 'あめあがりのほどうにがいとうがうつっている', target: 'ameagarinohodounigaitougautsutteiru' },
  { id: 'ja-m08', difficulty: 'medium', display: 'わずかな遅延も許さない通信設計', ruby: 'わずかな{遅延|ちえん}も許さない通信設計', kana: 'わずかなちえんもゆるさないつうしんせっけい', target: 'wazukanachienmoyurusanaitsuushinsekkei' },
  { id: 'ja-m09', difficulty: 'medium', display: '一定の間隔で刻まれるタイマーの音', kana: 'いっていのかんかくできざまれるたいまーのおと', target: 'itteinokankakudekizamarerutaima-nooto' },
  { id: 'ja-m10', difficulty: 'medium', display: '無駄な動きを省いた入力が一番速い', ruby: '無駄な動きを{省|はぶ}いた入力が一番速い', kana: 'むだなうごきをはぶいたにゅうりょくがいちばんはやい', target: 'mudanaugokiwohabuitanyuuryokugaichibanhayai' },
  { id: 'ja-m11', difficulty: 'medium', display: '数字と英字の切り替えを滑らかにする', ruby: '数字と英字の切り替えを{滑|なめ}らかにする', kana: 'すうじとえいじのきりかえをなめらかにする', target: 'suujitoeijinokirikaewonamerakanisuru' },
  { id: 'ja-m12', difficulty: 'medium', display: '一度のミスで止まらず次の打鍵へ移る', ruby: '一度のミスで止まらず次の{打鍵|だけん}へ移る', kana: 'いちどのみすでとまらずつぎのだけんへうつる', target: 'ichidonomisudetomarazutsuginodakenheutsuru' },
  { id: 'ja-m13', difficulty: 'medium', display: '部屋の空気が静まりカウントがゼロになる', kana: 'へやのくうきがしずまりかうんとがぜろになる', target: 'heyanokuukigashizumarikauntogazeroninaru' },
  { id: 'ja-m14', difficulty: 'medium', display: '春一番が桜並木のつぼみを揺らした', ruby: '春一番が桜並木のつぼみを{揺|ゆ}らした', kana: 'はるいちばんがさくらなみきのつぼみをゆらした', target: 'haruichibangasakuranamikinotsubomiwoyurashita' },
  { id: 'ja-m15', difficulty: 'medium', display: '入道雲の向こうから遠い雷鳴が響く', ruby: '{入道雲|にゅうどうぐも}の向こうから遠い{雷鳴|らいめい}が響く', kana: 'にゅうどうぐものむこうからとおいらいめいがひびく', target: 'nyuudougumonomukoukaratooiraimeigahibiku' },
  { id: 'ja-m16', difficulty: 'medium', display: '冬の朝は白い息を吐きながら駅へ歩く', kana: 'ふゆのあさはしろいいきをはきながらえきへあるく', target: 'fuyunoasahashiroiikiwohakinagaraekihearuku' },
  { id: 'ja-m17', difficulty: 'medium', display: '始発電車に揺られて海辺の町へ向かう', ruby: '始発電車に{揺|ゆ}られて海辺の町へ向かう', kana: 'しはつでんしゃにゆられてうみべのまちへむかう', target: 'shihatsudenshaniyurareteumibenomachihemukau' },
  { id: 'ja-m18', difficulty: 'medium', display: '図書館の窓際で分厚い辞典を開く', ruby: '図書館の{窓際|まどぎわ}で{分厚|ぶあつ}い辞典を開く', kana: 'としょかんのまどぎわでぶあついじてんをひらく', target: 'toshokannnomadogiwadebuatsuijitenwohiraku' },
  { id: 'ja-m19', difficulty: 'medium', display: '夕暮れの川沿いを自転車で走り抜ける', kana: 'ゆうぐれのかわぞいをじてんしゃではしりぬける', target: 'yuugurenokawazoiwojitenshadehashirinukeru' },
  { id: 'ja-m20', difficulty: 'medium', display: '湯気の立つラーメンを前に箸を割る', ruby: '{湯気|ゆげ}の立つラーメンを前に{箸|はし}を割る', kana: 'ゆげのたつらーめんをまえにはしをわる', target: 'yugenotatsura-menwomaenihashiwowaru' },
  { id: 'ja-m21', difficulty: 'medium', display: '黒板に書かれた数式をノートへ写し取る', kana: 'こくばんにかかれたすうしきをのーとへうつしとる', target: 'kokubannnikakaretasuushikiwono-toheutsushitoru' },
  { id: 'ja-m22', difficulty: 'medium', display: '雨粒が傘を叩く音を聞きながら帰る', ruby: '雨粒が傘を{叩|たた}く音を聞きながら帰る', kana: 'あまつぶがかさをたたくおとをききながらかえる', target: 'amatsubugakasawotatakuotowokikinagarakaeru' },
  { id: 'ja-m23', difficulty: 'medium', display: '山小屋の窓から満天の星空を見上げる', kana: 'やまごやのまどからまんてんのほしぞらをみあげる', target: 'yamagoyanomadokaramantennnohoshizorawomiageru' },
  { id: 'ja-m24', difficulty: 'medium', display: '美術館の静かな回廊で絵画と向き合う', ruby: '美術館の静かな{回廊|かいろう}で絵画と向き合う', kana: 'びじゅつかんのしずかなかいろうでかいがとむきあう', target: 'bijutsukannnoshizukanakairoudekaigatomukiau' },
  { id: 'ja-m25', difficulty: 'medium', display: '猫が日向の縁側で丸くなって眠っている', ruby: '猫が{日向|ひなた}の{縁側|えんがわ}で丸くなって眠っている', kana: 'ねこがひなたのえんがわでまるくなってねむっている', target: 'nekogahinatanoengawademarukunattenemutteiru' },
  { id: 'ja-m26', difficulty: 'medium', display: '水族館の大きな水槽をエイが悠々と泳ぐ', ruby: '水族館の大きな水槽をエイが{悠々|ゆうゆう}と泳ぐ', kana: 'すいぞくかんのおおきなすいそうをえいがゆうゆうとおよぐ', target: 'suizokukannnoookinasuisouwoeigayuuyuutooyogu' },
  { id: 'ja-m27', difficulty: 'medium', display: '温泉街の細い路地に提灯の明かりが灯る', ruby: '温泉街の細い{路地|ろじ}に{提灯|ちょうちん}の明かりが{灯|とも}る', kana: 'おんせんがいのほそいろじにちょうちんのあかりがともる', target: 'onsengainohosoirojinichouchinnnoakarigatomoru' },
  { id: 'ja-m28', difficulty: 'medium', display: '変更履歴を順番に辿って原因を突き止める', ruby: '変更履歴を順番に{辿|たど}って原因を突き止める', kana: 'へんこうりれきをじゅんばんにたどってげんいんをつきとめる', target: 'henkourirekiwojunbannnitadottegenninwotsukitomeru' },
  { id: 'ja-m29', difficulty: 'medium', display: '日曜の午後は紅茶を淹れてゆっくり映画を観る', ruby: '日曜の午後は紅茶を{淹|い}れてゆっくり映画を観る', kana: 'にちようのごごはこうちゃをいれてゆっくりえいがをみる', target: 'nichiyounogogohakouchawoireteyukkurieigawomiru' },
  { id: 'ja-m30', difficulty: 'medium', display: '砂浜に打ち寄せる波の音が少しずつ大きくなる', kana: 'すなはまにうちよせるなみのおとがすこしずつおおきくなる', target: 'sunahamaniuchiyoserunaminootogasukoshizutsuookikunaru' },
  { id: 'ja-m31', difficulty: 'medium', display: '会議の要点を三行にまとめてチームへ共有する', kana: 'かいぎのようてんをさんぎょうにまとめてちーむへきょうゆうする', target: 'kaiginoyoutenwosangyounimatometechi-muhekyouyuusuru' },
  { id: 'ja-m32', difficulty: 'medium', display: '新しい街の地図を広げて気になる喫茶店を探す', kana: 'あたらしいまちのちずをひろげてきになるきっさてんをさがす', target: 'atarashiimachinochizuwohirogetekininarukissatenwosagasu' },
  { id: 'ja-m33', difficulty: 'medium', display: 'カメラのピントを合わせて夕焼けの橋を撮影する', kana: 'かめらのぴんとをあわせてゆうやけのはしをさつえいする', target: 'kameranopintowoawaseteyuuyakenohashiwosatsueisuru' },
  { id: 'ja-m34', difficulty: 'medium', display: '夜空を横切る人工衛星の光をじっと追いかける', kana: 'よぞらをよこぎるじんこうえいせいのひかりをじっとおいかける', target: 'yozorawoyokogirujinkoueiseinohikariwojittooikakeru' },
  { id: 'ja-m35', difficulty: 'medium', display: '試験の結果を待つ間も指を動かして感覚を保つ', kana: 'しけんのけっかをまつあいだもゆびをうごかしてかんかくをたもつ', target: 'shikennnokekkawomatsuaidamoyubiwougokashitekankakuwotamotsu' },

  // Hard (35): かなり難しめの長文・難語・促音/拗音多め
  { id: 'ja-h01', difficulty: 'hard', display: '秋風が金木犀の甘い香りを路地の奥まで運んでくる', ruby: '秋風が{金木犀|きんもくせい}の甘い香りを{路地|ろじ}の奥まで運んでくる', kana: 'あきかぜがきんもくせいのあまいかおりをろじのおくまではこんでくる', target: 'akikazegakinmokuseinoamaikaoriworojinookumadehakondekuru' },
  { id: 'ja-h02', difficulty: 'hard', display: '静かな図書館の奥で古い新聞の縮刷版を一枚ずつめくる', ruby: '静かな図書館の奥で古い新聞の{縮刷版|しゅくさつばん}を一枚ずつめくる', kana: 'しずかなとしょかんのおくでふるいしんぶんのしゅくさつばんをいちまいずつめくる', target: 'shizukanatoshokannnookudefuruishinbunnnoshukusatsubanwoichimaizutsumekuru' },
  { id: 'ja-h03', difficulty: 'hard', display: '熟練の職人が緻密な設計図を隅々まで見直して組み上げる', ruby: '熟練の職人が{緻密|ちみつ}な設計図を{隅々|すみずみ}まで見直して組み上げる', kana: 'じゅくれんのしょくにんがちみつなせっけいずをすみずみまでみなおしてくみあげる', target: 'jukurennnoshokuningachimitsunasekkeizuwosumizumimademinaoshitekumiageru' },
  { id: 'ja-h04', difficulty: 'hard', display: '市場の朝は威勢のいい掛け声と新鮮な魚介類で賑わっている', ruby: '市場の朝は{威勢|いせい}のいい掛け声と新鮮な魚介類で{賑|にぎ}わっている', kana: 'いちばのあさはいせいのいいかけごえとしんせんなぎょかいるいでにぎわっている', target: 'ichibanoasahaiseinoiikakegoetoshinsennnagyokairuidenigiwatteiru' },
  { id: 'ja-h05', difficulty: 'hard', display: '展望台から見下ろす臨海地域の夜景が宝石のように煌めく', ruby: '展望台から見下ろす臨海地域の夜景が宝石のように{煌|きら}めく', kana: 'てんぼうだいからみおろすりんかいちいきのやけいがほうせきのようにきらめく', target: 'tenboudaikaramiorosurinkaichiikinoyakeigahousekinoyounikirameku' },
  { id: 'ja-h06', difficulty: 'hard', display: '木漏れ日が揺れる遊歩道を早朝から愛犬と一緒に散策する', ruby: '{木漏|こも}れ日が{揺|ゆ}れる遊歩道を早朝から愛犬と一緒に散策する', kana: 'こもれびがゆれるゆうほどうをそうちょうからあいけんといっしょにさんさくする', target: 'komorebigayureruyuuhodouwosouchoukaraaikentoisshonisansakusuru' },
  { id: 'ja-h07', difficulty: 'hard', display: '手作りの特製カレーを一晩じっくり寝かせて味を馴染ませる', ruby: '手作りの特製カレーを一晩じっくり寝かせて味を{馴染|なじ}ませる', kana: 'てづくりのとくせいかれーをひとばんじっくりねかせてあじをなじませる', target: 'tedukurinotokuseikare-wohitobanjikkurinekaseteajiwonajimaseru' },
  { id: 'ja-h08', difficulty: 'hard', display: '短い休憩を挟むだけで集中力と作業効率は見違えるほど戻る', ruby: '短い休憩を{挟|はさ}むだけで集中力と作業効率は見違えるほど戻る', kana: 'みじかいきゅうけいをはさむだけでしゅうちゅうりょくとさぎょうこうりつはみちがえるほどもどる', target: 'mijikaikyuukeiwohasamudakedeshuuchuuryokutosagyoukouritsuhamichigaeruhodomodoru' },
  { id: 'ja-h09', difficulty: 'hard', display: '納得のいく自己記録が出るまで何度でも強敵に再戦を挑む', ruby: '納得のいく自己記録が出るまで何度でも強敵に再戦を{挑|いど}む', kana: 'なっとくのいくじこきろくがでるまでなんどでもきょうてきにさいせんをいどむ', target: 'nattokunoikujikokirokugaderumadenandodemokyoutekinisaisenwoidomu' },
  { id: 'ja-h10', difficulty: 'hard', display: '除夜の鐘が澄み渡る真冬の夜空に百八回厳かに響き渡る', ruby: '{除夜|じょや}の{鐘|かね}が澄み渡る真冬の夜空に百八回{厳|おごそ}かに響き渡る', kana: 'じょやのかねがすみわたるまふゆのよぞらにひゃくはちかいおごそかにひびきわたる', target: 'joyanokanegasumiwatarumafuyunoyozoranihyakuhachikaiogosokanihibikiwataru' },
  { id: 'ja-h11', difficulty: 'hard', display: '新しい万年筆に藍色のインクを補充して手紙の宛名を書く', ruby: '新しい万年筆に{藍色|あいいろ}のインクを補充して手紙の{宛名|あてな}を書く', kana: 'あたらしいまんねんひつにあいいろのいんくをほじゅうしててがみのあてなをかく', target: 'atarashiimannnenhitsuniaiironoinkuwohojuushitetegaminoatenawokaku' },
  { id: 'ja-h12', difficulty: 'hard', display: '演奏会の幕が上がった瞬間に観客席が静寂に包まれていく', ruby: '演奏会の幕が上がった瞬間に観客席が{静寂|せいじゃく}に包まれていく', kana: 'えんそうかいのまくがあがったしゅんかんにかんきゃくせきがせいじゃくにつつまれていく', target: 'ensoukainomakugaagattashunkannnikankyakusekigaseijakunitsutsumareteiku' },
  { id: 'ja-h13', difficulty: 'hard', display: '余計な装飾を潔く削ぎ落として情報設計の明快さを際立たせる', ruby: '余計な装飾を{潔|いさぎよ}く{削|そ}ぎ落として情報設計の明快さを{際立|きわだ}たせる', kana: 'よけいなそうしょくをいさぎよくそぎおとしてじょうほうせっけいのめいかいさをきわだたせる', target: 'yokeinasoushokuwoisagiyokusogiotoshitejouhousekkeinomeikaisawokiwadataseru' },
  { id: 'ja-h14', difficulty: 'hard', display: '夜店の熱気の中で焼き立てのたこ焼きを頬張りながら花火を見る', ruby: '{夜店|よみせ}の熱気の中で焼き立てのたこ焼きを{頬張|ほおば}りながら花火を見る', kana: 'よみせのねっきのなかでやきたてのたこやきをほおばりながらはなびをみる', target: 'yomisenonekkinonakadeyakitatenotakoyakiwohoobarinagarahanabiwomiru' },
  { id: 'ja-h15', difficulty: 'hard', display: '急峻な山道の途中で冷たい湧き水を水筒いっぱいに汲み直す', ruby: '{急峻|きゅうしゅん}な山道の途中で冷たい{湧|わ}き水を水筒いっぱいに{汲|く}み直す', kana: 'きゅうしゅんなやまみちのとちゅうでつめたいわきみずをすいとういっぱいにくみなおす', target: 'kyuushunnnayamamichinotochuudetsumetaiwakimizuwosuitouippainikuminaosu' },
  { id: 'ja-h16', difficulty: 'hard', display: '手順書を一つずつ声に出して指差し確認しながら本番作業を進める', ruby: '手順書を一つずつ声に出して{指差|ゆびさ}し確認しながら本番作業を進める', kana: 'てじゅんしょをひとつずつこえにだしてゆびさしかくにんしながらほんばんさぎょうをすすめる', target: 'tejunshowohitotsuzutsukoenidashiteyubisashikakuninshinagarahonbansagyouwosusumeru' },
  { id: 'ja-h17', difficulty: 'hard', display: 'システム障害の復旧訓練とバックアップ検証を毎月の予定に組む', kana: 'しすてむしょうがいのふっきゅうくんれんとばっくあっぷけんしょうをまいつきのよていにくむ', target: 'shisutemushougainofukkyuukunrentobakkuappukenshouwomaitsukinoyoteinikumu' },
  { id: 'ja-h18', difficulty: 'hard', display: '千里の道も一歩からという諺の通り日々の積み重ねが結果を生む', ruby: '千里の道も一歩からという{諺|ことわざ}の通り日々の積み重ねが結果を生む', kana: 'せんりのみちもいっぽからということわざのとおりひびのつみかさねがけっかをうむ', target: 'senrinomichimoippokaratoiukotowazanotoorihibinotsumikasanegakekkawoumu' },
  { id: 'ja-h19', difficulty: 'hard', display: '塵も積もれば山となるように地道な練習が確かな実力を育てる', ruby: '{塵|ちり}も積もれば山となるように地道な練習が確かな実力を育てる', kana: 'ちりもつもればやまとなるようにじみちなれんしゅうがたしかなじつりょくをそだてる', target: 'chirimotsumorebayamatonaruyounijimichinarenshuugatashikanajitsuryokuwosodateru' },
  { id: 'ja-h20', difficulty: 'hard', display: '複雑な処理の流れは図解して整理すると全体の見通しが格段に良くなる', kana: 'ふくざつなしょりのながれはずかいしてせいりするとぜんたいのみとおしがかく段によくなる'.replace('段', 'だん'), target: 'fukuzatsunashorinonagarehazukaishiteseirisurutozentainomitooshigakakudannniyokunaru' },
  { id: 'ja-h21', difficulty: 'hard', display: '古い蓄音機のレコードにそっと針を落とすと懐かしい旋律が部屋に満ちる', ruby: '古い{蓄音機|ちくおんき}のレコードにそっと針を落とすと懐かしい{旋律|せんりつ}が部屋に満ちる', kana: 'ふるいちくおんきのれこーどにそっとはりをおとすとなつかしいせんりつがへやにみちる', target: 'furuichikuonkinoreko-donisottohariwootosutonatsukashiisenritsugaheyanimichiru' },
  { id: 'ja-h22', difficulty: 'hard', display: '長距離列車の車窓から雪化粧を纏った雄大な山脈がくっきり望める', ruby: '長距離列車の車窓から雪化粧を{纏|まと}った{雄大|ゆうだい}な山脈がくっきり{望|のぞ}める', kana: 'ちょうきょりれっしゃのしゃそうからゆきげしょうをまとったゆうだいなさんみゃくがくっきりのぞめる', target: 'choukyoriresshanoshasoukarayukigeshouwomatottayuudainasanmyakugakukkirinozomeru' },
  { id: 'ja-h23', difficulty: 'hard', display: '入力した文字数と正確率の推移をグラフに並べて弱点を徹底的に分析する', kana: 'にゅうりょくしたもじすうとせいかくりつのすいいをぐらふにならべてじゃくてんをてっていてきにぶんせきする', target: 'nyuuryokushitamojisuutoseikakuritsunosuiiwogurafuninarabetejakutenwotetteitekinibunsekisuru' },
  { id: 'ja-h24', difficulty: 'hard', display: '決勝戦の最終回二死満塁から放たれた痛烈な打球が外野の頭上を越える', ruby: '決勝戦の最終回{二死満塁|にしまんるい}から放たれた{痛烈|つうれつ}な打球が外野の頭上を越える', kana: 'けっしょうせんのさいしゅうかいにしまんるいからはなたれたつうれつなだきゅうががいやのずじょうをこえる', target: 'kesshousennnosaishuukainishimanruikarahanataretatsuuretsunadakyuugagaiyanozujouwokoeru' },
  { id: 'ja-h25', difficulty: 'hard', display: '空港の出発ロビーで搭乗案内板の時刻を何度も見上げて出発を待ちわびる', ruby: '空港の出発ロビーで{搭乗|とうじょう}案内板の時刻を何度も見上げて出発を待ちわびる', kana: 'くうこうのしゅっぱつろびーでとうじょうあんないばんのじこくをなんどもみあげてしゅっぱつをまちわびる', target: 'kuukounoshuppatsurobi-detoujouannnaibannnojikokuwonandomomiageteshuppatsuwomachiwabiru' },
  { id: 'ja-h26', difficulty: 'hard', display: '力みすぎると手首や肩に負担がかかるため呼吸に合わせて脱力を心がける', ruby: '{力|りき}みすぎると手首や肩に負担がかかるため呼吸に合わせて脱力を心がける', kana: 'りきみすぎるとてくびやかたにふたんがかかるためこきゅうにあわせてだつりょくをこころがける', target: 'rikimisugirutotekubiyakatanifutangakakarutamekokyuuniawasetedatsuryokuwokokorogakeru' },
  { id: 'ja-h27', difficulty: 'hard', display: '遠方の灯台が濃霧の海上を一定のリズムで照らし続けて航路を守っている', ruby: '遠方の灯台が{濃霧|のうむ}の海上を一定のリズムで照らし続けて航路を守っている', kana: 'えんぽうのとうだいがのうむのかいじょうをいっていのりずむでてらしつづけてこうろをまもっている', target: 'enpounotoudaiganoumunokaijouwoitteinorizumudeterashitsuduketekourowomamotteiru' },
  { id: 'ja-h28', difficulty: 'hard', display: '締切の数日前に初稿を書き終えて客観的な視点で推敲する余裕を確保する', ruby: '締切の数日前に{初稿|しょこう}を書き終えて客観的な視点で{推敲|すいこう}する余裕を確保する', kana: 'しめきりのすうじつまえにしょこうをかきてきおえてきゃっかんてきなしてんですいこうするよゆうをかくほする'.replace('てきおえて', 'おえて'), target: 'shimekirinosuujitsumaenishokouwokakioetekyakkantekinashitendesuikousuruyoyuuwokakuhosuru' },
  { id: 'ja-h29', difficulty: 'hard', display: '週末の深夜に仲間を集めて白熱した早打ち大会を幾度も開催している', kana: 'しゅうまつのしんやになかまをあつめてはくねつしたはやうちたいかいをいくどもかいさいしている', target: 'shuumatsunoshinnyaninakamawoatsumetehakunetsushitahayauchitaikaiwoikudomokaisaishiteiru' },
  { id: 'ja-h30', difficulty: 'hard', display: '複数のサーバー間で時刻同期が崩れると監査ログの追跡が極めて困難になる', ruby: '複数のサーバー間で時刻同期が崩れると{監査|かんさ}ログの追跡が{極|きわ}めて困難になる', kana: 'ふくすうのさーばーかんでじこくどうきがくずれるとかんさろぐのついせきがきわめてこんなんになる', target: 'fukusuunosa-ba-kandejikokudoukigakuzurerutokansarogunotsuisekigakiwametekonnnannninaru' },
  { id: 'ja-h31', difficulty: 'hard', display: '季節外れの穏やかな陽気に誘われて上着を脱ぎながら並木道をぶらぶら歩く', kana: 'きせつはずれのおだやかなようきにさそわれてうわぎをぬぎながらなみきみちをぶらぶらあるく', target: 'kisetsuhazurenoodayakanayoukinisasowareteuwagiwonuginagaranamikimichiwoburaburaaruku' },
  { id: 'ja-h32', difficulty: 'hard', display: '焚き火の揺らめく炎を囲みながらこれまでの旅の逸話をゆっくり語り明かす', ruby: '{焚|た}き火の揺らめく炎を囲みながらこれまでの旅の{逸話|いつわ}をゆっくり語り明かす', kana: 'たきびのゆらめくほのおをかこみながらこれまでのたびのいつわをゆっくりかたりあかす', target: 'takibinoyuramekuhonoowokakominagarakoremadenotabinoitsuwawoyukkurikatariakasu' },
  { id: 'ja-h33', difficulty: 'hard', display: '早起きは三文の徳という格言を実践して静かな早朝のうちに課題を片付ける', ruby: '早起きは{三文|さんもん}の徳という{格言|かくげん}を実践して静かな早朝のうちに課題を片付ける', kana: 'はやおきはさんもんのとくというかくげんをじっせんしてしずかなそうちょうのうちにかだいをかたづける', target: 'hayaokihasanmonnnotokutoiukakugenwojissenshiteshizukanasouchounouchinikadaiwokatadukeru' },
  { id: 'ja-h34', difficulty: 'hard', display: '炊き立ての白米と具沢山の味噌汁を囲む食卓が一日の活力をしっかり支える', ruby: '{炊|た}き立ての白米と{具沢山|ぐだくさん}の味噌汁を囲む食卓が一日の活力をしっかり支える', kana: 'たきたてのはくまいとぐだくさんのみそしるをかこむしょくたくがいちにちのかつりょくをしっかりささえる', target: 'takitatenohakumaitogudakusannnomisoshiruwokakomushokutakugaichinichinokatsuryokuwoshikkarisasaeru' },
  { id: 'ja-h35', difficulty: 'hard', display: '打鍵の滑らかな感触を頼りに記号や長音記号まで迷わず一気に打ち切る', ruby: '{打鍵|だけん}の滑らかな感触を頼りに記号や長音記号まで迷わず一気に打ち切る', kana: 'だけんのなめらかなかんしょくをたよりにきごうやちょうおんきごうまでまよわずいっきにうちきる', target: 'dakennnonamerakanakanshokuwotayorinikigouyachouonkigoumademayowazuikkiniuchikiru' }
];

const EN_PROMPTS: PromptItem[] = [
  // Easy (35): short, simple common words
  { id: 'en-e01', difficulty: 'easy', display: 'keep your eyes on the line', target: 'keep your eyes on the line' },
  { id: 'en-e02', difficulty: 'easy', display: 'type each word with calm flow', target: 'type each word with calm flow' },
  { id: 'en-e03', difficulty: 'easy', display: 'short rounds keep it fun', target: 'short rounds keep it fun' },
  { id: 'en-e04', difficulty: 'easy', display: 'warm light filled the room', target: 'warm light filled the room' },
  { id: 'en-e05', difficulty: 'easy', display: 'soft rain fell on the roof', target: 'soft rain fell on the roof' },
  { id: 'en-e06', difficulty: 'easy', display: 'fresh coffee tastes great', target: 'fresh coffee tastes great' },
  { id: 'en-e07', difficulty: 'easy', display: 'stay relaxed and breathe', target: 'stay relaxed and breathe' },
  { id: 'en-e08', difficulty: 'easy', display: 'clean code is easy to read', target: 'clean code is easy to read' },
  { id: 'en-e09', difficulty: 'easy', display: 'boats drifted near the pier', target: 'boats drifted near the pier' },
  { id: 'en-e10', difficulty: 'easy', display: 'small steps build real skill', target: 'small steps build real skill' },
  { id: 'en-e11', difficulty: 'easy', display: 'the train arrived on time', target: 'the train arrived on time' },
  { id: 'en-e12', difficulty: 'easy', display: 'stars shone over the lake', target: 'stars shone over the lake' },
  { id: 'en-e13', difficulty: 'easy', display: 'music plays in the studio', target: 'music plays in the studio' },
  { id: 'en-e14', difficulty: 'easy', display: 'dogs ran across the green', target: 'dogs ran across the green' },
  { id: 'en-e15', difficulty: 'easy', display: 'cold water feels refreshing', target: 'cold water feels refreshing' },
  { id: 'en-e16', difficulty: 'easy', display: 'open the door to fresh air', target: 'open the door to fresh air' },
  { id: 'en-e17', difficulty: 'easy', display: 'leaves fell on the path', target: 'leaves fell on the path' },
  { id: 'en-e18', difficulty: 'easy', display: 'hands rest on the home row', target: 'hands rest on the home row' },
  { id: 'en-e19', difficulty: 'easy', display: 'focus on steady accuracy', target: 'focus on steady accuracy' },
  { id: 'en-e20', difficulty: 'easy', display: 'every keystroke moves ahead', target: 'every keystroke moves ahead' },
  { id: 'en-e21', difficulty: 'easy', display: 'share the link with friends', target: 'share the link with friends' },
  { id: 'en-e22', difficulty: 'easy', display: 'bright skies follow storms', target: 'bright skies follow storms' },
  { id: 'en-e23', difficulty: 'easy', display: 'blue waves hit the shore', target: 'blue waves hit the shore' },
  { id: 'en-e24', difficulty: 'easy', display: 'early walks clear the mind', target: 'early walks clear the mind' },
  { id: 'en-e25', difficulty: 'easy', display: 'cats sleep in sunny spots', target: 'cats sleep in sunny spots' },
  { id: 'en-e26', difficulty: 'easy', display: 'good habits win long races', target: 'good habits win long races' },
  { id: 'en-e27', difficulty: 'easy', display: 'snow fell quietly at dawn', target: 'snow fell quietly at dawn' },
  { id: 'en-e28', difficulty: 'easy', display: 'write simple tests first', target: 'write simple tests first' },
  { id: 'en-e29', difficulty: 'easy', display: 'wind moved through tall pines', target: 'wind moved through tall pines' },
  { id: 'en-e30', difficulty: 'easy', display: 'listen to your own rhythm', target: 'listen to your own rhythm' },
  { id: 'en-e31', difficulty: 'easy', display: 'watch the timer count down', target: 'watch the timer count down' },
  { id: 'en-e32', difficulty: 'easy', display: 'warm bread cooled by the pan', target: 'warm bread cooled by the pan' },
  { id: 'en-e33', difficulty: 'easy', display: 'read the prompt before typing', target: 'read the prompt before typing' },
  { id: 'en-e34', difficulty: 'easy', display: 'finish strong on the last line', target: 'finish strong on the last line' },
  { id: 'en-e35', difficulty: 'easy', display: 'clear goals guide daily work', target: 'clear goals guide daily work' },

  // Medium (35): medium length
  { id: 'en-m01', difficulty: 'medium', display: 'precision matters more than raw burst speed', target: 'precision matters more than raw burst speed' },
  { id: 'en-m02', difficulty: 'medium', display: 'mechanical switches click softly through the night', target: 'mechanical switches click softly through the night' },
  { id: 'en-m03', difficulty: 'medium', display: 'recover quickly from a slip and stay composed', target: 'recover quickly from a slip and stay composed' },
  { id: 'en-m04', difficulty: 'medium', display: 'server state updates arrive on every keystroke', target: 'server state updates arrive on every keystroke' },
  { id: 'en-m05', difficulty: 'medium', display: 'measure words per minute with steady consistency', target: 'measure words per minute with steady consistency' },
  { id: 'en-m06', difficulty: 'medium', display: 'every millisecond counts on the final stretch', target: 'every millisecond counts on the final stretch' },
  { id: 'en-m07', difficulty: 'medium', display: 'accurate fingers rarely need to look down at keys', target: 'accurate fingers rarely need to look down at keys' },
  { id: 'en-m08', difficulty: 'medium', display: 'dark surfaces keep attention on the active line', target: 'dark surfaces keep attention on the active line' },
  { id: 'en-m09', difficulty: 'medium', display: 'calm breathing prevents tense shoulders during races', target: 'calm breathing prevents tense shoulders during races' },
  { id: 'en-m10', difficulty: 'medium', display: 'practice common bigrams until they feel automatic', target: 'practice common bigrams until they feel automatic' },
  { id: 'en-m11', difficulty: 'medium', display: 'compact packets travel swiftly over websocket frames', target: 'compact packets travel swiftly over websocket frames' },
  { id: 'en-m12', difficulty: 'medium', display: 'smooth hand travel reduces fatigue on long sprints', target: 'smooth hand travel reduces fatigue on long sprints' },
  { id: 'en-m13', difficulty: 'medium', display: 'steady accuracy always beats reckless hammering', target: 'steady accuracy always beats reckless hammering' },
  { id: 'en-m14', difficulty: 'medium', display: 'morning sunlight warmed the wooden desk by the window', target: 'morning sunlight warmed the wooden desk by the window' },
  { id: 'en-m15', difficulty: 'medium', display: 'fresh coffee aroma drifted across the quiet studio', target: 'fresh coffee aroma drifted across the quiet studio' },
  { id: 'en-m16', difficulty: 'medium', display: 'clear documentation saves hours of guesswork later', target: 'clear documentation saves hours of guesswork later' },
  { id: 'en-m17', difficulty: 'medium', display: 'starlight reflected clearly on the calm mountain lake', target: 'starlight reflected clearly on the calm mountain lake' },
  { id: 'en-m18', difficulty: 'medium', display: 'automated tests catch regressions before users see them', target: 'automated tests catch regressions before users see them' },
  { id: 'en-m19', difficulty: 'medium', display: 'simple designs age far better than clever tricks', target: 'simple designs age far better than clever tricks' },
  { id: 'en-m20', difficulty: 'medium', display: 'the library stayed open until midnight during exams', target: 'the library stayed open until midnight during exams' },
  { id: 'en-m21', difficulty: 'medium', display: 'good tools feel invisible once you learn their rhythm', target: 'good tools feel invisible once you learn their rhythm' },
  { id: 'en-m22', difficulty: 'medium', display: 'read the error message carefully before changing code', target: 'read the error message carefully before changing code' },
  { id: 'en-m23', difficulty: 'medium', display: 'curious minds ask better questions than rushed ones', target: 'curious minds ask better questions than rushed ones' },
  { id: 'en-m24', difficulty: 'medium', display: 'the lighthouse beam swept steadily over dark waves', target: 'the lighthouse beam swept steadily over dark waves' },
  { id: 'en-m25', difficulty: 'medium', display: 'write code for the next person who has to debug it', target: 'write code for the next person who has to debug it' },
  { id: 'en-m26', difficulty: 'medium', display: 'sound travels faster through warm water than cold air', target: 'sound travels faster through warm water than cold air' },
  { id: 'en-m27', difficulty: 'medium', display: 'balanced teams communicate early when blockers appear', target: 'balanced teams communicate early when blockers appear' },
  { id: 'en-m28', difficulty: 'medium', display: 'strong passwords use length instead of obscure rules', target: 'strong passwords use length instead of obscure rules' },
  { id: 'en-m29', difficulty: 'medium', display: 'concert halls rely on geometry for natural acoustics', target: 'concert halls rely on geometry for natural acoustics' },
  { id: 'en-m30', difficulty: 'medium', display: 'measured feedback turns raw effort into real progress', target: 'measured feedback turns raw effort into real progress' },
  { id: 'en-m31', difficulty: 'medium', display: 'check the edge cases twice before shipping the patch', target: 'check the edge cases twice before shipping the patch' },
  { id: 'en-m32', difficulty: 'medium', display: 'keep backups in a separate location from live disks', target: 'keep backups in a separate location from live disks' },
  { id: 'en-m33', difficulty: 'medium', display: 'paper maps never run out of battery on remote trails', target: 'paper maps never run out of battery on remote trails' },
  { id: 'en-m34', difficulty: 'medium', display: 'honest metrics reveal bottlenecks hiding in plain sight', target: 'honest metrics reveal bottlenecks hiding in plain sight' },
  { id: 'en-m35', difficulty: 'medium', display: 'consistent spacing makes dense tables easy to scan', target: 'consistent spacing makes dense tables easy to scan' },

  // Hard (35): long, complex vocabulary, punctuation, numbers/hyphens
  { id: 'en-h01', difficulty: 'hard', display: 'consistent micro-adjustments in posture prevent wrist fatigue across multi-hour typing sprints', target: 'consistent micro-adjustments in posture prevent wrist fatigue across multi-hour typing sprints' },
  { id: 'en-h02', difficulty: 'hard', display: 'distributed consensus protocols require deterministic state transitions even under partial network partitions', target: 'distributed consensus protocols require deterministic state transitions even under partial network partitions' },
  { id: 'en-h03', difficulty: 'hard', display: 'pack light when catching an early transcontinental flight across six consecutive time zones', target: 'pack light when catching an early transcontinental flight across six consecutive time zones' },
  { id: 'en-h04', difficulty: 'hard', display: 'observability pipelines correlate structured logs, latency histograms, and trace spans in real time', target: 'observability pipelines correlate structured logs, latency histograms, and trace spans in real time' },
  { id: 'en-h05', difficulty: 'hard', display: 'careful typography balances line-height, measure, and contrast so dense interfaces remain effortless to scan', target: 'careful typography balances line-height, measure, and contrast so dense interfaces remain effortless to scan' },
  { id: 'en-h06', difficulty: 'hard', display: 'cryptographic random generators eliminate modulo bias when shuffling competitive prompt sequences', target: 'cryptographic random generators eliminate modulo bias when shuffling competitive prompt sequences' },
  { id: 'en-h07', difficulty: 'hard', display: 'experienced competitors maintain peripheral awareness without sacrificing rhythm during high-pressure sprints', target: 'experienced competitors maintain peripheral awareness without sacrificing rhythm during high-pressure sprints' },
  { id: 'en-h08', difficulty: 'hard', display: 'graceful degradation keeps core functionality responsive whenever upstream dependencies experience transient spikes', target: 'graceful degradation keeps core functionality responsive whenever upstream dependencies experience transient spikes' },
  { id: 'en-h09', difficulty: 'hard', display: 'every reliable production deployment begins with reproducible builds, immutable artifacts, and automated rollbacks', target: 'every reliable production deployment begins with reproducible builds, immutable artifacts, and automated rollbacks' },
  { id: 'en-h10', difficulty: 'hard', display: 'translating rapid cognitive recognition into effortless finger choreography takes deliberate daily repetition', target: 'translating rapid cognitive recognition into effortless finger choreography takes deliberate daily repetition' },
  { id: 'en-h11', difficulty: 'hard', display: 'zero-downtime schema migrations separate backward-compatible column additions from destructive cleanup steps', target: 'zero-downtime schema migrations separate backward-compatible column additions from destructive cleanup steps' },
  { id: 'en-h12', difficulty: 'hard', display: 'symphonic orchestras synchronize subtle dynamic shifts purely through breath cues and shared peripheral focus', target: 'symphonic orchestras synchronize subtle dynamic shifts purely through breath cues and shared peripheral focus' },
  { id: 'en-h13', difficulty: 'hard', display: 'sub-millisecond edge routing reduces round-trip jitter across geographically dispersed multiplayer lobbies', target: 'sub-millisecond edge routing reduces round-trip jitter across geographically dispersed multiplayer lobbies' },
  { id: 'en-h14', difficulty: 'hard', display: 'meticulous code reviews catch subtle race conditions, stale closures, and boundary off-by-one defects early', target: 'meticulous code reviews catch subtle race conditions, stale closures, and boundary off-by-one defects early' },
  { id: 'en-h15', difficulty: 'hard', display: 'high-altitude weather observatories record barometric fluctuations throughout brutal sub-zero winter blizzards', target: 'high-altitude weather observatories record barometric fluctuations throughout brutal sub-zero winter blizzards' },
  { id: 'en-h16', difficulty: 'hard', display: 'architectural simplicity emerges only after stripping away premature abstractions and redundant configuration flags', target: 'architectural simplicity emerges only after stripping away premature abstractions and redundant configuration flags' },
  { id: 'en-h17', difficulty: 'hard', display: 'oceanographic research vessels map abyssal trenches using multi-beam sonar arrays and autonomous gliders', target: 'oceanographic research vessels map abyssal trenches using multi-beam sonar arrays and autonomous gliders' },
  { id: 'en-h18', difficulty: 'hard', display: 'unfamiliar punctuation combinations test muscle memory far more severely than repetitive lowercase prose', target: 'unfamiliar punctuation combinations test muscle memory far more severely than repetitive lowercase prose' },
  { id: 'en-h19', difficulty: 'hard', display: 'when opponent progress bars vanish past the halfway mark, steady pacing becomes your only reliable compass', target: 'when opponent progress bars vanish past the halfway mark, steady pacing becomes your only reliable compass' },
  { id: 'en-h20', difficulty: 'hard', display: 'photographers waiting for alpenglow adjust shutter speed, aperture, and exposure compensation in freezing winds', target: 'photographers waiting for alpenglow adjust shutter speed, aperture, and exposure compensation in freezing winds' },
  { id: 'en-h21', difficulty: 'hard', display: 'idempotent message handlers prevent duplicate side effects whenever flaky mobile networks trigger retries', target: 'idempotent message handlers prevent duplicate side effects whenever flaky mobile networks trigger retries' },
  { id: 'en-h22', difficulty: 'hard', display: 'antique mechanical typewriters demanded deliberate, forceful keystrokes to keep metal hammers from jamming', target: 'antique mechanical typewriters demanded deliberate, forceful keystrokes to keep metal hammers from jamming' },
  { id: 'en-h23', difficulty: 'hard', display: 'cross-functional engineering teams thrive when product specifications explain concrete causes rather than buzzwords', target: 'cross-functional engineering teams thrive when product specifications explain concrete causes rather than buzzwords' },
  { id: 'en-h24', difficulty: 'hard', display: 'automated regression suites verify edge-case state transitions across concurrent websocket disconnections', target: 'automated regression suites verify edge-case state transitions across concurrent websocket disconnections' },
  { id: 'en-h25', difficulty: 'hard', display: 'botanical conservatories preserve fragile alpine flora inside tightly regulated humidity and light chambers', target: 'botanical conservatories preserve fragile alpine flora inside tightly regulated humidity and light chambers' },
  { id: 'en-h26', difficulty: 'hard', display: 'maintaining ninety-eight percent accuracy above ninety words per minute outperforms reckless bursts every time', target: 'maintaining ninety-eight percent accuracy above ninety words per minute outperforms reckless bursts every time' },
  { id: 'en-h27', difficulty: 'hard', display: 'astronomers calibrate adaptive optics mirrors hundreds of times per second to cancel atmospheric turbulence', target: 'astronomers calibrate adaptive optics mirrors hundreds of times per second to cancel atmospheric turbulence' },
  { id: 'en-h28', difficulty: 'hard', display: 'structured post-mortems trace cascading failures back to missing timeouts, unbounded queues, and silent retries', target: 'structured post-mortems trace cascading failures back to missing timeouts, unbounded queues, and silent retries' },
  { id: 'en-h29', difficulty: 'hard', display: 'historic railway viaducts span steep granite gorges with rhythmic stone arches built more than a century ago', target: 'historic railway viaducts span steep granite gorges with rhythmic stone arches built more than a century ago' },
  { id: 'en-h30', difficulty: 'hard', display: 'clean separation between authoritative server state and optimistic client rendering keeps multiplayer responsive', target: 'clean separation between authoritative server state and optimistic client rendering keeps multiplayer responsive' },
  { id: 'en-h31', difficulty: 'hard', display: 'linguistic ambiguity vanishes when technical specifications identify actors, inputs, actions, and destinations', target: 'linguistic ambiguity vanishes when technical specifications identify actors, inputs, actions, and destinations' },
  { id: 'en-h32', difficulty: 'hard', display: 'endurance athletes conserve glycogen reserves early so they can accelerate decisively during the final kilometer', target: 'endurance athletes conserve glycogen reserves early so they can accelerate decisively during the final kilometer' },
  { id: 'en-h33', difficulty: 'hard', display: 'acoustic engineers measure reverberation decay across octave bands before placing broadband absorption panels', target: 'acoustic engineers measure reverberation decay across octave bands before placing broadband absorption panels' },
  { id: 'en-h34', difficulty: 'hard', display: 'atomic file writes via temporary rename prevent corrupted JSON state even during sudden container restarts', target: 'atomic file writes via temporary rename prevent corrupted JSON state even during sudden container restarts' },
  { id: 'en-h35', difficulty: 'hard', display: 'unpredictable shifts in sentence cadence challenge rhythm recovery and reward disciplined touch-typing habits', target: 'unpredictable shifts in sentence cadence challenge rhythm recovery and reward disciplined touch-typing habits' },
  { id: 'en-h36', difficulty: 'hard', display: 'before kneading the dough, dust the marble slab lightly with coarse rye flour', target: 'before kneading the dough, dust the marble slab lightly with coarse rye flour' },
  { id: 'en-h37', difficulty: 'hard', display: 'steeping loose-leaf tea briefly brings out a crisp, floral finish', target: 'steeping loose-leaf tea briefly brings out a crisp, floral finish' },
  { id: 'en-h38', difficulty: 'hard', display: 'when sudden gusts rattle the balcony shutters, everyone rushes to gather dry laundry', target: 'when sudden gusts rattle the balcony shutters, everyone rushes to gather dry laundry' },
  { id: 'en-h39', difficulty: 'hard', display: 'tighten the brass hinge screws whenever the pantry door starts sagging', target: 'tighten the brass hinge screws whenever the pantry door starts sagging' },
  { id: 'en-h40', difficulty: 'hard', display: 'a slightly out-of-tune upright piano gives the corner bistro a nostalgic charm', target: 'a slightly out-of-tune upright piano gives the corner bistro a nostalgic charm' },
  { id: 'en-h41', difficulty: 'hard', display: 'quick charcoal studies capture fleeting shadows before dusk settles', target: 'quick charcoal studies capture fleeting shadows before dusk settles' },
  { id: 'en-h42', difficulty: 'hard', display: 'tracking daily household expenses often uncovers habits that quietly drain savings', target: 'tracking daily household expenses often uncovers habits that quietly drain savings' },
  { id: 'en-h43', difficulty: 'hard', display: 'a careful tailor reinforced the frayed wool cuff with sturdy linen thread', target: 'a careful tailor reinforced the frayed wool cuff with sturdy linen thread' },
  { id: 'en-h44', difficulty: 'hard', display: 'early-morning commuters watch the harbor ferry glide smoothly through pale mist', target: 'early-morning commuters watch the harbor ferry glide smoothly through pale mist' },
  { id: 'en-h45', difficulty: 'hard', display: 'pruning overgrown lavender bushes encourages fuller blossoms next season', target: 'pruning overgrown lavender bushes encourages fuller blossoms next season' },
  { id: 'en-h46', difficulty: 'hard', display: 'dusty secondhand bookshops hide forgotten essays, faded postcards, and margin notes', target: 'dusty secondhand bookshops hide forgotten essays, faded postcards, and margin notes' },
  { id: 'en-h47', difficulty: 'hard', display: 'circulate a concise summary after the meeting so minor doubts do not linger', target: 'circulate a concise summary after the meeting so minor doubts do not linger' },
  { id: 'en-h48', difficulty: 'hard', display: 'a tall heron stands motionless beside the shallow creek, waiting for minnows', target: 'a tall heron stands motionless beside the shallow creek, waiting for minnows' },
  { id: 'en-h49', difficulty: 'hard', display: 'open-air stalls display bright tulips, potted basil, and wildflower honey', target: 'open-air stalls display bright tulips, potted basil, and wildflower honey' },
  { id: 'en-h50', difficulty: 'hard', display: 'seasoned cyclists shift into a lower gear well ahead of long, steep gravel climbs', target: 'seasoned cyclists shift into a lower gear well ahead of long, steep gravel climbs' },
];

const CODE_PROMPTS: PromptItem[] = [
  // Easy (35): short, clean syntax & CLI
  { id: 'code-e01', difficulty: 'easy', display: 'const port = 8082;', target: 'const port = 8082;' },
  { id: 'code-e02', difficulty: 'easy', display: 'npm run build && npm test', target: 'npm run build && npm test' },
  { id: 'code-e03', difficulty: 'easy', display: 'git status --short', target: 'git status --short' },
  { id: 'code-e04', difficulty: 'easy', display: 'docker compose ps -a', target: 'docker compose ps -a' },
  { id: 'code-e05', difficulty: 'easy', display: 'SELECT * FROM rooms;', target: 'SELECT * FROM rooms;' },
  { id: 'code-e06', difficulty: 'easy', display: 'let count = items.length;', target: 'let count = items.length;' },
  { id: 'code-e07', difficulty: 'easy', display: 'export const MAX = 8;', target: 'export const MAX = 8;' },
  { id: 'code-e08', difficulty: 'easy', display: 'return list.slice(0, 5);', target: 'return list.slice(0, 5);' },
  { id: 'code-e09', difficulty: 'easy', display: 'git switch -c feat/ui', target: 'git switch -c feat/ui' },
  { id: 'code-e10', difficulty: 'easy', display: 'npx tsc --noEmit', target: 'npx tsc --noEmit' },
  { id: 'code-e11', difficulty: 'easy', display: 'npx vitest run', target: 'npx vitest run' },
  { id: 'code-e12', difficulty: 'easy', display: 'const ok = res.status === 200;', target: 'const ok = res.status === 200;' },
  { id: 'code-e13', difficulty: 'easy', display: 'if (!room) return null;', target: 'if (!room) return null;' },
  { id: 'code-e14', difficulty: 'easy', display: 'ws.close(1000, "done");', target: 'ws.close(1000, "done");' },
  { id: 'code-e15', difficulty: 'easy', display: 'docker logs -f keyrace-app', target: 'docker logs -f keyrace-app' },
  { id: 'code-e16', difficulty: 'easy', display: 'const ids = new Set<string>();', target: 'const ids = new Set<string>();' },
  { id: 'code-e17', difficulty: 'easy', display: 'curl -fsS localhost:8082/healthz', target: 'curl -fsS localhost:8082/healthz' },
  { id: 'code-e18', difficulty: 'easy', display: 'git pull --ff-only origin main', target: 'git pull --ff-only origin main' },
  { id: 'code-e19', difficulty: 'easy', display: 'clearInterval(timer);', target: 'clearInterval(timer);' },
  { id: 'code-e20', difficulty: 'easy', display: 'res.status(200).json({ ok: true });', target: 'res.status(200).json({ ok: true });' },
  { id: 'code-e21', difficulty: 'easy', display: 'type Mode = "ja" | "en" | "code";', target: 'type Mode = "ja" | "en" | "code";' },
  { id: 'code-e22', difficulty: 'easy', display: 'const sum = a + b + c;', target: 'const sum = a + b + c;' },
  { id: 'code-e23', difficulty: 'easy', display: 'import path from "node:path";', target: 'import path from "node:path";' },
  { id: 'code-e24', difficulty: 'easy', display: 'mkdir -p dist/server', target: 'mkdir -p dist/server' },
  { id: 'code-e25', difficulty: 'easy', display: 'print(len(records))', target: 'print(len(records))' },
  { id: 'code-e26', difficulty: 'easy', display: 'fmt.Println("ready")', target: 'fmt.Println("ready")' },
  { id: 'code-e27', difficulty: 'easy', display: 'cargo test --quiet', target: 'cargo test --quiet' },
  { id: 'code-e28', difficulty: 'easy', display: 'DELETE FROM logs WHERE id = 1;', target: 'DELETE FROM logs WHERE id = 1;' },
  { id: 'code-e29', difficulty: 'easy', display: 'border-radius: 12px;', target: 'border-radius: 12px;' },
  { id: 'code-e30', difficulty: 'easy', display: 'display: grid; gap: 16px;', target: 'display: grid; gap: 16px;' },
  { id: 'code-e31', difficulty: 'easy', display: 'git diff --stat HEAD~1', target: 'git diff --stat HEAD~1' },
  { id: 'code-e32', difficulty: 'easy', display: 'npm ci --omit=dev', target: 'npm ci --omit=dev' },
  { id: 'code-e33', difficulty: 'easy', display: 'const now = Date.now();', target: 'const now = Date.now();' },
  { id: 'code-e34', difficulty: 'easy', display: 'ls -la /etc/cloudflared', target: 'ls -la /etc/cloudflared' },
  { id: 'code-e35', difficulty: 'easy', display: 'systemctl status cloudflared', target: 'systemctl status cloudflared' },

  // Medium (35): standard single-liners
  { id: 'code-m01', difficulty: 'medium', display: 'const wss = new WebSocketServer({ server, path: "/ws" });', target: 'const wss = new WebSocketServer({ server, path: "/ws" });' },
  { id: 'code-m02', difficulty: 'medium', display: 'export type RoomPhase = "lobby" | "countdown" | "racing";', target: 'export type RoomPhase = "lobby" | "countdown" | "racing";' },
  { id: 'code-m03', difficulty: 'medium', display: 'SELECT id, name, wpm FROM results ORDER BY rank ASC;', target: 'SELECT id, name, wpm FROM results ORDER BY rank ASC;' },
  { id: 'code-m04', difficulty: 'medium', display: 'docker compose up -d --build && docker compose ps', target: 'docker compose up -d --build && docker compose ps' },
  { id: 'code-m05', difficulty: 'medium', display: 'if (room.players.length >= 8) return sendError("ROOM_FULL");', target: 'if (room.players.length >= 8) return sendError("ROOM_FULL");' },
  { id: 'code-m06', difficulty: 'medium', display: 'const next = items.filter((item) => item.connected === true);', target: 'const next = items.filter((item) => item.connected === true);' },
  { id: 'code-m07', difficulty: 'medium', display: 'ws.send(JSON.stringify({ type: "room_state", room }));', target: 'ws.send(JSON.stringify({ type: "room_state", room }));' },
  { id: 'code-m08', difficulty: 'medium', display: 'curl -fsS https://example.com/healthz', target: 'curl -fsS https://example.com/healthz' },
  { id: 'code-m09', difficulty: 'medium', display: 'app.get("/healthz", (_req, res) => res.json({ ok: true }));', target: 'app.get("/healthz", (_req, res) => res.json({ ok: true }));' },
  { id: 'code-m10', difficulty: 'medium', display: 'const [status, setStatus] = useState<"idle" | "open">("idle");', target: 'const [status, setStatus] = useState<"idle" | "open">("idle");' },
  { id: 'code-m11', difficulty: 'medium', display: 'font-variant-numeric: tabular-nums; letter-spacing: 0;', target: 'font-variant-numeric: tabular-nums; letter-spacing: 0;' },
  { id: 'code-m12', difficulty: 'medium', display: 'const seat = [0, 1, 2, 3].find((s) => !used.has(s));', target: 'const seat = [0, 1, 2, 3].find((s) => !used.has(s));' },
  { id: 'code-m13', difficulty: 'medium', display: 'const timer = setInterval(() => tickBots(room), 250);', target: 'const timer = setInterval(() => tickBots(room), 250);' },
  { id: 'code-m14', difficulty: 'medium', display: 'def clamp(val: float, lo: float, hi: float) -> float:', target: 'def clamp(val: float, lo: float, hi: float) -> float:' },
  { id: 'code-m15', difficulty: 'medium', display: 'counts = {k: v for k, v in items.items() if v > 0}', target: 'counts = {k: v for k, v in items.items() if v > 0}' },
  { id: 'code-m16', difficulty: 'medium', display: 'with open("config.json", "r", encoding="utf-8") as f:', target: 'with open("config.json", "r", encoding="utf-8") as f:' },
  { id: 'code-m17', difficulty: 'medium', display: 'pytest -q --maxfail=1 tests/test_romaji.py', target: 'pytest -q --maxfail=1 tests/test_romaji.py' },
  { id: 'code-m18', difficulty: 'medium', display: 'func NewPool(max int) *Pool { return &Pool{limit: max} }', target: 'func NewPool(max int) *Pool { return &Pool{limit: max} }' },
  { id: 'code-m19', difficulty: 'medium', display: 'go test -race -count=1 ./internal/...', target: 'go test -race -count=1 ./internal/...' },
  { id: 'code-m20', difficulty: 'medium', display: 'let total: usize = items.iter().map(|x| x.len()).sum();', target: 'let total: usize = items.iter().map(|x| x.len()).sum();' },
  { id: 'code-m21', difficulty: 'medium', display: 'cargo clippy --all-targets -- -D warnings', target: 'cargo clippy --all-targets -- -D warnings' },
  { id: 'code-m22', difficulty: 'medium', display: 'CREATE INDEX idx_scores_created ON scores (created_at DESC);', target: 'CREATE INDEX idx_scores_created ON scores (created_at DESC);' },
  { id: 'code-m23', difficulty: 'medium', display: 'UPDATE rooms SET phase = $1 WHERE code = $2 RETURNING *;', target: 'UPDATE rooms SET phase = $1 WHERE code = $2 RETURNING *;' },
  { id: 'code-m24', difficulty: 'medium', display: 'DELETE FROM sessions WHERE expires_at < NOW();', target: 'DELETE FROM sessions WHERE expires_at < NOW();' },
  { id: 'code-m25', difficulty: 'medium', display: 'INSERT INTO audit_log (actor, action) VALUES ($1, $2);', target: 'INSERT INTO audit_log (actor, action) VALUES ($1, $2);' },
  { id: 'code-m26', difficulty: 'medium', display: 'git log --oneline --graph --decorate -n 15', target: 'git log --oneline --graph --decorate -n 15' },
  { id: 'code-m27', difficulty: 'medium', display: 'tar -czf backup.tar.gz --exclude=node_modules ./src', target: 'tar -czf backup.tar.gz --exclude=node_modules ./src' },
  { id: 'code-m28', difficulty: 'medium', display: 'find . -maxdepth 3 -name "*.ts" -type f | sort', target: 'find . -maxdepth 3 -name "*.ts" -type f | sort' },
  { id: 'code-m29', difficulty: 'medium', display: 'const unique = Array.from(new Set(items.map((x) => x.id)));', target: 'const unique = Array.from(new Set(items.map((x) => x.id)));' },
  { id: 'code-m30', difficulty: 'medium', display: 'useEffect(() => () => controller.abort(), [controller]);', target: 'useEffect(() => () => controller.abort(), [controller]);' },
  { id: 'code-m31', difficulty: 'medium', display: 'grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));', target: 'grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));' },
  { id: 'code-m32', difficulty: 'medium', display: 'Buffer.from(payload, "utf8").toString("base64url");', target: 'Buffer.from(payload, "utf8").toString("base64url");' },
  { id: 'code-m33', difficulty: 'medium', display: 'openssl x509 -in cert.pem -noout -dates -subject', target: 'openssl x509 -in cert.pem -noout -dates -subject' },
  { id: 'code-m34', difficulty: 'medium', display: 'try { return JSON.parse(raw); } catch { return null; }', target: 'try { return JSON.parse(raw); } catch { return null; }' },
  { id: 'code-m35', difficulty: 'medium', display: 'const merged = { ...DEFAULT_CONFIG, ...userOverrides };', target: 'const merged = { ...DEFAULT_CONFIG, ...userOverrides };' },

  // Hard (35): dense symbols, generics, regex, SQL CTEs, complex pipelines
  { id: 'code-h01', difficulty: 'hard', display: 'const wpm = Math.round((chars / 5) / Math.max(1 / 60, (now - startedAt) / 60_000));', target: 'const wpm = Math.round((chars / 5) / Math.max(1 / 60, (now - startedAt) / 60_000));' },
  { id: 'code-h02', difficulty: 'hard', display: 'WITH ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY mode ORDER BY wpm DESC) AS rn FROM runs) SELECT * FROM ranked WHERE rn <= 10;', target: 'WITH ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY mode ORDER BY wpm DESC) AS rn FROM runs) SELECT * FROM ranked WHERE rn <= 10;' },
  { id: 'code-h03', difficulty: 'hard', display: 'const hmac = crypto.createHmac("sha256", secret).update(JSON.stringify(body)).digest("hex");', target: 'const hmac = crypto.createHmac("sha256", secret).update(JSON.stringify(body)).digest("hex");' },
  { id: 'code-h04', difficulty: 'hard', display: 'export type DeepReadonly<T> = { readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K] };', target: 'export type DeepReadonly<T> = { readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K] };' },
  { id: 'code-h05', difficulty: 'hard', display: 'const pattern = /\\{([^|{}]+)\\|([^|{}]+)\\}/g; while ((m = pattern.exec(ruby)) !== null) nodes.push(m[1]);', target: 'const pattern = /\\{([^|{}]+)\\|([^|{}]+)\\}/g; while ((m = pattern.exec(ruby)) !== null) nodes.push(m[1]);' },
  { id: 'code-h06', difficulty: 'hard', display: 'ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second); defer cancel()', target: 'ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second); defer cancel()' },
  { id: 'code-h07', difficulty: 'hard', display: 'if err := srv.Shutdown(ctx); err != nil && !errors.Is(err, http.ErrServerClosed) { log.Fatal(err) }', target: 'if err := srv.Shutdown(ctx); err != nil && !errors.Is(err, http.ErrServerClosed) { log.Fatal(err) }' },
  { id: 'code-h08', difficulty: 'hard', display: 'match state.try_lock() { Ok(mut g) => { g.insert(key, val); }, Err(_) => return Err(AppError::Busy) }', target: 'match state.try_lock() { Ok(mut g) => { g.insert(key, val); }, Err(_) => return Err(AppError::Busy) }' },
  { id: 'code-h09', difficulty: 'hard', display: 'sorted_rows = sorted(rows, key=lambda r: (-r["wpm"], -r["accuracy"], r["mistakes"], r["recorded_at"]))', target: 'sorted_rows = sorted(rows, key=lambda r: (-r["wpm"], -r["accuracy"], r["mistakes"], r["recorded_at"]))' },
  { id: 'code-h10', difficulty: 'hard', display: 'awk -F, "NR > 1 && $3 >= 95 { sum += $2; n++ } END { if (n > 0) printf \\"%.2f\\\\n\\", sum / n }" stats.csv', target: 'awk -F, "NR > 1 && $3 >= 95 { sum += $2; n++ } END { if (n > 0) printf \\"%.2f\\\\n\\", sum / n }" stats.csv' },
  { id: 'code-h11', difficulty: 'hard', display: 'jq -r ".players | sort_by(.seat) | .[] | [.seat, .name, .wpm, .accuracy] | @tsv" state.json', target: 'jq -r ".players | sort_by(.seat) | .[] | [.seat, .name, .wpm, .accuracy] | @tsv" state.json' },
  { id: 'code-h12', difficulty: 'hard', display: 'curl -fsS -X POST -H "Content-Type: application/json" -d \'{"type":"ping","ts":1700000000}\' https://api.example.com/v1/ping', target: 'curl -fsS -X POST -H "Content-Type: application/json" -d \'{"type":"ping","ts":1700000000}\' https://api.example.com/v1/ping' },
  { id: 'code-h13', difficulty: 'hard', display: 'const grouped = Object.groupBy(players, (p) => (p.isBot ? "bot" : p.connected ? "online" : "offline"));', target: 'const grouped = Object.groupBy(players, (p) => (p.isBot ? "bot" : p.connected ? "online" : "offline"));' },
  { id: 'code-h14', difficulty: 'hard', display: 'async function retryWithBackoff<T>(fn: () => Promise<T>, maxAttempts = 5, baseMs = 250): Promise<T> {', target: 'async function retryWithBackoff<T>(fn: () => Promise<T>, maxAttempts = 5, baseMs = 250): Promise<T> {' },
  { id: 'code-h15', difficulty: 'hard', display: 'border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); box-shadow: inset 0 1px 0 rgba(255,255,255,0.12);', target: 'border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent); box-shadow: inset 0 1px 0 rgba(255,255,255,0.12);' },
  { id: 'code-h16', difficulty: 'hard', display: 'tar -czf - --exclude=node_modules --exclude=dist . | ssh app-server "tar -xzf - -C ~/app && docker compose up -d --build"', target: 'tar -czf - --exclude=node_modules --exclude=dist . | ssh app-server "tar -xzf - -C ~/app && docker compose up -d --build"' },
  { id: 'code-h17', difficulty: 'hard', display: 'sed -i.bak -E "s#(https?://localhost:)(8080|8081)#\\18082#g" /etc/cloudflared/config.yml', target: 'sed -i.bak -E "s#(https?://localhost:)(8080|8081)#\\18082#g" /etc/cloudflared/config.yml' },
  { id: 'code-h18', difficulty: 'hard', display: 'SELECT mode, ROUND(AVG(wpm), 1) AS avg_wpm, MAX(wpm) AS peak FROM records GROUP BY mode HAVING COUNT(*) >= 5;', target: 'SELECT mode, ROUND(AVG(wpm), 1) AS avg_wpm, MAX(wpm) AS peak FROM records GROUP BY mode HAVING COUNT(*) >= 5;' },
  { id: 'code-h19', difficulty: 'hard', display: 'export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));', target: 'export const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : lo));' },
  { id: 'code-h20', difficulty: 'hard', display: 'const res = await Promise.allSettled(urls.map((u) => fetch(u, { signal: AbortSignal.timeout(3000) }).then((r) => r.json())));', target: 'const res = await Promise.allSettled(urls.map((u) => fetch(u, { signal: AbortSignal.timeout(3000) }).then((r) => r.json())));' },
  { id: 'code-h21', difficulty: 'hard', display: 'fn parse_frame(buf: &[u8]) -> Result<(u8, &[u8]), FrameError> { buf.split_first().map(|(&op, rest)| (op, rest)).ok_or(FrameError::Empty) }', target: 'fn parse_frame(buf: &[u8]) -> Result<(u8, &[u8]), FrameError> { buf.split_first().map(|(&op, rest)| (op, rest)).ok_or(FrameError::Empty) }' },
  { id: 'code-h22', difficulty: 'hard', display: 'for await (const chunk of fs.createReadStream(filePath, { highWaterMark: 65536 })) { hash.update(chunk); }', target: 'for await (const chunk of fs.createReadStream(filePath, { highWaterMark: 65536 })) { hash.update(chunk); }' },
  { id: 'code-h23', difficulty: 'hard', display: 'rg -n --glob "!{node_modules,dist}/**" "(transition-all|animate-pulse|bg-gradient)" src/client/', target: 'rg -n --glob "!{node_modules,dist}/**" "(transition-all|animate-pulse|bg-gradient)" src/client/' },
  { id: 'code-h24', difficulty: 'hard', display: 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}" | grep -E "keyrace|caddy|cloudflared"', target: 'docker ps --format "table {{.Names}}\\t{{.Status}}\\t{{.Ports}}" | grep -E "keyrace|caddy|cloudflared"' },
  { id: 'code-h25', difficulty: 'hard', display: 'const filtered = useMemo(() => records.filter((r) => r.mode === mode && r.accuracy >= minAcc).slice(0, 10), [records, mode, minAcc]);', target: 'const filtered = useMemo(() => records.filter((r) => r.mode === mode && r.accuracy >= minAcc).slice(0, 10), [records, mode, minAcc]);' },
  { id: 'code-h26', difficulty: 'hard', display: 'window.addEventListener("beforeunload", (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; });', target: 'window.addEventListener("beforeunload", (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; });' },
  { id: 'code-h27', difficulty: 'hard', display: 'type Exhaustive<T, U extends T> = Exclude<T, U> extends never ? true : false;', target: 'type Exhaustive<T, U extends T> = Exclude<T, U> extends never ? true : false;' },
  { id: 'code-h28', difficulty: 'hard', display: 'def pick_unbiased(pool: list[str], rng: random.SystemRandom) -> str: return pool[rng.randrange(len(pool))]', target: 'def pick_unbiased(pool: list[str], rng: random.SystemRandom) -> str: return pool[rng.randrange(len(pool))]' },
  { id: 'code-h29', difficulty: 'hard', display: 'git log --since="7 days ago" --pretty=format:"%h %ad %s" --date=short -- src/ server/', target: 'git log --since="7 days ago" --pretty=format:"%h %ad %s" --date=short -- src/ server/' },
  { id: 'code-h30', difficulty: 'hard', display: 'ss -tulpn | awk \'$1 == "tcp" && $5 ~ /:808[0-9]$/ { print $5, $7 }\'', target: 'ss -tulpn | awk \'$1 == "tcp" && $5 ~ /:808[0-9]$/ { print $5, $7 }\'' },
  { id: 'code-h31', difficulty: 'hard', display: 'const backoffMs = Math.min(8000, Math.round(500 * Math.pow(2, attempt) * (0.85 + Math.random() * 0.3)));', target: 'const backoffMs = Math.min(8000, Math.round(500 * Math.pow(2, attempt) * (0.85 + Math.random() * 0.3)));' },
  { id: 'code-h32', difficulty: 'hard', display: 'CREATE TRIGGER trg_rooms_updated BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION touch_updated_at();', target: 'CREATE TRIGGER trg_rooms_updated BEFORE UPDATE ON rooms FOR EACH ROW EXECUTE FUNCTION touch_updated_at();' },
  { id: 'code-h33', difficulty: 'hard', display: 'HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD node -e "fetch(\'http://127.0.0.1:8082/healthz\').then(r=>process.exit(r.ok?0:1))"', target: 'HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD node -e "fetch(\'http://127.0.0.1:8082/healthz\').then(r=>process.exit(r.ok?0:1))"' },
  { id: 'code-h34', difficulty: 'hard', display: 'const [a, b] = [room.players.filter((p) => !p.isBot), room.players.filter((p) => p.isBot)].map((g) => g.length);', target: 'const [a, b] = [room.players.filter((p) => !p.isBot), room.players.filter((p) => p.isBot)].map((g) => g.length);' },
  { id: 'code-h35', difficulty: 'hard', display: 'journalctl -u cloudflared -S "-15m" -o json | jq -r "select(.PRIORITY <= \\"4\\") | .MESSAGE"', target: 'journalctl -u cloudflared -S "-15m" -o json | jq -r "select(.PRIORITY <= \\"4\\") | .MESSAGE"' }
];

export const FIRST_HALF_COUNT = 5;
export const SECOND_HALF_COUNT = 5;
export const PROMPTS_PER_RACE = FIRST_HALF_COUNT + SECOND_HALF_COUNT;

function randomIntBelow(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0;
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
    const limit = Math.floor(0x1_0000_0000 / maxExclusive) * maxExclusive;
    const buf = new Uint32Array(1);
    while (true) {
      cryptoObj.getRandomValues(buf);
      if (buf[0] < limit) {
        return buf[0] % maxExclusive;
      }
    }
  }
  return Math.floor(Math.random() * maxExclusive);
}

export function secureShuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomIntBelow(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getPromptPool(mode: GameMode): readonly PromptItem[] {
  return mode === 'ja' ? JA_PROMPTS : mode === 'en' ? EN_PROMPTS : CODE_PROMPTS;
}

function drawFromPool(
  pool: readonly PromptItem[],
  count: number,
  excludeIds: ReadonlySet<string>
): PromptItem[] {
  const fresh = pool.filter((item) => !excludeIds.has(item.id));
  const picked = secureShuffle(fresh).slice(0, count);
  if (picked.length < count) {
    const pickedIds = new Set(picked.map((p) => p.id));
    const fallback = secureShuffle(pool.filter((item) => !pickedIds.has(item.id)));
    picked.push(...fallback.slice(0, count - picked.length));
  }
  return picked;
}

export function pickPrompts(
  mode: GameMode,
  count: number = PROMPTS_PER_RACE,
  excludeIds?: ReadonlySet<string>
): PromptItem[] {
  const pool = getPromptPool(mode);
  const targetCount = Math.min(count, pool.length);
  if (!excludeIds || excludeIds.size === 0) {
    return secureShuffle(pool).slice(0, targetCount);
  }
  return drawFromPool(pool, targetCount, excludeIds);
}

/** The prompts everyone shares: the easy opening and one medium after it. */
export function pickRacePrompts(
  mode: GameMode,
  excludeIds: ReadonlySet<string> = new Set()
): PromptItem[] {
  const pool = getPromptPool(mode);
  return [
    ...drawFromPool(pool.filter((p) => p.difficulty === 'easy'), FIRST_HALF_COUNT, excludeIds),
    ...drawFromPool(pool.filter((p) => p.difficulty === 'medium'), 1, excludeIds)
  ];
}
