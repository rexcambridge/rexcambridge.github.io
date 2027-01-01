/* KET Unit 2: Feelings and Emotions. w: word, zh: the teacher's Chinese, ex: the teacher's sentence and its Chinese, def: the question and its Chinese */
const CASE = {
  id: "ket-u2", title: "The Lucky Star",
  intro: ["The show starts soon! Help the little knight take the lucky star to the theatre.","表演快開始了！幫小勇者把幸運星送到劇場吧！"],
  end: ["You made it to the show!","趕上表演了！"],
  // words whose meanings are too close to stand side by side in one question
  close: [["afraid","frightened","nervous","shy","scary","worry"],["unhappy","upset","mad","miss","cry"],["pity","shame","feeling","unhappy","upset"],["hope","wish","dream"],["surprise","luck"]],
  // the kind of word (a: adjective, v: verb, the others are nouns), so that the four words in a question are alike
  a: "afraid alone frightened glad interested mad nervous scary shy unhappy upset", v: "bother cry hope miss worry",
  list: [
    {"w":"afraid","ipa":"əˈfred","zh":"害怕的","def":"feeling that something may hurt you","defZh":"覺得某個東西可能會傷害你","ex":"My little sister is afraid of dogs, so she always holds my hand when she sees one.","exZh":"我妹妹很怕狗，所以她每次看到狗時都會握住我的手。"},
    {"w":"alone","ipa":"əˈlon","zh":"獨自的；獨自地","def":"with no other people","defZh":"身邊沒有別人","ex":"I don’t like walking home alone at night because there aren’t many lights along the road.","exZh":"我不喜歡晚上獨自走路回家，因為沿路沒有太多路燈。"},
    {"w":"bother","ipa":"ˈbɑðɚ","zh":"打擾；使煩惱","def":"to make it hard for somebody to work or rest","defZh":"讓別人不能好好做事或休息","ex":"Please don’t bother me while I’m doing my homework because I have an important test tomorrow.","exZh":"我在寫作業時請不要打擾我，因為我明天有一場重要的考試。"},
    {"w":"cry","ipa":"kraɪ","zh":"哭泣","def":"to have tears in your eyes because you are sad","defZh":"因為難過而流眼淚","ex":"The little boy began to cry when he couldn’t find his mother in the shopping centre.","exZh":"這個小男孩在購物中心找不到媽媽時，開始哭了起來。"},
    {"w":"dream","ipa":"drim","zh":"夢；做夢","def":"the pictures and stories in your head when you sleep","defZh":"睡覺時腦中出現的畫面和故事","ex":"I had a strange dream last night about flying over the city with my best friend.","exZh":"我昨晚做了一個奇怪的夢，夢到和最好的朋友一起飛越城市。"},
    {"w":"feeling","ipa":"ˈfilɪŋ","zh":"感受；感覺","def":"something inside you, for example love or fear","defZh":"心裡出現的東西，例如愛或害怕","ex":"I had a bad feeling about the test because I didn’t have enough time to study.","exZh":"我對這次考試有不好的預感，因為我沒有足夠的時間讀書。"},
    {"w":"frightened","ipa":"ˈfraɪtənd","zh":"感到害怕的","def":"very scared, for example after a loud noise","defZh":"被嚇到，例如聽到很大的聲音","ex":"The children were frightened by the loud noise and quickly ran back into the house.","exZh":"孩子們被巨大的聲響嚇到了，趕緊跑回屋子裡。"},
    {"w":"glad","ipa":"ɡlæd","zh":"高興的","def":"happy about something","defZh":"因為某件事而開心","ex":"I’m really glad that you can come to my birthday party with your younger sister.","exZh":"我真的很高興你能和妹妹一起來參加我的生日派對。"},
    {"w":"hope","ipa":"hop","zh":"希望","def":"to want something good to happen","defZh":"想要好事發生","ex":"I hope my family can visit Japan next summer and spend a week in Tokyo.","exZh":"我希望明年夏天能和家人一起去日本，在東京待上一星期。"},
    {"w":"interested","ipa":"ˈɪntrəstɪd","zh":"感興趣的","def":"wanting to know more about something","defZh":"想多知道一點某件事","ex":"My brother is interested in learning about wild animals and often watches videos about them.","exZh":"我哥哥對認識野生動物很有興趣，經常觀看相關影片。"},
    {"w":"luck","ipa":"lʌk","zh":"運氣","def":"good or bad things that happen by chance","defZh":"碰巧發生的好事或壞事","ex":"All my classmates wished me good luck before I took part in the school singing competition.","exZh":"在我參加學校歌唱比賽之前，所有同學都祝我好運。"},
    {"w":"mad","ipa":"mæd","zh":"生氣的；瘋狂的","def":"very angry","defZh":"非常生氣","ex":"Mum was mad at me because I came home late and forgot to call her.","exZh":"媽媽很生我的氣，因為我很晚才回家，而且忘了打電話給她。"},
    {"w":"miss","ipa":"mɪs","zh":"想念；錯過","def":"to feel sad because somebody isn’t with you","defZh":"因為某個人不在身邊而難過","ex":"I really miss my old friends because we don’t go to the same school anymore.","exZh":"我真的很想念以前的朋友，因為我們已經不在同一所學校讀書了。"},
    {"w":"nervous","ipa":"ˈnɝvəs","zh":"緊張的","def":"a little afraid before something important","defZh":"重要的事情開始前有點害怕","ex":"I always feel nervous when I have to speak English in front of my classmates.","exZh":"每當我必須在同學面前說英文時，我總是感到緊張。"},
    {"w":"pity","ipa":"ˈpɪtɪ","zh":"遺憾；可惜","def":"a sad thing, for example when a friend can’t come to your party","defZh":"有點難過的事，例如朋友不能來你的派對","ex":"It’s a pity that you can’t join us for the school trip to the mountains tomorrow.","exZh":"你明天無法和我們一起參加學校的山區旅行，真可惜。"},
    {"w":"scary","ipa":"ˈskɛrɪ","zh":"嚇人的","def":"making you feel afraid","defZh":"會讓人害怕","ex":"The film was so scary that my little brother couldn’t sleep well that night.","exZh":"這部電影太恐怖了，以至於我弟弟那天晚上睡不好。"},
    {"w":"shame","ipa":"ʃem","zh":"羞愧；遺憾","def":"a thing that you wish was different, for example when you miss the last train","defZh":"讓人覺得可惜的事，例如沒趕上最後一班車","ex":"What a shame that we missed the last train and had to take a taxi home!","exZh":"真可惜，我們錯過了末班火車，只好搭計程車回家！"},
    {"w":"shy","ipa":"ʃaɪ","zh":"害羞的","def":"not comfortable when you talk to new people","defZh":"跟不認識的人說話會緊張","ex":"Kevin felt shy when he met his new classmates on the first day of school.","exZh":"Kevin 在開學第一天遇到新同學時，感到很害羞。"},
    {"w":"surprise","ipa":"sɚˈpraɪz","zh":"驚喜；使驚訝","def":"something that you didn’t know was going to happen","defZh":"你沒想到會發生的事","ex":"My parents gave me a big surprise by buying me a new bike for my birthday.","exZh":"父母買了一輛新自行車當我的生日禮物，給了我一個大驚喜。"},
    {"w":"unhappy","ipa":"ʌnˈhæpɪ","zh":"不快樂的","def":"sad; not smiling","defZh":"難過，笑不出來","ex":"Jenny was unhappy because she lost the beautiful necklace her grandmother gave her last Christmas.","exZh":"Jenny 很不開心，因為她弄丟了奶奶去年聖誕節送給她的漂亮項鍊。"},
    {"w":"upset","ipa":"ʌpˈsɛt","zh":"難過的；心煩的","def":"sad or angry because something bad happened","defZh":"因為發生不好的事而難過或生氣","ex":"Jack felt upset after losing the basketball game, but his teammates helped him feel better.","exZh":"Jack 輸掉籃球比賽後感到很難過，但隊友們讓他的心情好了一些。"},
    {"w":"wish","ipa":"wɪʃ","zh":"願望；希望","def":"what you make before you blow out the birthday candles","defZh":"吹生日蠟燭前會許的東西","ex":"Before you blow out the candles on your birthday cake, remember to make a wish.","exZh":"在吹熄生日蛋糕上的蠟燭之前，記得先許個願。"},
    {"w":"worry","ipa":"ˈwɝɪ","zh":"擔心；憂慮","def":"to think about bad things that may happen","defZh":"一直想著可能會發生的壞事","ex":"Don’t worry about tomorrow’s English test because you have studied very hard this week.","exZh":"別擔心明天的英文考試，因為你這星期已經非常認真讀書了。"}
  ]};
