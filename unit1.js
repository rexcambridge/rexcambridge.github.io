/* KET Unit 1: the case, its words and its Chinese. See README.md for how a case is built. */
const KET1 = [
{
"w": "aged",
"ipa": "edʒd",
"zh": "……歲的",
"ex": "This swimming class is for children aged six to ten who want to learn to swim.",
"def": "having this number of years"
},
{
"w": "alone",
"ipa": "əˈlon",
"zh": "獨自的；獨自地",
"ex": "My sister stayed at home alone last night because my parents went out for dinner.",
"def": "with no other people"
},
{
"w": "belong",
"ipa": "bəˈlɔŋ",
"zh": "屬於",
"ex": "These English books on the desk belong to my brother, who loves reading before bed.",
"def": "to be somebody’s thing"
},
{
"w": "birth",
"ipa": "bɝθ",
"zh": "出生",
"ex": "Please write your full name and date of birth on this form before joining the club.",
"def": "the time when a baby is born"
},
{
"w": "brave",
"ipa": "brev",
"zh": "勇敢的",
"ex": "The brave boy helped a little girl cross the busy street on her way to school.",
"def": "not afraid of danger"
},
{
"w": "careful",
"ipa": "ˈkɛrfəl",
"zh": "小心的",
"ex": "You must be careful when you ride your bike on busy streets during rush hour.",
"def": "thinking about what you do, so nothing bad happens"
},
{
"w": "celebrate",
"ipa": "ˈsɛləˌbret",
"zh": "慶祝",
"ex": "My family usually goes to a nice restaurant to celebrate my birthday together every year.",
"def": "to do something fun on a special day"
},
{
"w": "congratulations",
"ipa": "kənˌɡrætʃəˈleʃənz",
"zh": "恭喜；祝賀",
"ex": "Congratulations on winning first prize in the English singing competition at your school last Friday!",
"def": "what you say when somebody does something great"
},
{
"w": "crowd",
"ipa": "kraʊd",
"zh": "人群",
"ex": "A large crowd waited outside the shop because everything was half price that morning.",
"def": "a lot of people in one place"
},
{
"w": "experience",
"ipa": "ɪkˈspɪrɪəns",
"zh": "經驗；經歷",
"ex": "My first camping trip with my classmates was a wonderful experience that I will never forget.",
"def": "something that you do or that happens to you"
},
{
"w": "fair",
"ipa": "fɛr",
"zh": "公平的",
"ex": "Our English teacher is always fair to everyone and gives each student a chance to speak.",
"def": "treating everybody in the same way"
},
{
"w": "guest",
"ipa": "ɡɛst",
"zh": "客人；賓客",
"ex": "We have a special guest coming for dinner tonight, so Mum is preparing some delicious food.",
"def": "a person who comes to your home or party"
},
{
"w": "invite",
"ipa": "ɪnˈvaɪt",
"zh": "邀請",
"ex": "I would like to invite some of my classmates to my birthday party next Saturday afternoon.",
"def": "to ask somebody to come"
},
{
"w": "kind",
"ipa": "kaɪnd",
"zh": "親切的；善良的",
"ex": "Our new neighbour is very kind and often helps my grandmother carry her heavy shopping bags.",
"def": "nice, and happy to help other people"
},
{
"w": "lazy",
"ipa": "ˈlezɪ",
"zh": "懶惰的",
"ex": "My brother is too lazy to clean his bedroom, so Mum often gets angry with him.",
"def": "not wanting to work"
},
{
"w": "married",
"ipa": "ˈmærɪd",
"zh": "已婚的",
"ex": "My aunt got married in June last year and moved to a beautiful town near the sea.",
"def": "having a husband or a wife"
},
{
"w": "member",
"ipa": "ˈmɛmbɚ",
"zh": "成員；會員",
"ex": "Tom became a member of our school basketball team after practising every day for three months.",
"def": "a person in a team, group or club"
},
{
"w": "partner",
"ipa": "ˈpɑrtnɚ",
"zh": "夥伴；搭檔",
"ex": "Please practise this English conversation with your partner before you speak in front of the class.",
"def": "a person you do something with"
},
{
"w": "penfriend",
"ipa": "ˈpɛnˌfrɛnd",
"zh": "筆友",
"ex": "My penfriend in Japan sends me a letter every month and tells me about her school life.",
"def": "a friend you write to, often in another country"
},
{
"w": "polite",
"ipa": "pəˈlaɪt",
"zh": "有禮貌的",
"ex": "It is polite to say thank you when someone gives you a present or helps you.",
"def": "speaking and acting in a nice way, with “please” and “thank you”"
},
{
"w": "shy",
"ipa": "ʃaɪ",
"zh": "害羞的",
"ex": "The little girl is too shy to sing in front of so many people at school.",
"def": "not comfortable when you talk to new people"
},
{
"w": "single",
"ipa": "ˈsɪŋɡəl",
"zh": "單身的；單一的",
"ex": "My uncle is still single and lives with his two lovely cats in a small flat.",
"def": "not having a husband or a wife"
},
{
"w": "teenager",
"ipa": "ˈtinˌedʒɚ",
"zh": "青少年",
"ex": "When my father was a teenager, he often played basketball with his friends after school.",
"def": "a person from 13 to 19 years old"
}
];
const CASE = { id:'ket-u1', level:'KET', exam:'A2 Key', unit:'Unit 1: People and Relationships', title:'The Birthday Present',
  intro:'It’s Grace’s birthday party today. At half past two there was a small blue box on the living-room table. At three o’clock it was gone! You go into the living room to look for it. Click! Somebody locks the door behind you, and the lights go out. Get out of the room, then find the person who is not telling the truth.',
  door:{q:['The kitchen opens again at ___ o’clock.','The blue box was gone at ___ o’clock.','How many letters are there in the word for a friend you write to?'],code:'439',hint:'Read the evidence board again. You wrote the last word when you opened the blue box.'},
  suspects:[
    {n:'Mia'},
    {n:'Leo'},
    {n:'Sam'}],
  list:KET1,
  steps:[
    {type:'choose', at:'sign', head:'The kitchen door', task:'Read the sign. What does it say?',
      docs:[{sign:1,t:'<b>WELCOME TO MY PARTY!</b><br>Music and games are in the garden.<br>Please don’t go into the kitchen before four o’clock.<br>The door is locked because the floor is wet.<br><b>Grace</b>'}],
      opts:['You can’t go into the kitchen at half past two.','The games are in the kitchen.','The party finishes at four o’clock.'], a:0,
      hint:'Look at the word “before” and the time.', clue:'The kitchen door was locked until four o’clock.'},
    {type:'trail', at:'steps', gives:'small key', head:'Footprints on the rug', task:'The rug has writing on it! Choose the missing word to follow the footprints.',
      items:[['aged','alone','fair','married'],['birth','crowd','member','guest'],['brave','married','aged','birth'],['congratulations','experience','birth','crowd'],['experience','partner','member','crowd'],['fair','lazy','single','aged']],
      clue:'Grace’s mum saw the box at half past two. It was gone at three. The footprints go to the coats.'},
    {type:'fill', at:'tablet', head:'What the three friends say', task:'Read the notes behind the photos. Choose the right word for each space.',
      docs:[
        {who:0,t:'“There was a big {0} in the garden, and I’m very {1} with people I don’t know. So I stood next to Mrs Bell and talked to her. I didn’t touch the box. I’m always {2} with other people’s things.”'},
        {who:1,t:'“I play basketball with Grace. I’m the newest {3} of her team. I was {4} in the kitchen from half past two to three. Nobody was with me. I only wanted a glass of water.”'},
        {who:2,t:'“I was Ben’s {5} in the dancing game. We danced together for thirty minutes!”'}],
      gaps:[{opts:['crowd','member','birth'],a:0,hint:'Which word means a lot of people?'},{opts:['fair','shy','brave'],a:1,hint:'Mia doesn’t like talking to new people.'},{opts:['aged','lazy','careful'],a:2,hint:'Mia doesn’t want to break anything.'},{opts:['member','guest','penfriend'],a:0,hint:'Which word is for a person in a team?'},{opts:['fair','aged','alone'],a:2,hint:'“Nobody was with me.”'},{opts:['teenager','partner','crowd'],a:1,hint:'Sam and Ben danced together.'}],
      clue:'Mia says she was with Mrs Bell. Leo says he was in the kitchen. Sam says he was dancing with Ben.'},
    {type:'trail', at:'cupboard', needs:1, gives:'gold key', locked:'The cupboard is locked. You need a small key.', head:'Inside the cupboard', task:'You find a book of messages. Choose the missing word in each message.',
      items:[['kind','lazy','married','aged'],['lazy','brave','kind','fair'],['married','single','shy','polite'],['polite','lazy','single','alone'],['single','aged','member','guest'],['teenager','penfriend','crowd','birth']],
      clue:'Mrs Bell talked to Mia from half past two to three. Ben danced with Sam all that time.'},
    {type:'fill', at:'box', needs:3, locked:'It’s the blue box! But it’s locked. You need a gold key.', head:'The blue box', task:'Write the whole word in each space. You can see its first letter.',
      docs:[{t:'Dear Grace,<br>Happy birthday! I’m sorry I can’t come to Taiwan and {0} with you. This ring used to {1} to my grandmother. Now it’s yours! Did you {2} all your classmates? Show the ring to every {3} at the party!<br>From Yuki, your {4} in Japan'}],
      gaps:[{ans:['celebrate','elebrate'],root:'c',hint:'To do something fun on a special day. Nine letters.'},{ans:['belong','elong'],root:'b',hint:'It was her grandmother’s ring. Six letters.'},{ans:['invite','nvite'],root:'i',hint:'To ask somebody to come. Six letters.'},{ans:['guest','uest'],root:'g',hint:'A person who comes to your party. Five letters.'},{ans:['penfriend','pen friend','pen-friend','enfriend'],root:'p',hint:'A friend you write to. Nine letters.'}],
      clue:'There was a ring in the blue box. Now there is only a card in it.'}],
  guilty:1, alibi:{0:'Mia was in the garden with Mrs Bell. Mrs Bell talked to her all that time.',2:'Sam danced with Ben from half past two to three. Ben told us.'},
  proof:{opts:['The kitchen door was locked until four o’clock.','There was a ring in the box.','Leo plays basketball with Grace.','There was a big crowd in the garden.'],a:0,hint:'Leo said he was in a room. Could he be there at that time?'},
  end:'“I’m sorry! I wanted to see the ring, but I dropped it out of the window. I was afraid, so I hid the box and locked the door. The ring is in the grass. Please help me find it!”',
  words:['penfriend','celebrate','belong','member','crowd'].map(w=>[w,KET1.find(x=>x.w===w).def])};
