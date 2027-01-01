/* Flyers Unit 1: Family and Friends. w: word, zh: the teacher's Chinese, ex: the teacher's sentence and its Chinese, def: the question and its Chinese */
const CASE = {
  id: "flyers-u1", level: "Flyers Unit 1", title: "The Party Invitation",
  intro: ["Kate is having a party! Help the little knight get there.","Kate 要開派對了！幫小勇者跑去參加吧！"],
  end: ["You made it to the party!","趕上派對了！"],
  // words whose meanings are too close to stand side by side in one question
  close: [["kind","friendly"],["club","group"],["club","member"],["group","member"],["join","club"],["join","member"],["join","group"]],
  // the kind of word (a: adjective, v: verb, the others are nouns), so that the words in a question are alike
  a: "alone friendly kind lazy married popular", v: "join",
  list: [
    {"w": "alone", "ipa": "əˈlon", "zh": "獨自的；獨自地", "def": "with no other people", "defZh": "身邊沒有別人", "ex": "My little sister is afraid to stay at home alone at night.", "exZh": "我的妹妹晚上害怕獨自待在家裡。"},
    {"w": "club", "ipa": "klʌb", "zh": "社團；俱樂部", "def": "people who often meet to do something they all like", "defZh": "一群人常常聚在一起，做大家都喜歡的事", "ex": "My brother joined the school music club because he loves playing the guitar.", "exZh": "我哥哥加入了學校的音樂社，因為他喜歡彈吉他。"},
    {"w": "friendly", "ipa": "ˈfrɛndlɪ", "zh": "友善的", "def": "nice to people and easy to talk to", "defZh": "對人很好，很容易聊得來", "ex": "Our new English teacher is very friendly and always helps us.", "exZh": "我們的新英文老師非常友善，而且總是幫助我們。"},
    {"w": "group", "ipa": "ɡrup", "zh": "群體；小組", "def": "some people or things that are together", "defZh": "在一起的好幾個人或好幾樣東西", "ex": "The teacher asked our group to draw a picture of the zoo.", "exZh": "老師請我們這一組畫一張動物園的圖片。"},
    {"w": "husband", "ipa": "ˈhʌzbənd", "zh": "丈夫", "def": "the man that a woman is married to", "defZh": "跟太太結婚的那個人", "ex": "My aunt and her husband live in a small house near the beach.", "exZh": "我的阿姨和她的丈夫住在海邊附近的一間小房子裡。"},
    {"w": "invitation", "ipa": "ˌɪnvəˈteʃən", "zh": "邀請；邀請函", "def": "a card or message that asks you to come to a party", "defZh": "請你來參加派對的卡片或訊息", "ex": "I received an invitation to my best friend's birthday party yesterday.", "exZh": "我昨天收到了好朋友的生日派對邀請函。"},
    {"w": "join", "ipa": "dʒɔɪn", "zh": "加入；參加", "def": "to start to be in a club or a team", "defZh": "開始成為社團或隊伍的一份子", "ex": "Would you like to join us for a picnic this Sunday?", "exZh": "這個星期天你想和我們一起去野餐嗎？"},
    {"w": "kind", "ipa": "kaɪnd", "zh": "親切的；善良的", "def": "always happy to help other people", "defZh": "總是很樂意幫助別人", "ex": "It was very kind of you to help me carry these boxes.", "exZh": "你幫我搬這些箱子，真是太親切了。"},
    {"w": "lazy", "ipa": "ˈlezɪ", "zh": "懶惰的", "def": "not wanting to work", "defZh": "不想做事", "ex": "My lazy cat sleeps on the sofa for most of the day.", "exZh": "我那隻懶惰的貓一天大部分時間都在沙發上睡覺。"},
    {"w": "married", "ipa": "ˈmærɪd", "zh": "已婚的", "def": "having a husband or a wife", "defZh": "已經有先生或太太", "ex": "My parents got married twenty years ago in a beautiful church.", "exZh": "我的父母二十年前在一座美麗的教堂結婚。"},
    {"w": "member", "ipa": "ˈmɛmbɚ", "zh": "成員；會員", "def": "one person in a club or a team", "defZh": "社團或隊伍裡的其中一個人", "ex": "Every member of our family helps clean the house on Sundays.", "exZh": "我們家的每位成員星期天都會幫忙打掃房子。"},
    {"w": "popular", "ipa": "ˈpɑpjəlɚ", "zh": "受歡迎的", "def": "liked by many people", "defZh": "很多人都喜歡", "ex": "Our music teacher is very popular because his lessons are interesting.", "exZh": "我們的音樂老師很受歡迎，因為他的課很有趣。"},
    {"w": "surname", "ipa": "ˈsɝˌnem", "zh": "姓氏", "def": "your family name", "defZh": "你的姓", "ex": "Please write your first name and surname on this piece of paper.", "exZh": "請將你的名字和姓氏寫在這張紙上。"},
    {"w": "wife", "ipa": "waɪf", "zh": "妻子", "def": "the woman that a man is married to", "defZh": "跟先生結婚的那個人", "ex": "My uncle and his wife often travel together during the summer holidays.", "exZh": "我的叔叔和他的妻子經常在暑假期間一起旅行。"}
  ]
};
