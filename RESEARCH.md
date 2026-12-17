# シーンAの観察ノート

2026-12-17、制作前に公開資料を検索・閲覧。画像データやモデルは取り込まない。以下は観察と、それを誇張・簡略化する設計判断。

- [ルンド大学の離陸時の風洞観察](https://www.lunduniversity.lu.se/node/5148) と [オーストラリア博物館の形態解説](https://australian.museum/learn/species-identification/ask-an-expert/what-do-butterflies-moths-and-skippers-look-like/)。打ち上げ時に左右の翼がカップ状に閉じる。前翅は細長く後翅は丸い。胸を軸に左右別に動く湾曲した厚い翅を作り、閉じるほど反りを強める。胴と触角を残し、飛び出しに上下動を入れる。
- [Wind structures and Wind Forces in Forests](https://ora.ox.ac.uk/objects/uuid%3A16f42b9c-a87c-43f9-bcc3-def409aa61d5/files/m05160d2c7f7bc193136d51c6cbed2d0c)。穂波には、植物が押される波面が間欠的に移動する様子が現れる。草の根を固定し、曲がる位置と光る穂先を空間的に揃える。操作の風は幅のある波として伝播させる。
- [Liang & Mahadevan, Growth, geometry, and mechanics of a blooming lily](https://pmc.ncbi.nlm.nih.gov/articles/PMC3078366/)。ユリでは花弁の縁の成長が曲率変化を促す。[RHS のヒナギク](https://www.rhs.org.uk/plants/94326/bellis-perennis/details) は黄の中心と桃色を帯びた白い花、へら形の葉を持つ。架空の花にもこの配色と、縁が広がり外へ反る開き方を採る。ユリの機構を他種に一般化する意図はない。
- [Met 所蔵の Vionnet のイブニングドレス](https://www.metmuseum.org/art/collection/search/765647)。チュールの波形と花刺繍の曲線が響き合う。スカートの裾を波打たせ、襞に沿った金の縁と花飾りを加える。虹の色は原画から着想。
- [Animal Diversity Web のアナウサギ](https://animaldiversity.org/accounts/Oryctolagus_cuniculus/)。背より明るい腹、白い尾、ノウサギより短い耳と脚。小ぶりな耳、丸みのある連続した胴、淡いクリームの毛色に整理。
- [英国気象庁の積雲](https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/low-level-clouds)。盛り上がった白い頂と暗い底を、凹凸のある雲塊の上下の散乱色に使う。
- [米国国立公園局の氷河地形](https://www.nps.gov/glac/learn/nature/glacial-geology.htm) と [桜](https://www.nps.gov/subjects/cherryblossom/types-of-trees.htm)。尖峰と谷底の湖を遠景に置く。枝先の房状の花は白桃色の塊と小花に分ける。
- [バイエルン州の城の建設史](https://www.neuschwanstein.de/englisch/palace/history.htm)。淡い石灰岩の外装、塔と門のある構成を遠くの城のシルエットに用いる。

顔や髪形、ティアラ、宝石、城の尖塔の配色、金の光の粒、蝶の群れの描く道や魔法の反応は創作。原画2枚は構図と色の目視比較に限って使用。

- 撮影の技術調査では [Mesa の DRI インターフェース定義](https://raw.githubusercontent.com/chaotic-cx/mesa-mirror/main/include/GL/internal/dri_interface.h) と [DRI ローダーの実装](https://raw.githubusercontent.com/chaotic-cx/mesa-mirror/main/src/gallium/targets/dril/dril_target.c) を参照。検証専用のアダプターで使用するローカル描画環境の確認に限る。

## Round 2　実装前の追加調査

- [Marschner ほかの毛髪散乱の計測](https://www.cs.cornell.edu/~srm/publications/SG03-hair-abstract.html) では反射の山が複数あり、繊維の回転にも依存する。毛束を細分化し、毛流れに沿う細い光と幅のある暖色光を分ける。論文の散乱モデルを完全に実装するものではない。
- [Met の服飾展図録、60ページ](https://resources.metmuseum.org/resources/metpublications/pdf/In_Style_Celebrating_Fifty_Years_of_the_Costume_Institute_The_Metropolitan_Museum_of_Art_Bulletin_v_45_no_2_Fall_1987.pdf#page=66) にある淡い青のチュールと虹色のスパンコール、[所蔵ドレスの素材](https://www.metmuseum.org/art/collection/search/931014) の絹・ビーズ・結晶を参考に、襞から返る光と刺繍や小粒の反射の鋭さを変える。
- [ミズーリ大学の蝶の観察資料 p.4](https://extension.missouri.edu/media/wysiwyg/Extensiondata/Pro/4h/Docs/Projects/OutdoorsNature/Wildlife/Butterfly-Gardening-and-Conservation1.pdf#page=4) の鱗粉の色素と構造色、眼状紋から、角度で色の変わる翅と縁の斑点を設計。
- [Animal Diversity Web のワタオウサギの一種](https://animaldiversity.org/accounts/Sylvilagus_nuttallii/) の長く毛深い後脚、白い腹とひげ、褐色の背を観察。膝、足先、短い体毛と細いひげを造形する。毛色の配分、耳の長さと動きは創作。
- [米国国立公園局のヨセミテの地形](https://www.nps.gov/yose/learn/nature/geology.htm) の U 字谷、氷河湖と支谷から落ちる滝を参考に、川筋を見通せる低い中央と左右の切り立つ尾根を設計。架空の山並み、城下、風の軌道、人物の造形や身振りは原画からの着想と創作。
- [RHS のルピナス](https://www.rhs.org.uk/plants/10573/lupinus-polyphyllus/details) の縦長の穂に集まる青紫の花を参考に、丸い花と背丈が異なる群生を作る。季節、配置と色の比率は創作。
- [米国気象局による薄明光線の観察](https://www.weather.gov/owlie/weird-weather) の雲の隙間から届く明暗帯を参考に、視線と太陽方向、距離で谷の霞に暖かな光の筋を加える。雲による多重散乱の計算は省略する。

## Round 3　実装前の追加調査と設計方針

- [GPU Gems 16章](https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering) の肌の明暗境界に出る赤みを参考に、直接光の入射角に応じて暖色を足す。皮膚内部の光路は解かない。[Johns Hopkins の手の構造図](https://www.hopkinsmedicine.org/health/treatment-tests-and-therapies/anatomy-of-the-hand) を基に、親指は2節、ほかは3節で長さと曲がりを変える。
- [Blender Manual の毛の束ね方](https://docs.blender.org/manual/en/2.82/physics/particles/emitter/children.html) で親の経路に沿う子の毛と途中の束ね具合を確認。太い芯と周囲の細い房に共通の曲線を使い、先端のばらつきとねじれを分ける。色と髪型は創作。
- [ミシガン大学のワタオウサギ](https://animaldiversity.org/accounts/Sylvilagus_floridanus/) の大きな目、色の異なる上毛と下毛を参考に、目の反射と背の毛先の明度を変える。[NPS のオジロジカ調査 p.30](https://irma.nps.gov/DataStore/FileSource/Get/2172956?filename=NPS_NER_NRTR_2006_051.pdf#page=30) に記載された赤褐色と白斑、近景原画の姿勢を子鹿の参考にした。動物の動作や蝶への反応は創作。
- [RHS のチューリップ](https://www.rhs.org.uk/plants/tulip) の杯状の花と幅広の葉、[八重桜](https://www.rhs.org.uk/plants/138501/prunus-royal-burgundy-d/details) の枝にまとまって咲く桃色の房を参考にする。草原に深さの異なる花を交ぜ、枝の途中にも房を置く。
- [NPS の山の霞](https://www.nps.gov/articles/000/where-mountains-breathe.htm) の青く見える尾根を参考に、距離で色と明暗差を変える。[ヨセミテ滝の観察地点](https://www.nps.gov/places/000/yosemite-falls.htm) の段差、岩と飛沫を手掛かりに落水の途中を分ける。山の割れ目、樹林の分布、雲形は創作。
- 蝶の形状と光沢、絹、草波、雲は前2周の資料を再利用。顔立ち、衣装の配色、カメラ位置と太陽の演出は原画と現状画面を見比べて決定した。

## プリンセス専用　追加1周の事前調査

- [笑顔の強さと目元の動作を比較した研究](https://pmc.ncbi.nlm.nih.gov/articles/PMC7193529/) で、口角を引く AU12 に、頬を上げて目の開きを狭める AU6 が伴うときの特徴を確認した。同じ表情の値で口角、頬の頂点、下まぶたを動かし、瞬きは別に制御する。
- [Physically Based Rendering 第4版・毛髪の散乱](https://www.pbr-book.org/4ed/Reflection_Models/Scattering_from_Hair) の毛の長手方向を基準とする散乱と図9.55の明るい髪の多重散乱の比較を参照。房の接線方向に応じた反射と、疎な毛先に回り込む琥珀色の光に近似する。毛の内部の光路追跡はしない。
- [Met 所蔵の Vionnet のイブニングドレス](https://www.metmuseum.org/art/collection/search/765647) は半透明のチュールの曲線と刺繍した花綱が呼応する。[Charles James の Swan](https://www.metmuseum.org/art/collection/search/175459) は透明なシフォンと硬いチュールを併用。裏地と薄布の張り出しを変え、布の折れに合わせて刺繍を曲げる。袖の下の腕と、刺繍の手前を通る薄布は深度のある立体で作る。
- 顔の断面寸法、目や髪の色、分け目、毛束の分岐、袖の裁ち方と裾の広がりは原画2枚と qa3 の実画面を見て設計した創作。参照画像は配布物に含めない。

## シーンB　浮上と空の庭園（2026-12-17、実装前の Web 調査）

- [Met「Butterfly」](https://www.metmuseum.org/art/collection/search/172500)。James の絹シフォン、サテンと複数色のチュールを使う大きく張り出したシルエットから、腰は絞り、空中では風下に布と蝶の量を偏らせる。
- [Monarch Joint Venture、メキシコの越冬地](https://monarchjointventure.org/faq/overwintering/visiting-mexican-overwintering-sites) では山地のモミ林の狭い範囲に集まった群れがやがて飛び始める。腰と裾に休む濃い集団、その縁に離着する蝶を置く。模様と羽ばたきはAを継承。
- [NASA、翼端渦](https://www.nasa.gov/aeronautics/aeronautics-stem/bga/downwash-effects-on-lift/) の細い凝結の筋と周囲の旋回を参考に、奥から手前へ回り込む芯と、その周りにずれて巻く花弁を分ける。航空力学の再現ではない。[NPS、桜の品種](https://www.nps.gov/subjects/cherryblossom/types-of-trees.htm) の房咲きと淡くなるピンクを花塊と舞う花弁の配色に使う。
- [Met Office、積雲](https://weather.metoffice.gov.uk/learn-about/weather/types-of-weather/clouds/low-level-clouds) の明るい房状の上部と暗く比較的平らな底を、上下非対称の凹凸と暖色の上縁、青紫の底に置き換える。
- [UNESCO、武陵源](https://whc.unesco.org/en/list/640/) の細い砂岩峰、広葉樹林、自然橋、雲霧と滝から、島の下を割れた岩柱、上を緑と花の庭にする。[NPS、Bridalveil Fall](https://www.nps.gov/places/000/bridalveil-fall.htm) の断崖を落ちる細い水流を参考に落水を分ける。
- [National Trust、Stowe の Rotunda](https://heritagerecords.nationaltrust.org.uk/HBSMR/MonRecord.aspx?uid=MNA130142) の十本のイオニア式円柱でドームを支える開放的な円堂を遠景の目印にする。[Animal Diversity Web、ウマ属](https://animaldiversity.org/accounts/Equus/) の馬の尾は付け根から毛がある。島の子馬は尻から尾先まで房をつなげる。
- 浮遊島、角と虹色のたてがみ、光る風、蝶で浮く仕組み、靴、島の花と操作の対応は創作。人物・兎・子鹿・草花・翅の基礎はAの調査と造形を再利用する。原画2枚は構図、動きと色の比較に限る。

## シーンB　プリンセスの追加1周（実装前）

- [Horn ほか、上方視と上まぶたの協調](https://pubmed.ncbi.nlm.nih.gov/10745217/) は、瞬き以外で眼球の上下動と上まぶたが強く連動することを示している。空を見上げるときは上まぶたの弧を上げ、虹彩の中心も上寄りにする。瞬きの時刻は既存のものを使う。頬と口角の連動にはシーンAの笑顔の調査を再利用。
- [Met 所蔵の Charles James「Butterfly」](https://www.metmuseum.org/art/collection/search/172500) の異なる色の透明なチュールを重ねたときの色の深みと、[同館図録 p.73](https://resources.metmuseum.org/resources/metpublications/pdf/Recent_Acquisitions_A_Selection_2008_2010_The_Metropolitan_Museum_of_Art_Bulletin_v_68_no_2_Fall_2010.pdf#page=73) のサテン、シフォン、藤色と白のチュールを参照。淡い胴衣に沿わせた金糸と、蝶の一部が透ける薄布の反射と透過を分ける。
- 髪は前掲の毛髪散乱と束ね方の資料を再利用。顔の断面、瞳や髪の色、風に巻き上がる房の曲線、ひだと蝶の位置関係は原画2枚と実画面を基にした創作。参照画像や外部のデータは組み込まない。

## シーンC　大桜と空の庭園（2026-12-17、造形前の Web 調査）

- [三春町の三春滝桜](https://www.town.miharu.fukushima.jp/soshiki/7/02-0101setumei1.html) は樹高13.5 m、根回り11.3 m。枝張りは南14.5 mに対して北5.5 m。低い位置から幹を分け、非対称に張り出す枝と下垂する先端で幅のある樹冠を作る。根元には放射状の隆起を設ける。
- [NC State Extension の Yoshino Cherry](https://plants.ces.ncsu.edu/plants/prunus-x-yedoensis/) の横に伸びる皮目と艶、房に集まる淡い花を参照。老木の縦の割れの間に横筋を入れ、濃い紅の蕾が五弁の淡い花に開く配色にする。複数の品種を参考にした架空の木。
- [ギリシャ政府観光局のメテオラ](https://www.visitgreece.gr/en/routes/meteora-pilgrimage-between-heaven-and-earth) の侵食された砂岩と崖上の建物、[ポン・デュ・ガール](https://pontdugard.fr/en/discover/monument) の大小のアーチを手掛かりに、岩柱の頂に花の庭と建物を置き、太い弓形の橋と小さな欄干の反復で島々をつなぐ。
- [米国国立公園局の Horsetail Fall](https://www.nps.gov/yose/planyourvisit/horsetailfall.htm) の細い落水が夕日を拾う様子から、谷側の青い水と日向の金桃色の反射を分ける。[米国気象局の空の色](https://www.weather.gov/fgz/SkyBlue) に沿って、水平線の淡い空と低い太陽の暖色、上空の青紫を使い分ける。
- 人物・布・蝶・兎・子鹿・花はA、子馬の骨格・たてがみと尾、円堂、雲はBの資料と立体モデルを引き継ぐ。浮遊する城、角、魔法の光、開花の波と遊びの対応は創作。benchmarkC の2枚は画角、色、密度の比較にのみ使用。

## シーンC　プリンセス専用の追加1周

- [Horn ほかの上方視の研究](https://pubmed.ncbi.nlm.nih.gov/10745217/) を再確認。大桜を見上げる場面は虹彩を高くし、上まぶたが開く幅も連動させる。丘には手元を見る視線を残す。
- [PBRT 第4版の毛髪散乱](https://www.pbr-book.org/4ed/Reflection_Models/Scattering_from_Hair) と前掲の毛束の資料を参照。巻き毛の接線に応じた光沢、密な内側の褐色と疎な先端の金色の差で透過光を近似する。
- [Met の展覧会解説](https://www.metmuseum.org/ja/exhibitions/sleeping-beauties-reawakening-fashion/visiting-guide) と [同館図録の Dior「Junon」](https://resources.metmuseum.org/resources/metpublications/pdf/In_Style_Celebrating_Fifty_Years_of_The_Costume_Institute_The_Metropolitan_Museum_of_Art_Bulletin_v_45_no_2_Fall_1987.pdf#page=62) の波形の区切りと縁の装飾を参照。薄布の先が揃わないように裁ち、曲がる縁に色を残す。
- 顔の寸法、髪の曲線、布と蝶の色、着地点は原画と実画面から決めた創作。資料の画像や形状データは使用しない。

## 拡充　風ドレスを「ゲーム」にする

- 今回は Web 調査を行っていない。以下は一般知識と既存資料にもとづく創作。
- 虹の帯は外側から赤・橙・黄・緑・青・藍・紫の順に置き、主虹の並びに合わせた。帯の太さ、淡い下地、贈り物の星が届くと光る仕組みは創作。
- うさぎが跳び上がって半ひねりする動き(ビンキー)は、うれしいときの仕草として知られる動作を誇張した。追いかけっこの経路と待つ時の前足の上げ方は創作。
- ミツバチ妖精は、丸い胴の縞・触角・前後2対の翅という蜂の特徴だけを借りた。顔、ほお、花飾り、光る花粉玉は創作で、虫の細部の写実表現は避けた。
- ユニコーンは子馬の立体モデルに、ねじれた角と7色の尾を足した。虹の滑り台、花かんむり、空中メリーゴーランドは創作。