/* Chinese for the KET Unit 1 case. The example sentences are the teacher's translations; aged and brave were reworded. */
const ZHC = {
 "intro": "今天是 Grace 的生日派對。下午兩點半，客廳桌上還放著一個藍色小盒子，到了三點卻不見了！你走進客廳找盒子，突然「喀嚓」一聲，有人把門鎖上，燈也熄了。快找線索逃出去，再揪出說謊的人！",
 "head": [
  "廚房的門",
  "地毯上的腳印",
  "三個朋友的說法",
  "櫃子裡",
  "藍色盒子"
 ],
 "docs": [
  [
   "歡迎來參加我的派對！音樂和遊戲都在花園裡。四點以前請不要進廚房。地板還是濕的，所以門鎖起來了。Grace"
  ],
  [],
  [
   "「花園裡人好多，我在不認識的人面前很害羞，所以就站在 Bell 太太旁邊跟她聊天。我沒有碰那個盒子，別人的東西我一向很小心。」",
   "「我和 Grace 一起打籃球，我是隊上最新加入的隊員。兩點半到三點，我自己一個人在廚房，旁邊沒有別人。我只是想喝杯水。」",
   "「玩跳舞遊戲時，我和 Ben 一組。我們一起跳了三十分鐘！」"
  ],
  [],
  [
   "親愛的 Grace：生日快樂！對不起，我不能去台灣跟你一起慶祝。這枚戒指本來是我奶奶的，現在送給你！你邀請全班同學了嗎？記得把戒指拿給派對上的每位客人看喔！你在日本的筆友 Yuki"
  ]
 ],
 "opts": [
  "兩點半不能進廚房。",
  "遊戲在廚房裡玩。",
  "派對四點結束。"
 ],
 "hint": [
  "注意 before（在……之前）這個字，再看看時間。",
  null,
  [
   "哪個字是「很多人」的意思？",
   "Mia 不喜歡跟不認識的人說話。",
   "Mia 不想弄壞別人的東西。",
   "哪個字是指球隊裡的一個人？",
   "Leo 說旁邊沒有別人。",
   "Sam 和 Ben 一起跳舞。"
  ],
  null,
  [
   "在特別的日子做開心的事，共 9 個字母。",
   "這枚戒指本來是奶奶的，共 6 個字母。",
   "請別人來參加，共 6 個字母。",
   "來參加派對的人，共 5 個字母。",
   "會互相寫信的朋友，共 9 個字母。"
  ]
 ],
 "clue": [
  "四點以前，廚房的門都是鎖著的。",
  "兩點半時，Grace 的媽媽還看到盒子，三點就不見了。腳印一路走到外套那邊。",
  "Mia 說自己跟 Bell 太太在一起，Leo 說自己在廚房，Sam 說自己在跟 Ben 跳舞。",
  "兩點半到三點，Bell 太太一直在跟 Mia 聊天，Ben 也一直在跟 Sam 跳舞。",
  "藍色盒子裡本來有一枚戒指，現在只剩一張卡片。"
 ],
 "door": [
  "廚房幾點以後才能進去？",
  "藍色盒子幾點的時候不見了？",
  "「會互相寫信的朋友」英文怎麼說？這個單字有幾個字母？"
 ],
 "doorHint": "再看一次 Evidence（線索）。最後一題的單字，你在藍色盒子那一關寫過。",
 "alibi": {
  "0": "Mia 在花園裡，Bell 太太那時候一直在跟 Mia 聊天。",
  "2": "兩點半到三點，Sam 都在跟 Ben 跳舞，Ben 可以作證。"
 },
 "proof": [
  "四點以前，廚房的門都是鎖著的。",
  "盒子裡本來有一枚戒指。",
  "Leo 和 Grace 一起打籃球。",
  "花園裡有很多人。"
 ],
 "proofHint": "Leo 說自己那時候在哪裡？那個時間進得去嗎？",
 "end": "「對不起！我只是想看看那枚戒指，結果不小心掉到窗外去了。我很害怕，就把盒子藏起來，還把門鎖上。戒指掉在草地上，拜託幫我一起找！」",
 "ex": {
  "aged": "這堂游泳課是開給六到十歲、想學游泳的小朋友的。",
  "alone": "我妹妹昨晚獨自待在家裡，因為我父母外出吃晚餐。",
  "belong": "桌上的這些英文書是我哥哥的，他喜歡在睡前閱讀。",
  "birth": "加入社團之前，請在這張表格上填寫你的全名及出生日期。",
  "brave": "這個勇敢的男孩幫一個小女孩在上學途中過馬路，那條街車子很多。",
  "careful": "在交通尖峰時段騎自行車行經繁忙的街道時，你必須小心。",
  "celebrate": "每年我們一家人通常會去一家不錯的餐廳，一起慶祝我的生日。",
  "congratulations": "恭喜你在上星期五學校舉辦的英語歌唱比賽中贏得第一名！",
  "crowd": "一大群人在商店外等候，因為那天早上所有商品都是半價。",
  "experience": "我第一次和同學一起露營是一次永遠難忘的美好經歷。",
  "fair": "我們的英文老師總是公平地對待每個人，並給每位學生發言的機會。",
  "guest": "今晚有一位特別的客人要來吃晚餐，所以媽媽正在準備一些美味的食物。",
  "invite": "我想邀請幾位同學來參加下星期六下午的生日派對。",
  "kind": "我們的新鄰居非常善良，經常幫我奶奶提沉重的購物袋。",
  "lazy": "我弟弟懶得打掃自己的房間，所以媽媽經常生他的氣。",
  "married": "我阿姨去年六月結婚，並搬到一個美麗的海邊小鎮。",
  "member": "Tom 每天練習籃球三個月後，成為我們學校籃球隊的一員。",
  "partner": "在全班面前發表之前，請先和你的搭檔練習這段英文對話。",
  "penfriend": "我在日本的筆友每個月都會寄信給我，告訴我她的學校生活。",
  "polite": "當別人送你禮物或幫助你時，說聲謝謝是有禮貌的表現。",
  "shy": "這個小女孩太害羞了，不敢在學校這麼多人面前唱歌。",
  "single": "我叔叔仍然單身，和兩隻可愛的貓住在一間小公寓裡。",
  "teenager": "我爸爸還是青少年時，經常在放學後和朋友一起打籃球。"
 },
 "def": {
  "aged": "有幾歲的",
  "alone": "身邊沒有別人",
  "belong": "是某個人的",
  "birth": "寶寶出生的時候",
  "brave": "不怕危險",
  "careful": "做事很注意，不讓壞事發生",
  "celebrate": "在特別的日子做開心的事",
  "congratulations": "別人表現很棒時，你會對他說的話",
  "crowd": "很多人聚在一起",
  "experience": "你做過或遇過的事",
  "fair": "對每個人都一樣",
  "guest": "來你家作客或參加派對的人",
  "invite": "請別人來參加",
  "kind": "人很好，喜歡幫助別人",
  "lazy": "不想做事",
  "married": "有先生或太太",
  "member": "隊伍或社團裡的一個人",
  "partner": "跟你一起做事的人",
  "penfriend": "會互相寫信的朋友，常常住在別的國家",
  "polite": "說話和行為都很客氣，會說「請」和「謝謝」",
  "shy": "跟不認識的人說話會緊張",
  "single": "沒有先生或太太",
  "teenager": "十三到十九歲的人"
 }
};

