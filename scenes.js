(() => {
  'use strict';
  // Each storyboard is an original three-shot scene for the focus word.
  const stories = {
    decide: ['trail', '岔路前，要往哪裡走？', '🐿️|Pip comes to a fork in the trail.|皮皮來到岔路。', '🧭|He decides to take the left path.|他決定走左邊。', '👣|He follows it home.|他沿著小路走回家。'],
    different: ['pond', '兩顆蛋有什麼不同？', '🦆|A duck finds two eggs.|鴨子發現兩顆蛋。', '🥚|She looks closely at both eggs.|她仔細看這兩顆蛋。', '🔍|She sees different colors on their shells.|她看見蛋殼的顏色不一樣。'],
    friendship: ['woods', '刺蝟與兔子怎麼成為朋友？', '🦔|A hedgehog is cold and alone.|刺蝟獨自發抖。', '🐇|A rabbit shares her warm burrow.|兔子讓刺蝟進溫暖的地洞。', '🤝|Their friendship begins that night.|他們的友誼從那晚開始。'],
    glance: ['trail', '把飛行員短暫的一眼拍下來。', '🧑‍✈️|The pilot hears a bell.|飛行員聽見鈴聲。', '👀|She takes a quick glance at the clock.|她很快地瞄一眼時鐘。', '🛩️|Then she looks back at the runway.|接著她轉回去看跑道。'],
    proper: ['village', '修好木門需要合適的工具。', '🚪|The gate has a loose screw.|門上的螺絲鬆了。', '🪛|Mia picks the proper tool, a screwdriver.|米雅拿了合適的工具：螺絲起子。', '✅|She tightens the screw.|她把螺絲鎖緊了。'],
    relationship: ['woods', '用線索找出兩隻熊的關係。', '🐻|A small cub calls for help.|小熊呼救。', '🐾|Its mother comes when she hears the call.|媽媽聽見便趕來。', '💞|Now we know their relationship: mother and cub.|我們知道了牠們的關係：媽媽和幼熊。'],
    stare: ['night', '這一次，眼睛停留了很久。', '🦉|An owl lands by the tent.|貓頭鷹停在帳篷旁。', '👀|We stare at the owl for a long time.|我們久久凝視著牠。', '🌲|At last it flies away into the trees.|最後，牠飛回林子裡。'],
    trade: ['village', '兩個朋友想交換點心。', '🍎|I have an apple. You have a pear.|我有蘋果，你有梨子。', '🤝|We agree to trade our fruit.|我們決定交換水果。', '🍐|Now I have the pear, and you have the apple.|現在我有梨子，你有蘋果。'],
    believe: ['mountain', '嚮導說山洞就在附近。', '🗺️|The guide says a cave is near.|嚮導說附近有洞穴。', '🧭|I believe her and follow her map.|我相信她，跟著她的地圖走。', '⛰️|Soon we reach the cave.|不久，我們抵達洞穴。'],
    delicious: ['village', '湯嚐起來怎麼樣？', '🍲|Dad makes a pot of soup.|爸爸煮了一鍋湯。', '🥄|I taste a spoonful.|我嚐了一匙。', '😋|It is delicious! I ask for more.|真美味！我還想再喝。'],
    feast: ['village', '村子的節日到了。', '🧺|The neighbors bring baskets of food.|鄰居提著好幾籃食物來。', '🍽️|They lay the food on one long table.|他們把食物擺上長桌。', '🥳|Everyone shares the big feast.|大家一起享用盛宴。'],
    fond: ['pond', '找出妮娜對烏龜的感受。', '🐢|Nina meets a turtle at the pond.|妮娜在池塘遇見一隻烏龜。', '📅|She visits it every day.|她每天都去看牠。', '💚|Soon she is very fond of the turtle.|不久她變得很喜歡這隻烏龜。'],
    lesson: ['trail', '小狐從自己的經驗學到了什麼？', '🦊|Fox forgets to tie his shoes.|小狐忘了綁鞋帶。', '👟|He trips over a loose lace.|他被鬆掉的鞋帶絆倒。', '🪢|He learns a lesson and ties them next time.|他學到教訓，下次先綁鞋帶。'],
    remarkable: ['sky', '小小蜂鳥展示了一項特別的本領。', '🌺|A hummingbird stops at a flower.|蜂鳥停在花前。', '🐦|Then it flies backward!|接著牠往後飛！', '✨|We cheer for its remarkable flight.|我們為牠非凡的飛行本領喝采。'],
    snatch: ['shore', '海鷗一瞬間就帶走了食物。', '🥪|A sandwich sits on the picnic table.|桌上放著一份三明治。', '🪽|A gull swoops down to snatch it.|海鷗俯衝下來一把叼走它。', '🌊|It flies away with the sandwich.|牠帶著三明治飛走了。'],
    story: ['night', '把營火旁的小故事排成開頭、中間和結尾。', '⛺|At camp, Dad starts a story about a lost cat.|爸爸在營地開始講迷路小貓的故事。', '🐈|In the middle, the cat follows a light.|故事中間，小貓跟著燈光走。', '🏠|At the end, the cat is home.|結尾時，小貓回到家了。'],
    bury: ['woods', '松鼠準備把橡實藏進土裡。', '🕳️|A squirrel digs a hole.|松鼠挖了一個洞。', '🌰|It drops an acorn into the hole.|牠把橡實放進洞裡。', '🍂|It adds soil to bury the acorn.|牠用土把橡實埋起來。'],
    escape: ['pond', '小青蛙怎麼脫險？', '🐍|A hungry snake moves closer.|飢餓的蛇靠近了。', '🐸|The frog jumps into the pond to escape.|青蛙跳入池塘逃跑。', '🪷|It is safe under a lily pad.|牠安全地躲在浮葉下。'],
    habitat: ['pond', '找出對青蛙有用的棲地線索。', '🔎|We look for a frog by a dry rock.|我們在乾石旁找青蛙。', '💧|Then we find water, insects, and reeds.|接著看到水、昆蟲和蘆葦。', '🐸|We spot the frog in its pond habitat.|我們在池塘棲地發現了青蛙。'],
    journey: ['mountain', '從出發到抵達的旅程。', '🎒|We pack for a long journey.|我們為長途旅行打包。', '⛰️|We cross the hills on foot.|我們步行越過山丘。', '🏁|At last we reach our village.|最後我們抵達村莊。'],
    nature: ['woods', '到戶外觀察大自然。', '🏠|We leave the house to explore nature.|我們離開屋子去探索大自然。', '🍃|On the trail we see trees and birds.|我們在步道上看到樹木和鳥。', '📒|Back home, we draw what we saw.|回家後，我們畫下看見的事物。'],
    peek: ['woods', '狐狸想偷看，卻不想被發現。', '🦊|Fox hides behind a tree.|小狐躲在樹後。', '👁️|He leans out to peek at the nest.|他探出頭偷看鳥巢。', '🌳|Then he ducks back behind the tree.|他又縮回樹後。'],
    restless: ['night', '今晚小狗怎麼睡都睡不著。', '🛏️|At bedtime the puppy lies down.|睡覺時間，小狗躺下。', '🐕|It feels restless and keeps getting up.|牠坐立不安，不斷爬起來。', '💤|At last it settles down and sleeps.|最後牠安定下來，睡著了。'],
    spy: ['sky', '從觀景台尋找不容易看見的東西。', '🗼|We climb the lookout tower.|我們爬上瞭望塔。', '🔭|We lift our binoculars to our eyes.|我們舉起望遠鏡。', '🦅|We spy an eagle far away.|我們看見遠處一隻老鷹。'],
    adult: ['sky', '讓角色從出生慢慢長大。', '🥚|An eagle chick hatches from its egg.|小鷹從蛋裡孵出。', '🪶|The young eagle grows larger and learns to fly.|小鷹長大並學會飛翔。', '🦅|Years later it is an adult eagle.|幾年後牠成為一隻成年的鷹。'],
    alive: ['woods', '一顆種子帶來了生命的證據。', '🫘|We plant a bean seed.|我們種下一顆豆子。', '🌱|A green shoot grows from the seed.|嫩綠的芽從種子長出。', '🌿|Its growth shows that the plant is alive.|生長說明這株植物是活的。'],
    cover: ['trail', '下雨之前，幫探險隊保護地圖。', '🌧️|Rain begins to fall on our map.|雨開始灑在地圖上。', '☂️|We cover it with an umbrella.|我們撐傘把它遮住。', '🗺️|Under the umbrella, our map stays dry.|傘下的地圖保持乾燥。'],
    fur: ['woods', '找出兔子能夠保暖的原因。', '❄️|Snow falls around the rabbit.|兔子四周開始下雪。', '🐇|Its thick fur traps warm air.|牠濃密的毛留住暖空氣。', '💚|The rabbit stays warm in the snow.|兔子在雪中仍然溫暖。'],
    giant: ['mountain', '走到樹旁，才看出它有多巨大。', '👣|We walk up to a tall tree.|我們走近一棵高樹。', '📏|We look up, but can hardly see its top.|我們抬頭，卻幾乎看不到樹梢。', '🌲|It is a giant tree!|這真是一棵巨樹！'],
    groom: ['trail', '貓咪如何清潔自己的毛？', '🐈|A cat gets dust on its fur.|貓的毛沾上了灰。', '🐾|It licks a paw to groom its face.|牠舔舔爪子，梳理臉上的毛。', '✨|Now its face is clean again.|牠的臉又乾淨了。'],
    mammal: ['shore', '觀察鯨魚，找出牠屬於哺乳類的證據。', '🐋|A baby whale is born in the ocean.|小鯨魚在海中出生。', '🥛|Its mother feeds it milk.|鯨魚媽媽用乳汁餵牠。', '📒|We record this clue: a whale is a mammal.|我們記錄這個線索：鯨魚是哺乳類。'],
    offspring: ['pond', '池塘邊出現了新一代。', '🦆|A mother duck lays eggs in her nest.|鴨媽媽在巢裡產卵。', '🐣|The eggs hatch into ducklings.|蛋裡孵出小鴨。', '🐤|The ducklings are her offspring.|這些小鴨是牠的後代。']
  };

  // Each science board has explicit places, items, and a map consequence.
  const boards = {
    habitat: ['pond','讓青蛙回到池塘','把食物、水和躲藏處送到青蛙需要的地方。',[
      ['覓食處','🦟','insects','昆蟲'],['飲水區','💧','fresh water','淡水'],['藏身處','🌿','reeds','蘆葦']], ['🧱','bricks','磚塊'],'水、食物與遮蔽都到位了。這座池塘能支持青蛙生活。'],
    'food chain': ['meadow','接通草地食物鏈','沿著箭頭，把生物放進正確位置。箭頭從食物指向吃牠的生物。',[
      ['製造養分','🌱','grass','草'],['吃草','🦗','grasshopper','蚱蜢'],['吃蚱蜢','🐸','frog','青蛙']], ['🪨','stone','石頭'],'草 → 蚱蜢 → 青蛙。能量沿著這條食物鏈傳遞。','chain'],
    'food web': ['meadow','點亮草地食物網','依照箭頭鋪設食物網。這隻田鼠同時吃草籽和蚱蜢。',[
      ['生產者','🌾','grass','草'],['吃草葉','🦗','grasshopper','蚱蜢'],['吃草籽與昆蟲','🐁','field mouse','田鼠'],['吃田鼠','🦉','owl','貓頭鷹']], ['🪵','log','木頭'],'草和蚱蜢都為田鼠提供能量。交會的食物鏈形成了食物網。','web'],
    endangered: ['shore','保護瀕危海龜','這裡是瀕危海龜的產卵海灘。把合適的保護措施放對位置。',[
      ['巢穴周圍','🚧','nest barrier','護巢圍欄'],['海邊垃圾','🗑️','trash bin','垃圾桶'],['夜間照明','🌙','lights off','關掉燈光']], ['🚗','beach traffic','沙灘車流'],'海灘更適合海龜繁殖。瀕危的物種仍然活著，保護棲地能幫助牠們。'],
    fossil: ['mountain','重建化石的形成過程','把三件事放回時間線，看古代生物如何留下線索。',[
      ['最早','🐚','a shell is left','貝殼被留下'],['接著','🟤','mud covers the shell','泥沙覆蓋貝殼'],['很久以後','🪨','a fossil in rock','岩石中留下化石']], ['🥤','a new cup','新的杯子'],'某些生物留下的硬殼、骨骼或痕跡會保存下來，成為化石。','chain'],
    extinct: ['mountain','整理渡渡鳥的時間線','調查記錄裡的渡渡鳥，把消失的經過排好。',[
      ['過去','🏝️','dodos live on an island','渡渡鳥在島上生活'],['後來','📉','fewer dodos remain','剩下的渡渡鳥變少'],['最後','📖','no dodos are left','渡渡鳥全部消失']], ['🐣','dodos hatch today','現今孵出渡渡鳥'],'最後一隻渡渡鳥死後，世上便沒有活的渡渡鳥。這個物種已經滅絕。','chain'],
    'woodland forest': ['woods','搭建林地的家','在林地不同高度放回原本的住民。',[
      ['樹冠的鳥巢','🐦','songbird','鳴禽'],['樹幹的洞','🐿️','squirrel','松鼠'],['落葉下的土','🪱','earthworm','蚯蚓']], ['🪼','jellyfish','水母'],'樹冠、樹洞和林地的土壤，提供了不同動物生活的空間。'],
    'rain forest': ['jungle','修復雨林的三層住所','把住民送回熱帶雨林不同的樓層。',[
      ['高處的樹冠','🦜','macaw','金剛鸚鵡'],['潮濕的葉片','🐸','tree frog','樹蛙'],['地面的落葉','🍄','fungus','真菌']], ['🐻‍❄️','polar bear','北極熊'],'溫暖又多雨的環境，支撐樹冠、林下和地面多樣的生物。'],
    desert: ['desert','讓沙漠住民度過旱季','查看炎熱沙漠中的線索，放回三位住民。',[
      ['莖裡存水','🌵','cactus','仙人掌'],['大耳朵散熱','🦊','fennec fox','耳廓狐'],['鱗片減少水分流失','🦎','lizard','蜥蜴']], ['🪷','water lily','睡蓮'],'雨量稀少的沙漠裡，儲水和減少水分流失都是重要的生存方式。'],
    Arctic: ['arctic','重建北極海冰食物鏈','放進三位北極住民，讓能量從魚傳到海冰上的獵食者。',[
      ['被海豹捕食','🐟','fish','魚'],['吃魚，在冰上休息','🦭','seal','海豹'],['在冰上獵海豹','🐻‍❄️','polar bear','北極熊']], ['🐧','penguin','企鵝'],'北極熊依賴海冰捕獵海豹，海豹則從海裡的魚取得能量。','chain'],
    ocean: ['ocean','佈置海洋採樣航線','把生物放進牠們在海洋中的活動區。',[
      ['浮游帶的生產者','🦠','phytoplankton','浮游植物'],['珊瑚礁中的小魚','🐠','clownfish','小丑魚'],['浮上水面換氣','🐋','whale','鯨魚']], ['🐇','rabbit','兔子'],'海洋是廣大的鹹水棲地，從水面到珊瑚礁都住著生物。'],
    pond: ['pond','修復小池塘','幫池塘的淡水生物找到合適的位置。',[
      ['水面的浮葉','🪷','water lily','睡蓮'],['水中的幼蛙','💧','tadpole','蝌蚪'],['岸邊跳躍的成蛙','🐸','frog','青蛙']], ['🪸','sea coral','海洋珊瑚'],'睡蓮和蝌蚪適合在平靜淡水中生活，成蛙也會活動在池塘邊。'],
    landform: ['mountain','把地形印回地圖','看地圖標記的外形，放回正確的地形名牌。',[
      ['高聳有山峰','🏔️','mountain','山'],['兩山間的低地','🏞️','valley','谷地'],['大片平坦土地','🌾','plain','平原']], ['🏠','house','房子'],'山、谷地和平原是地表不同的自然形態。'],
    crust: ['earth','標出地球的三層','沿探測線把地層名稱放進地球剖面圖。',[
      ['最外薄層','🏔️','crust','地殼'],['中間厚層','🟠','mantle','地函'],['地球中心','🟡','core','地核']], ['☁️','cloud','雲'],'地殼是地球最外面的一層固體岩石，我們就生活在上面。','earth'],
    mantle: ['earth','替地函探測器定位','沿探測線，把每位探測器送到它能觀察的岩層或核心。',[
      ['地殼探測器','🪨','surface rock','地表岩石'],['地函探測器','🟠','thick hot rock','厚厚的高溫岩石'],['地核探測器','🧲','metal center','金屬核心']], ['🌧️','rain cloud','雨雲'],'地殼和地核之間，是厚厚的地函。地函大多由高溫固態岩石組成。','earth'],
    core: ['earth','把深度標本送回地層','辨識標本來自地球的哪一層。每條探測線指向不同深度。',[
      ['薄的外層','🌍','crust sample','地殼標本'],['厚的岩石層','🟠','mantle sample','地函標本'],['富含鐵的中心','🧲','core model','地核模型']], ['🍃','leaf sample','葉片標本'],'地核位於地球中心，主要由鐵和鎳等金屬組成。','earth']
  };


  const storyBriefs = {
    decide: 'Pip finds two paths. Which one does he choose?',
    different: 'How are the two eggs different?',
    friendship: 'How do Rabbit and Hedgehog become friends?',
    glance: 'Show the moment the pilot takes a quick look.',
    proper: 'Help Mia find the right tool for the gate.',
    relationship: 'What clues tell us how the two bears are related?',
    stare: 'Show what happens when the campers watch the owl.',
    trade: 'Help the friends trade their snacks.',
    believe: 'The guide says a cave is near. What happens next?',
    delicious: 'How does the soup taste?',
    feast: 'How do the neighbors get ready for their feast?',
    fond: 'How does Nina feel about the turtle?',
    lesson: 'What does Fox learn from his fall?',
    remarkable: 'What special trick can the little hummingbird do?',
    snatch: 'How does the gull get the sandwich?',
    story: 'Put the beginning, middle, and end of the campfire story in order.',
    bury: 'Show how the squirrel hides its acorn.',
    escape: 'How does the frog get away from the snake?',
    habitat: 'Which clues help the explorers find the frog?',
    journey: 'Follow the hikers from the start of their trip to the village.',
    nature: 'What do the explorers see on their nature walk?',
    peek: 'How can Fox see the nest without being seen?',
    restless: 'What does the puppy do before it finally falls asleep?',
    spy: 'What can the explorers see from the tower?',
    adult: 'Follow the eagle as it grows up.',
    alive: 'How can you tell that the bean plant is alive?',
    cover: 'Help the explorers keep their map dry.',
    fur: 'What keeps the rabbit warm in the snow?',
    giant: 'How can the hikers tell the tree is a giant?',
    groom: 'How does the cat clean its face?',
    mammal: 'Find a clue that shows the whale is a mammal.',
    offspring: 'What happens when the duck eggs hatch?'
  };

  const scienceBriefs = {
    habitat: ['Welcome a frog home','Give the frog food, water, and a place to hide.',
      ['Food','Water','Shelter'],'The frog has insects to eat, fresh water, and reeds to hide in. This pond is its habitat.'],
    'food chain': ['Build a food chain','Follow each arrow from the food to the animal that eats it.',
      ['Makes food','Eats grass','Eats insects'],'The grass feeds the grasshopper. The grasshopper feeds the frog. Energy moves along this food chain.'],
    'food web': ['Connect a food web','Follow the arrows. This field mouse eats both grass seeds and grasshoppers.',
      ['Makes food','Eats grass','Eats seeds and insects','Eats mice'],'Both grass and grasshoppers give the mouse energy. The food chains meet to make a food web.'],
    endangered: ['Protect sea turtles','Sea turtles lay eggs on this beach. Put each kind of help where it belongs.',
      ['Around the nest','Beach litter','At night'],'The turtles have a safer place to lay eggs. We can help endangered animals by protecting their homes.'],
    fossil: ['Make a fossil timeline','Show how a shell can become a fossil. What happens first?',
      ['First','Next','Much later'],'A shell, a bone, or even a footprint can leave a fossil that we find long after the animal is gone.'],
    extinct: ['Tell the story of the dodo','Put the events in order to show what happened to the dodos.',
      ['Long ago','Later','At the end'],'When the last dodo died, no dodos were left alive anywhere. Dodos are extinct.'],
    'woodland forest': ['Find forest homes','Place each animal where it lives in the forest.',
      ['A nest in the branches','A hole in a tree','Soil under leaves'],'From the top of a tree to the soil below, a woodland forest has many homes for animals.'],
    'rain forest': ['Rebuild a rain forest','Put each living thing in its part of the warm, wet rain forest.',
      ['High treetops','Wet leaves','Dead leaves on the ground'],'Tall trees, wet leaves, and the forest floor give different living things a home.'],
    desert: ['Meet desert survivors','Match each desert plant or animal to the clue that fits it.',
      ['Stores water','Big ears let heat out','Scales keep water in'],'Little rain falls in a desert. Desert plants and animals have ways to save water or stay cool.'],
    Arctic: ['Build an Arctic food chain','Follow the energy from a fish to the hunter on the sea ice.',
      ['Feeds a seal','Eats fish','Hunts seals'],'Seals eat fish. Polar bears hunt seals on the sea ice.'],
    ocean: ['Explore the ocean','Match each living thing to its ocean clue.',
      ['Tiny food maker','Small reef fish','Comes up for air'],'The ocean is a large saltwater habitat. Living things find homes near the surface and on coral reefs.'],
    pond: ['Restore the pond','Place each pond plant or animal where it belongs.',
      ['Floating leaves','Young frog in water','Hops by the bank'],'Water lilies and tadpoles live in still fresh water. Adult frogs also spend time by the edge of the pond.'],
    landform: ['Map the landforms','Use the shape of the land to choose its name.',
      ['High peak','Low land between hills','Wide, flat land'],'Mountains, valleys, and plains are natural shapes on Earth’s surface.'],
    crust: ['Label Earth’s layers','Follow the lines. Put each name on the right layer of Earth.',
      ['Thin outer layer','Thick middle layer','Center of Earth'],'We live on the crust, Earth’s thin outer layer of solid rock.'],
    mantle: ['Send a probe into Earth','Follow each line. Match what a probe could find to the layer it explores.',
      ['Crust probe','Mantle probe','Core probe'],'The thick mantle lies between the crust and the core. It is mostly hot, solid rock.'],
    core: ['Explore Earth’s center','Match each sample or model to the layer it shows.',
      ['Thin outer layer','Thick rocky layer','Iron-rich center'],'The core is at the center of Earth. Most of it is made of iron and nickel.']
  };
  const tips = {
    storyHow: ['Tap the pictures in story order. Tap a frame to take its picture back. Then choose Play story.', '依照故事順序點選分鏡。點已放入的畫格可以取回，排好後按「放映故事」。'],
    scienceHow: ['Tap a spot to hear its clue. Pick an item, then tap its spot. You can also drag it there.', '輕點圖上的位置可聽線索。選一個物件，再點它的位置，也可以直接拖過去。'],
    rotate: ['Drag left or right to turn the view.', '左右拖曳可以轉動視角。'],
    ready: ['Now tap the spot where your item belongs.', '現在點一下物件應該放置的位置。'],
    cleared: ['This frame is empty. Pick a picture to fill it.', '這一格已空出，可以放入另一張分鏡。'],
    pickShot: ['Pick a picture for this frame.', '選一張分鏡放進這一格。'],
    pickItem: ['Pick an item below, then tap its spot.', '先選下方的物件，再點圖上對應的位置。'],
    wrongSpot: ['Try another item. Listen to the clue for this spot.', '再選一個物件試試。聽聽這個位置的線索。'],
    rightSpot: ['That fits! Find the next item.', '放對了！找找下一個物件。'],
    storyWin: ['Your pictures tell the story in order!', '你的分鏡把故事演出來了！'],
    first: ['Look for the beginning. Who is there? What happens first?', '先找開頭。當時有誰在場？最先發生什麼事？'],
    next: ['The beginning fits. What does the character do next?', '開頭接好了。接著角色做了什麼？'],
    last: ['What happens at the end?', '故事最後發生什麼事？'],
    noSound: ['I could not play that sound. Tap the speaker to try again.', '語音暫時無法播放，請再點一次發音鍵。']
  };

  const instructions = ['Put the story pictures in order.', 'Place the items on the habitat map.'];
  const backgrounds = new Map();
  const palettes = {
    woods:['#a7dced','#93c6a9','#549883','#4f8b59','#77ae62','#497c4f'],
    pond:['#afe3f0','#9ad8be','#62ab9d','#68a96e','#5eb7c9','#438b9e'],
    trail:['#bae9ef','#a6d2ac','#73aa8c','#6d9b68','#9ac575','#d8ba7f'],
    meadow:['#b4e5ed','#a0d1aa','#77ae85','#70a569','#91bb67','#70a355'],
    mountain:['#a9dce9','#9bbcc2','#6b969f','#658f85','#8db382','#6e9a74'],
    jungle:['#91d6d8','#78bc9d','#459b83','#31795f','#5aa064','#398154'],
    village:['#bfe6f3','#bad0b0','#93ae8e','#78a376','#aebe7c','#d8bc83'],
    shore:['#b8ebef','#8ecad4','#56a1b5','#4797ad','#ecc888','#cfaa73'],
    ocean:['#b2e5f1','#8fcbd7','#58abc3','#398caa','#62b7ca','#569fb1'],
    desert:['#f5d6aa','#e3b281','#c99369','#c58f64','#e5bb79','#cda166'],
    arctic:['#c1e8ef','#b1d5e0','#82b7cb','#80b4c4','#d6f0ef','#a8d1db'],
    sky:['#b5e4f4','#accdca','#81b0a4','#76a792','#95bd92','#82b084'],
    night:['#555783','#737799','#526c84','#485f68','#66826b','#576e62'],
    earth:['#153a58','#254f6c','#2a5c75','#2a5c75','#345c72','#20475f']
  };
  function landscape(type) {
    if (backgrounds.has(type)) return backgrounds.get(type);
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 132;
    const c = canvas.getContext('2d');
    const p = palettes[type] || palettes.meadow;
    let seed = 137 + type.charCodeAt(0);
    function random(n) { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed * n / 233280); }
    function box(x,y,w,h,col) { c.fillStyle=col; c.fillRect(x,y,w,h); }
    function disk(x,y,r,col) {
      for (let k=-r;k<=r;k++) {
        const half=Math.floor(Math.sqrt(r*r-k*k));
        box(x-half,y+k,half*2+1,1,col);
      }
    }
    function cloud(x,y,shade) {
      box(x,y,23,3,shade);box(x+4,y-3,15,5,shade);box(x+8,y-6,6,4,shade);
    }
    function pine(x,y,h,col) {
      box(x-1,y-h,3,h,col);
      for (let i=3;i<h-3;i+=3) box(x-Math.floor(i*.33),y-h+i,Math.floor(i*.66)+2,4,col);
    }
    function oak(x,y,h,col) {
      box(x-1,y-h,3,h,col);disk(x,y-h+5,7,col);disk(x-5,y-h+7,5,col);disk(x+5,y-h+7,5,col);
    }
    box(0,0,320,132,p[0]);
    if(type==='earth') {
      for(let i=0;i<52;i++) box(random(320),random(132),1,1,'#52758c');
      const cx=82,cy=67;
      disk(cx,cy,53,'#102c44');disk(cx,cy,51,'#856444');disk(cx,cy,49,'#d0a482');
      disk(cx,cy,46,'#d56a3d');disk(cx,cy,41,'#ea884f');disk(cx,cy,30,'#ed9655');disk(cx,cy,23,'#efb341');disk(cx,cy,13,'#ffdf71');
      disk(cx-12,cy-9,2,'#f9ca65');
    } else {
      if(type==='night') {
        disk(252,22,9,'#eace8f');disk(247,18,8,p[0]);
        for(let i=0;i<30;i++) box(random(320),random(48),1,1,'#efdfb0');
      } else {
        disk(264,20,9,type==='desert'?'#ffe5af':'#fff1bf');
        [[15,22],[77,14],[134,30],[205,13],[293,30]].forEach(a=>cloud(a[0],a[1],type==='desert'?'#f7e3c4':'#e6f4f2'));
      }
      for (let layer=0;layer<2;layer++) {
        for(let x=0;x<320;x+=3) {
          const y=Math.floor(51+layer*15 + 10*Math.sin(x*.039+layer*2) + 6*Math.cos(x*.092+layer*1.4));
          box(x,y,3,132-y,p[layer+1]);
        }
      }
      const water=['pond','shore','ocean','arctic'].includes(type);
      if(!water && type!=='desert') {
        for(let x=0;x<322;x+=6+random(7)) {
          const y=80+random(7);(type==='jungle'?oak:pine)(x,y,9+random(14),p[3]);
        }
      }
      box(0,82,320,50,p[4]);
      if(type==='woods' || type==='jungle' || type==='night' || type==='trail') {
        [3,22,45,282,300,317].forEach(x=> (type==='jungle'?oak:pine)(x,86+random(8),18+random(10),p[3]));
      }
      if(type==='village') {
        [6,36,249,284].forEach(x=>{
          box(x,70,16,13,'#e1c497');box(x+5,75,4,8,'#987966');box(x+10,72,3,3,'#6897a3');
          for(let i=0;i<9;i++) box(x+7-i,60+i,2*i+2,2,'#aa7562');
        });
      }
      if(type==='pond') {
        for(let x=0;x<320;x+=2) {
          const bank=86+Math.round(5*Math.cos(x*.045)); box(x,80,2,bank-80,'#78a96a');
        }
        [[15,104],[38,99],[283,112],[295,96]].forEach(([x,y])=>{box(x,y,9,2,'#498b6e');box(x+2,y-1,5,1,'#81b76f');});
      }
      if(type==='shore' || type==='ocean' || type==='arctic') {
        for (let i=0;i<37;i++) {const x=random(320), y=66+random(14);box(x,y,random(10)+2,1,'#aad8db');}
      }
      for(let i=0;i<84;i++) {
        const x=random(320),y=91+random(41);
        box(x,y,water?4+random(8):2+random(4),1,p[5]);
        if(!water && i%3===0) box(x+1,y-1,1,1,p[5]);
      }
      if(type==='desert') {
        [8,27,302].forEach(x=>{box(x,70,3,13,'#70885a');box(x-4,71,2,5,'#70885a');box(x-4,75,6,2,'#70885a');box(x+3,72,3,2,'#70885a');});
      }
    }
    const url=canvas.toDataURL('image/png');
    backgrounds.set(type,url);
    return url;
  }

  function el(tag, cls, txt) {
    const item=document.createElement(tag);
    if (cls) item.className=cls;
    if (txt!==undefined) item.textContent=txt;
    return item;
  }
  function button(cls,label) {
    const item=el('button',cls,label);
    item.type='button';
    return item;
  }
  function shuffled(values) {
    const items=[...values];
    for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}
    if(items.length>1 && items.every((n,i)=>n===i)) [items[0],items[1]]=[items[1],items[0]];
    return items;
  }
  function wireLayer(board, kind, filled) {
    if (!['earth','chain','web'].includes(kind)) return;
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 320 132');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
    svg.classList.add('ss-wires');
    const edges = kind==='earth' ? [
      [[132,57],[157,57],[170,23],[222,23]],
      [[112,75],[156,75],[166,66],[222,66]],
      [[83,66],[83,99],[155,99],[170,108],[222,108]]
    ] : kind==='chain' ? [
      [[78,69],[123,69]], [[196,69],[239,69]]
    ] : [
      [[56,66],[114,38]], [[56,69],[114,99]],
      [[158,54],[158,80]], [[190,101],[252,71]]
    ];
    const pairs=kind==='web'?[[0,1],[0,2],[1,2],[2,3]]:[[0,1],[1,2]];
    edges.forEach((points,i)=>{
      const path=document.createElementNS(svg.namespaceURI,'polyline');
      path.setAttribute('points',points.map(a=>a.join(',')).join(' '));
      const active=kind==='earth'?filled[i]!==null:pairs[i].every(k=>filled[k]!==null);
      path.setAttribute('stroke',active?'#f5ce65':kind==='earth'?'#a8cad3':'#2c655f');
      path.setAttribute('fill','none');path.setAttribute('stroke-width','2');
      svg.append(path);
      const head=document.createElementNS(svg.namespaceURI,'path');
      const [x,y]=points[points.length-1], [px,py]=points[points.length-2];
      const angle=Math.atan2(y-py,x-px)*180/Math.PI;
      if(kind==='earth'){
        const [sx,sy]=points[0];head.setAttribute('d',`M ${sx-2} ${sy-2} h4 v4 h-4 Z`);
      } else {
        head.setAttribute('d','M -5 -3 L 1 0 L -5 3 Z');head.setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
      }
      head.setAttribute('fill',active?'#f5ce65':kind==='earth'?'#d4e0dd':'#2c655f');
      svg.append(head);
    });
    board.append(svg);
  }

  function paired(node, pair, keepEnglish = false) {
    if (window.Guide && !keepEnglish) {
      window.Guide.text(node, pair[0], pair[1]);
    } else {
      const wrapper = el('span', 'guide-pair');
      const en = el('span', keepEnglish ? 'ss-en' : 'en-guide', pair[0]);
      en.lang = 'en';
      const zh = el('span', 'zh-guide', pair[1]);
      zh.lang = 'zh-Hant';
      wrapper.append(en, zh);
      node.replaceChildren(wrapper);
    }
    return node;
  }

  let releaseScene=null;
  function leave(){if(releaseScene)releaseScene();releaseScene=null;}
  function render(id,word,host,finish,missed,progress,save) {
    leave();
    const reading=id==='reading';
    const key=String(word.word).trim();
    const entry=key.toLowerCase();
    const scienceKey=Object.keys(boards).find(k=>k.toLowerCase()===entry);
    const data=reading?stories[entry]:boards[scienceKey];
    if(!data) throw new Error('Missing mission scene: '+id+' '+key);
    const science=reading?null:scienceBriefs[scienceKey];
    const title=reading?['Story studio','原創故事分鏡台']:[science[0],data[1]];
    const goal=reading?[storyBriefs[entry],data[1]]:[science[1],data[2]];
    const how=reading?tips.storyHow:tips.scienceHow;
    const outcome=reading?tips.storyWin:[science[3],data[5]];
    const spots=reading?[['First','開頭'],['Next','接著'],['Last','結尾']]:data[3].map((row,i)=>[science[2][i],row[0]]);
    const terrain=data[0], kind=reading?'story':(data[6]||'habitat');
    const items=reading ? data.slice(2).map(line=>line.split('|')) : [...data[3].map(a=>a.slice(1)), data[4]];
    const n=spots.length;
    const previous=progress?.scene===id && progress?.word===key ? progress : {};
    if(reading&&window.StoryPlay){releaseScene=StoryPlay.open({host,key,terrain,items,previous,save,finish});return;}
    const legalIndex=(i,count)=>Number.isInteger(i) && i>=0 && i<count;
    let expeditionDraft=previous.edition==='expedition'?{deck:previous.deck,found:previous.found}:previous.expeditionDraft;
    if(window.FieldStudio && previous.edition!=='classic' && (previous.edition==='expedition'||!previous.placed)){
      const remember=action=>{expeditionDraft={deck:action.deck,found:action.found};save?.({...action,classicDraft:previous.classicDraft});};
      const classic=()=>{const action={...previous.classicDraft,scene:id,word:key,edition:'classic',expeditionDraft};save?.(action);render(id,word,host,finish,missed,action,save);};
      const release=FieldStudio.open({host,reading,key,terrain,items,spots,finish,missed,save:remember,previous,classic});
      if(release){releaseScene=release;return;}
    }
    const savedOrder=previous.order;
    const order=Array.isArray(savedOrder) && savedOrder.length===items.length &&
      new Set(savedOrder).size===items.length && savedOrder.every(i=>legalIndex(i,items.length))
      ? [...savedOrder] : shuffled(items.map((_,i)=>i));
    const placed=Array(n).fill(null);
    if(Array.isArray(previous.placed)){
      previous.placed.slice(0,n).forEach((v,i)=>{
        if(legalIndex(v,n) && !placed.includes(v) && (reading || v===i)) placed[i]=v;
      });
    }
    let selected=legalIndex(previous.selected,items.length) && !placed.includes(previous.selected) ? previous.selected : null;
    let target=legalIndex(previous.target,n) && placed[previous.target]===null ? previous.target : null;
    let solved=placed.every((v,i)=>v===i) && (!reading || previous.solved===true);
    let ended=false, message=solved?outcome:null, isWarning=false, voiceTicket=0;
    const stage=el('section','ss-root');
    const view=el('div','ss-theatre');
    const intro=el('div','ss-intro'),cutBar=el('div','ss-cutbar'),controls=el('div','ss-controls');
    let filmOrder=solved?[0,1,2]:[...order];
    let game=null, movieTicket=0,playing=false,shown=legalIndex(previous.shot,3)?previous.shot:filmOrder[0];
    let filmIndex=filmOrder.indexOf(shown),shotTimer=0,wakeShot=null;
    const coords=kind==='web'?[[12,51],[49,21],[49,80],[88,51]]:
      kind==='earth'?[[77,17],[77,50],[77,82]]:kind==='chain'?[[13,52],[50,52],[87,52]]:[[16,52],[50,52],[84,52]];
    host.replaceChildren(stage);stage.append(intro,view,cutBar,controls);
    view.setAttribute('aria-hidden','true');
    function scienceState(){return {placed:[...placed],won:solved,focus:target,selected};}
    stage.classList.add('ss-live');
    game=reading?window.Story3D?.mount(view,entry,terrain,shown):window.Science3D?.mount(view,scienceKey,scienceState());
    if(!game)stage.classList.remove('ss-live');
    view.addEventListener('scout3dlost',()=>stage.classList.remove('ss-live'));
    view.querySelector('canvas')?.addEventListener('webglcontextrestored',()=>stage.classList.add('ss-live'));
    view.addEventListener('sciencepick',event=>{
      const index=event.detail?.index;
      if(!reading&&legalIndex(index,n))place(index);
    });
    view.addEventListener('storypick',()=>{
      if(reading&&!ended){cancelFilm(true);preview(shown);speak(items[shown][1]);}
    });
    releaseScene=()=>{ended=true;cancelFilm(true);game?.dispose();game=null;};

    function cancelFilm(stopVoice){
      movieTicket++;const wasPlaying=playing;playing=false;
      clearTimeout(shotTimer);if(wakeShot){wakeShot();wakeShot=null;}
      if(stopVoice&&wasPlaying)window.Radio?.stopSpeech?.();
    }
    function classicSnapshot(){return {placed:[...placed],order:[...order],selected,target,solved,shot:shown};}
    function saveScene(){save?.({edition:'classic',scene:id,word:key,expeditionDraft,...classicSnapshot()});}
    function preview(index,manual=false){
      if(!reading||!legalIndex(index,3)||ended)return;
      if(manual){cancelFilm(true);filmOrder=solved?[0,1,2]:[...order];}
      shown=index;filmIndex=filmOrder.indexOf(index);
      game?.setShot(index);saveScene();paintFilmBar();
    }
    async function playFilm(sequence){
      cancelFilm(true);filmOrder=[...sequence];playing=true;
      const ticket=movieTicket;
      const screen=game?view:cutBar,box=screen.getBoundingClientRect();
      if(box.top<0||box.bottom>window.innerHeight)screen.scrollIntoView({block:'center',behavior:'instant'});
      for(const shot of filmOrder){
        if(ticket!==movieTicket||ended||!stage.isConnected)break;
        preview(shot);
        const sound=window.Radio?.speakToEnd;
        if(!sound){await speak(items[shot][1]);break;}
        const minimum=new Promise(resolve=>{wakeShot=resolve;shotTimer=setTimeout(()=>{wakeShot=null;resolve();},window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:1950);});
        let ok=false;try{[ok]=await Promise.all([sound(items[shot][1]),minimum]);}catch{}
        if(!ok)break;
      }
      if(ticket===movieTicket){playing=false;paintFilmBar();}
    }
    function paintFilmBar(){
      cutBar.replaceChildren();
      if(!reading){
        if(!game?.orbit)return;
        const orbit=el('div','ss-orbit');
        orbit.append(paired(el('span','ss-view-hint'),tips.rotate),audioKey(tips.rotate[0]));
        for(const [step,en,zh,mark] of [[-15,'Turn left','向左轉','‹'],[15,'Turn right','向右轉','›']]){
          const turn=button('ss-step',mark);turn.append(paired(el('span','ss-a11y'),[en,zh]));
          turn.addEventListener('click',()=>game?.orbit(step));orbit.append(turn);
        }
        cutBar.append(orbit);return;
      }
      const caption=el('div','ss-caption');
      const marker=playing||solved?['Frame '+(filmIndex+1)+' / 3','第 '+(filmIndex+1)+' / 3 格']:['Preview','分鏡預覽'];
      caption.append(paired(el('b','ss-frame-count'),marker),paired(el('span','ss-film-line'),items[shown].slice(1),true));
      const actions=el('div','ss-film-buttons');
      const back=button('ss-step','‹'),next=button('ss-step','›');
      back.append(paired(el('span','ss-a11y'),['Previous frame','上一格']));next.append(paired(el('span','ss-a11y'),['Next frame','下一格']));
      function step(direction){
        const nextPos=(filmIndex+direction+3)%3;cancelFilm(true);preview(filmOrder[nextPos]);speak(items[shown][1]);
        cutBar.querySelectorAll('.ss-step')[direction<0?0:1]?.focus({preventScroll:true});
      }
      back.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
      const listen=audioKey(items[shown][1],'ss-cue',()=>{cancelFilm(true);preview(shown);});
      actions.append(back,listen,next);
      if(solved||playing){
        const toggle=paired(button('ss-reel'),playing?['Pause','暫停']:['Replay film','重播故事']);
        toggle.addEventListener('click',()=>{if(playing){cancelFilm(true);paintFilmBar();}else playFilm([0,1,2]);cutBar.querySelector('.ss-reel')?.focus({preventScroll:true});});
        actions.append(toggle);
      }
      cutBar.append(caption,actions);
    }

    function focus(cls) {const node=stage.querySelector(cls);if(node)node.focus({preventScroll:true});}
    function effect(sound) {window.Radio?.effect?.(sound);}
    async function speak(line) {
      const ticket=++voiceTicket;
      let ok=false;
      try {ok=await window.Radio?.speak?.(line);} catch {}
      if(!ok && ticket===voiceTicket && stage.isConnected) {
        const status=stage.querySelector('.ss-message');
        paired(status,tips.noSound);
        status.classList.add('ss-warning');
      }
    }
    function audioKey(text,cls='ss-cue',beforePlay){
      const play=button(cls);
      const symbol=el('span','','🔊');
      symbol.setAttribute('aria-hidden','true');
      play.append(symbol,paired(el('span','ss-a11y'),['Listen in English: '+text,'聽英文：'+text]));
      play.title='Listen in English';
      play.addEventListener('click',()=>{if(playing){cancelFilm(true);paintFilmBar();}if(beforePlay)beforePlay();speak(text);});
      return play;
    }
    function cueLine(tag, cls, pair){
      const line=el(tag,cls+' ss-guided');
      line.append(paired(el('span','ss-cue-text'),pair),audioKey(pair[0]));
      return line;
    }
    function listenButton(i) {
      return audioKey(items[i][1],'ss-listen',()=>{
        if(reading)preview(i,true);
        stage.querySelectorAll('.ss-playing').forEach(node=>node.classList.remove('ss-playing'));
        const shot=placed.indexOf(i);
        const visual=shot>=0?stage.querySelector('.ss-slot[data-index="'+shot+'"]'):stage.querySelector('.ss-token[data-index="'+i+'"]');
        visual?.classList.add('ss-playing');
      });
    }
    function warn(pair) {message=pair;isWarning=true;if(missed)missed();effect('wrong');}
    function pickup(i) {
      if(solved||placed.includes(i))return;
      isWarning=false;
      if(reading){
        const index=target!==null&&placed[target]===null?target:placed.indexOf(null);
        if(index<0)return;
        placed[index]=i;target=null;message=null;preview(i,true);
        draw();focus(placed.every(v=>v!==null)?'.ss-check':'.ss-token:not(:disabled)');
      } else {
        if(target!==null&&placed[target]===null){place(target,i);return;}
        selected=i;message=tips.ready;draw();focus('.ss-slot:not(:disabled)');
      }
    }
    function place(pos,i=selected) {
      if(solved||pos<0||pos>=n)return;
      if(reading){
        if(i!==null && i!==undefined && !placed.includes(i) && placed[pos]===null){
          target=pos;pickup(i);return;
        }
        if(placed[pos]!==null){preview(placed[pos],true);placed[pos]=null;message=tips.cleared;}
        else message=tips.pickShot;
        target=pos;isWarning=false;draw();focus('.ss-token:not(:disabled)');return;
      }
      if(placed[pos]!==null)return;
      target=pos;
      if(i===null||i===undefined){
        message=tips.pickItem;isWarning=false;draw();focus('.ss-token:not(:disabled)');speak(spots[pos][0]);return;
      }
      if(i!==pos){
        warn(tips.wrongSpot);selected=null;draw();focus('.ss-token:not(:disabled)');speak(spots[pos][0]);return;
      }
      placed[pos]=i;selected=null;target=null;isWarning=false;message=tips.rightSpot;effect('correct');
      if(placed.every(v=>v!==null)){solved=true;message=outcome;}
      draw();focus(solved?'.ss-done':'.ss-token:not(:disabled)');
    }
    function verify() {
      if(solved||placed.some(v=>v===null))return;
      const first=placed.findIndex((v,i)=>v!==i);
      const sequence=[...placed];
      if(first>=0){
        for(let i=first;i<placed.length;i++)placed[i]=null;
        warn([tips.first,tips.next,tips.last][first]);
      } else {solved=true;isWarning=false;message=outcome;effect('correct');}
      draw();focus(solved?'.ss-done':'.ss-token:not(:disabled)');playFilm(sequence);
    }
    function draw() {
      saveScene();controls.replaceChildren();intro.replaceChildren();paintFilmBar();
      if(!reading)game?.update(scienceState());
      const head=el('div','ss-head');
      head.append(paired(el('h3','ss-name'),title));
      intro.append(head,cueLine('p','ss-goal',goal));
      if(window.FieldStudio&&game){const swap=paired(button('mini'),reading?['Director challenge','導演挑戰']:['Field survey','自然調查']);swap.onclick=()=>render(id,word,host,finish,missed,{scene:id,word:key,edition:'expedition',...expeditionDraft,classicDraft:classicSnapshot()},save);head.append(swap);}
      const board=el('div','ss-board ss-'+kind);
      board.style.backgroundImage='url('+landscape(terrain)+')';
      board.setAttribute('role','group');
      const boardName=paired(el('span','ss-a11y'),reading?['Three story frames','三格故事分鏡']:['Places for your items','可放置物件的地圖']);
      boardName.id='sky-scene-board-name';board.setAttribute('aria-labelledby',boardName.id);board.append(boardName);
      wireLayer(board,kind,placed);
      placed.forEach((itemIndex,i)=>{
        const loaded=itemIndex!==null;
        const slot=button('ss-slot'+(loaded?' ss-filled':'')+(target===i?' ss-current':''));
        slot.dataset.index=i;slot.style.left=coords[i][0]+'%';slot.style.top=coords[i][1]+'%';
        slot.disabled=solved||(!reading&&loaded);
        const face=el('span','ss-cell-icon',loaded?items[itemIndex][0]:reading?['Ⅰ','Ⅱ','Ⅲ'][i]:'＋');
        face.setAttribute('aria-hidden','true');slot.append(face,paired(el('span','ss-cell-label'),spots[i]));
        if(!reading){const station=el('span','ss-station-number',String(i+1));station.setAttribute('aria-hidden','true');slot.prepend(station);}
        if(loaded){
          const en=items[itemIndex][1]+(reading&&!solved?' Tap to take it back.':'');
          const zh=items[itemIndex][2]+(reading&&!solved?'，點一下取回。':'');
          slot.append(paired(el('span','ss-a11y'),[en,zh]));
        }
        slot.addEventListener('click',()=>place(i));
        slot.addEventListener('dragover',e=>{if(!solved&&!loaded)e.preventDefault();});
        slot.addEventListener('drop',e=>{
          e.preventDefault();const value=e.dataTransfer?.getData('application/x-sky-scene');
          if(value&&value.startsWith(id+'|'+key+'|')){
            const v=Number(value.split('|').pop());if(legalIndex(v,items.length))place(i,v);
          }
        });
        board.append(slot);
      });
      controls.append(board);
      if(!solved){
        const tray=el('div','ss-tray'+(reading?' ss-story-tray':''));
        controls.append(cueLine('p','ss-how',how));
        for(const i of order){
          const used=placed.includes(i),chip=button('ss-token'+(selected===i?' ss-selected':'')+(used?' ss-used':''));
          chip.dataset.index=i;chip.draggable=!used;chip.disabled=used;
          const drawing=el('span','ss-prop',items[i][0]);drawing.setAttribute('aria-hidden','true');
          chip.append(drawing,paired(el('span','ss-token-text'),items[i].slice(1),true));
          if(used){
            const index=placed.indexOf(i)+1;
            chip.append(paired(el('span',reading?'ss-shot-index':'ss-a11y'),reading?['Frame '+index,'第 '+index+' 格']:['Placed','已放入']));
          } else if(!reading)chip.setAttribute('aria-pressed',String(selected===i));
          chip.addEventListener('click',()=>pickup(i));
          chip.addEventListener('dragstart',e=>e.dataTransfer?.setData('application/x-sky-scene',id+'|'+key+'|'+i));
          const shot=el('div','ss-shot-row');
          shot.append(chip,listenButton(i));tray.append(shot);
        }
        controls.append(tray);
      }
      if(solved&&reading){
        const recap=el('ol','ss-strip');
        items.forEach((item,i)=>{
          const li=el('li');li.append(paired(el('span'),item.slice(1),true),listenButton(i));recap.append(li);
        });controls.append(recap);
      }
      const foot=el('div','ss-foot');
      const feedback=el('div','ss-feedback');
      const status=el('p','ss-message'+(isWarning?' ss-warning':solved?' ss-success':''));
      status.setAttribute('role','status');status.setAttribute('aria-live','polite');feedback.append(status);
      if(message){paired(status,message);feedback.append(audioKey(message[0]));}
      foot.append(feedback);
      if(solved) {
        const done=paired(button('ss-done'),['Continue →','繼續任務 →']);
        done.addEventListener('click',()=>{if(!ended&&stage.isConnected){ended=true;finish();}});foot.append(done);
      } else if(reading){
        const check=paired(button('ss-check'),['Play story','放映故事']);check.disabled=placed.some(v=>v===null);
        check.addEventListener('click',verify);foot.append(check);
      }
      controls.append(foot);
    }
    draw();
  }
  const storyLines=Object.values(stories).flatMap(row=>row.slice(2).map(line=>line.split('|')[1]));
  const guideLines=[...new Set([
    ...instructions, ...Object.values(storyBriefs), ...Object.values(tips).map(pair=>pair[0]),
    ...Object.values(scienceBriefs).flatMap(([title,goal,spots,outcome])=>[title,goal,...spots,outcome]),
    ...Object.values(boards).flatMap(row=>[...row[3].map(slot=>slot[2]),row[4][1]])
  ])];
  window.SkyScenes={render,leave,instructions,storyLines,guideLines};
})();
