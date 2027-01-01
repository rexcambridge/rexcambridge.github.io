/* KET Unit 1: People and Relationships. w: word, zh: the teacher's Chinese, ex: the teacher's sentence and its Chinese, def: the question and its Chinese */
const CASE = {
  id: "ket-u1", title: "The Birthday Present",
  intro: ["It’s Grace’s birthday! Help the little knight take her present to the party.","Grace 今天生日！幫小勇者把禮物送到派對上吧！"],
  end: ["You made it to the party!","趕上派對了！"],
  // words whose meanings are too close to stand side by side in one question
  close: [["kind","polite","fair"],["alone","single"],["partner","member","penfriend"]],
  // the kind of word (a: adjective, v: verb, the others are nouns), so that the four words in a question are alike
  a: "aged alone brave careful fair kind lazy married polite shy single", v: "belong celebrate invite congratulations",
  list: [
    {"w":"aged","ipa":"edʒd","zh":"……歲的","def":"having this number of years","defZh":"有幾歲的","ex":"This swimming class is for children aged six to ten who want to learn to swim.","exZh":"這堂游泳課是開給六到十歲、想學游泳的小朋友的。"},
    {"w":"alone","ipa":"əˈlon","zh":"獨自的；獨自地","def":"with no other people","defZh":"身邊沒有別人","ex":"My sister stayed at home alone last night because my parents went out for dinner.","exZh":"我妹妹昨晚獨自待在家裡，因為我父母外出吃晚餐。"},
    {"w":"belong","ipa":"bəˈlɔŋ","zh":"屬於","def":"to be somebody’s thing","defZh":"是某個人的","ex":"These English books on the desk belong to my brother, who loves reading before bed.","exZh":"桌上的這些英文書是我哥哥的，他喜歡在睡前閱讀。"},
    {"w":"birth","ipa":"bɝθ","zh":"出生","def":"the time when a baby is born","defZh":"寶寶出生的時候","ex":"Please write your full name and date of birth on this form before joining the club.","exZh":"加入社團之前，請在這張表格上填寫你的全名及出生日期。"},
    {"w":"brave","ipa":"brev","zh":"勇敢的","def":"not afraid of danger","defZh":"不怕危險","ex":"The brave boy helped a little girl cross the busy street on her way to school.","exZh":"這個勇敢的男孩幫一個小女孩在上學途中過馬路，那條街車子很多。"},
    {"w":"careful","ipa":"ˈkɛrfəl","zh":"小心的","def":"thinking about what you do, so nothing bad happens","defZh":"做事很注意，不讓壞事發生","ex":"You must be careful when you ride your bike on busy streets during rush hour.","exZh":"在交通尖峰時段騎自行車行經繁忙的街道時，你必須小心。"},
    {"w":"celebrate","ipa":"ˈsɛləˌbret","zh":"慶祝","def":"to do something fun on a special day","defZh":"在特別的日子做開心的事","ex":"My family usually goes to a nice restaurant to celebrate my birthday together every year.","exZh":"每年我們一家人通常會去一家不錯的餐廳，一起慶祝我的生日。"},
    {"w":"congratulations","ipa":"kənˌɡrætʃəˈleʃənz","zh":"恭喜；祝賀","def":"what you say when somebody does something great","defZh":"別人表現很棒時，你會對他說的話","ex":"Congratulations on winning first prize in the English singing competition at your school last Friday!","exZh":"恭喜你在上星期五學校舉辦的英語歌唱比賽中贏得第一名！"},
    {"w":"crowd","ipa":"kraʊd","zh":"人群","def":"a lot of people in one place","defZh":"很多人聚在一起","ex":"A large crowd waited outside the shop because everything was half price that morning.","exZh":"一大群人在商店外等候，因為那天早上所有商品都是半價。"},
    {"w":"experience","ipa":"ɪkˈspɪrɪəns","zh":"經驗；經歷","def":"something that you do or that happens to you","defZh":"你做過或遇過的事","ex":"My first camping trip with my classmates was a wonderful experience that I will never forget.","exZh":"我第一次和同學一起露營是一次永遠難忘的美好經歷。"},
    {"w":"fair","ipa":"fɛr","zh":"公平的","def":"treating everybody in the same way","defZh":"對每個人都一樣","ex":"Our English teacher is always fair to everyone and gives each student a chance to speak.","exZh":"我們的英文老師總是公平地對待每個人，並給每位學生發言的機會。"},
    {"w":"guest","ipa":"ɡɛst","zh":"客人；賓客","def":"a person who comes to your home or party","defZh":"來你家作客或參加派對的人","ex":"We have a special guest coming for dinner tonight, so Mum is preparing some delicious food.","exZh":"今晚有一位特別的客人要來吃晚餐，所以媽媽正在準備一些美味的食物。"},
    {"w":"invite","ipa":"ɪnˈvaɪt","zh":"邀請","def":"to ask somebody to come","defZh":"請別人來參加","ex":"I would like to invite some of my classmates to my birthday party next Saturday afternoon.","exZh":"我想邀請幾位同學來參加下星期六下午的生日派對。"},
    {"w":"kind","ipa":"kaɪnd","zh":"親切的；善良的","def":"nice, and happy to help other people","defZh":"人很好，喜歡幫助別人","ex":"Our new neighbour is very kind and often helps my grandmother carry her heavy shopping bags.","exZh":"我們的新鄰居非常善良，經常幫我奶奶提沉重的購物袋。"},
    {"w":"lazy","ipa":"ˈlezɪ","zh":"懶惰的","def":"not wanting to work","defZh":"不想做事","ex":"My brother is too lazy to clean his bedroom, so Mum often gets angry with him.","exZh":"我弟弟懶得打掃自己的房間，所以媽媽經常生他的氣。"},
    {"w":"married","ipa":"ˈmærɪd","zh":"已婚的","def":"having a husband or a wife","defZh":"有先生或太太","ex":"My aunt got married in June last year and moved to a beautiful town near the sea.","exZh":"我阿姨去年六月結婚，並搬到一個美麗的海邊小鎮。"},
    {"w":"member","ipa":"ˈmɛmbɚ","zh":"成員；會員","def":"a person in a team, group or club","defZh":"隊伍或社團裡的一個人","ex":"Tom became a member of our school basketball team after practising every day for three months.","exZh":"Tom 每天練習籃球三個月後，成為我們學校籃球隊的一員。"},
    {"w":"partner","ipa":"ˈpɑrtnɚ","zh":"夥伴；搭檔","def":"a person you do something with","defZh":"跟你一起做事的人","ex":"Please practise this English conversation with your partner before you speak in front of the class.","exZh":"在全班面前發表之前，請先和你的搭檔練習這段英文對話。"},
    {"w":"penfriend","ipa":"ˈpɛnˌfrɛnd","zh":"筆友","def":"a friend you write to, often in another country","defZh":"會互相寫信的朋友，常常住在別的國家","ex":"My penfriend in Japan sends me a letter every month and tells me about her school life.","exZh":"我在日本的筆友每個月都會寄信給我，告訴我她的學校生活。"},
    {"w":"polite","ipa":"pəˈlaɪt","zh":"有禮貌的","def":"speaking and acting in a nice way, with “please” and “thank you”","defZh":"說話和行為都很客氣，會說「請」和「謝謝」","ex":"It is polite to say thank you when someone gives you a present or helps you.","exZh":"當別人送你禮物或幫助你時，說聲謝謝是有禮貌的表現。"},
    {"w":"shy","ipa":"ʃaɪ","zh":"害羞的","def":"not comfortable when you talk to new people","defZh":"跟不認識的人說話會緊張","ex":"The little girl is too shy to sing in front of so many people at school.","exZh":"這個小女孩太害羞了，不敢在學校這麼多人面前唱歌。"},
    {"w":"single","ipa":"ˈsɪŋɡəl","zh":"單身的；單一的","def":"not having a husband or a wife","defZh":"沒有先生或太太","ex":"My uncle is still single and lives with his two lovely cats in a small flat.","exZh":"我叔叔仍然單身，和兩隻可愛的貓住在一間小公寓裡。"},
    {"w":"teenager","ipa":"ˈtinˌedʒɚ","zh":"青少年","def":"a person from 13 to 19 years old","defZh":"十三到十九歲的人","ex":"When my father was a teenager, he often played basketball with his friends after school.","exZh":"我爸爸還是青少年時，經常在放學後和朋友一起打籃球。"}
  ]};