/* Everything the panel says about the things in this room: [English, Chinese] */
CASE.ui = {
  todo: {
    sign: ['Walk to the orange door and read the sign.','走到橘色的門前面，看看門上的告示。'],
    rug: ['Walk to the rug and look at the footprints.','走到地毯那邊，看看上面的腳印。'],
    small: ['Walk to the coats and look for the small key.','走到外套那邊，找找看小鑰匙。'],
    photos: ['Walk to the photos of the three friends.','走到三個朋友的照片前面看一看。'],
    cupboard: ['Open the cupboard with the small key.','走到櫃子前面，用小鑰匙打開它。'],
    gold: ['Take the gold key from the cupboard.','把櫃子裡的金鑰匙拿走。'],
    gift: ['Open the blue box with the gold key.','走到藍色盒子前面，用金鑰匙打開它。'],
    exit: ['You have all the clues! Go to the green door and use the code.','線索都找齊了！走到綠色的門前面輸入密碼。']},
  task: ['讀一讀門上的告示，哪一句是對的？','句子裡少了哪個單字？選對了，腳印就會往前走一步。','先點空格，再點下面的單字。全部填好後按 Check。','句子裡少了哪個單字？','紅色字母是單字的第一個字母。把整個單字打出來，再按 Check。'],
  smallLook: ['Let’s look in the coats …','找找看外套裡有什麼……'],
  smallGone: ['There are only coats here now.','這裡只剩外套了。'],
  extra: ['A birthday cake with five candles. Please don’t eat the evidence!','插著五根蠟燭的生日蛋糕。這是證物，不可以偷吃喔！'],
  cupLocked: ['The cupboard is locked. You need a small key.','櫃子鎖住了，要先找到小鑰匙。'],
  cupShine: ['And something in the cupboard is shining!','櫃子裡還有東西在發亮！'],
  giftLocked: ['It’s the blue box! But it’s locked. You need a gold key.','是藍色盒子！可是鎖住了，要先找到金鑰匙。'],
  // words whose meanings are too close to stand side by side; the kind of word (a: adjective, v: verb, the others are nouns)
  close: [['kind','polite','fair'],['alone','single'],['partner','member','penfriend']],
  a: 'aged alone brave careful fair kind lazy married polite shy single', v: 'belong celebrate invite congratulations'};
