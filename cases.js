/* All the game's content is here. Add a case by adding an entry to CASES.
   In any text:  {0} is gap number 0,  [word|meaning] is a word the player can tap.
   Step types:
   - choose: one question, one right option (a = index)
   - fill:   gaps. A gap is {opts,a} (tap a word), {ans:[...]} (type it; every spelling accepted),
             or, with step.bank, {a:index in bank} (put a sentence back)
   - trail:  items [right word, 3 wrong words]; the sentence is the teacher's example from the case's list
   Escape room: "at" is the thing in the room (see rooms.js) that opens the step, "needs" is the step that
   must be finished first, "gives" is what the player finds. door.q are the three questions behind door.code.
   Each step ends with a clue, which goes on the evidence board. */
const KET1 = [
{
"w": "aged",
"ipa": "edʒd",
"zh": "年齡為……的",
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
const CASES = [
{ id:'ket-u1', level:'KET', exam:'A2 Key', unit:'Unit 1: People and Relationships', title:'The Birthday Present', color:'#86cdf0', art:'present',
  intro:'It’s Grace’s birthday party today. At half past two there was a small blue box on the living-room table. At three o’clock it was gone! You go into the living room to look for it. Click! Somebody locks the door behind you. Get out of the room, then find the person who is not telling the truth.',
  extras:{balloons:'Three balloons. They are nice, but they can’t help you.',bear:'It’s only a teddy bear. It isn’t saying anything.'},
  door:{q:['The kitchen opens again at ___ o’clock.','The blue box was gone at ___ o’clock.','How many letters are there in the word for a friend you write to?'],code:'439',hint:'Read the evidence board again. You wrote the last word when you opened the blue box.'},
  suspects:[
    {n:'Mia',role:'classmate',look:{skin:'#f1c39d',hair:'#5a2d1a',style:'bun',top:'#2f7fc1'}},
    {n:'Leo',role:'teammate',look:{skin:'#c98d5f',hair:'#1d1933',style:'short',top:'#d42a2a'}},
    {n:'Sam',role:'dancer',look:{skin:'#f7d5b8',hair:'#d9822b',style:'curly',top:'#5f4aa8',glasses:1}}],
  list:KET1,
  steps:[
    {type:'choose', at:'sign', head:'The kitchen door', task:'Read the sign. What does it say?',
      docs:[{sign:1,t:'<b>WELCOME TO MY PARTY!</b><br>Music and games are in the garden.<br>Please don’t go into the kitchen before four o’clock.<br>The door is locked because the floor is wet.<br><b>Grace</b>'}],
      opts:['You can’t go into the kitchen at half past two.','The games are in the kitchen.','The party finishes at four o’clock.'], a:0,
      hint:'Look at the word “before” and the time.', clue:'The kitchen door was locked until four o’clock.'},
    {type:'trail', at:'steps', gives:'small key', head:'Footprints on the rug', task:'The rug has writing on it! Choose the missing word to follow the footprints.',
      items:[['aged','alone','fair','married'],['birth','crowd','member','guest'],['brave','married','aged','birth'],['congratulations','experience','birth','crowd'],['experience','partner','member','crowd'],['fair','lazy','single','aged']],
      clue:'Grace’s mum saw the box at half past two. It was gone at three.'},
    {type:'fill', at:'tablet', head:'A video call with three friends', task:'Choose the right word for each space.',
      docs:[
        {who:0,t:'“There was a big {0} in the garden, and I’m very {1} with people I don’t know. So I stood next to Mrs Bell and talked to her. I didn’t touch the box. I’m always {2} with other people’s things.”'},
        {who:1,t:'“I play basketball with Grace. I’m the newest {3} of her team. I was {4} in the kitchen from half past two to three. Nobody was with me. I only wanted a glass of water.”'},
        {who:2,t:'“I was Ben’s {5} in the dancing game. We danced together for thirty minutes!”'}],
      gaps:[{opts:['crowd','member','birth'],a:0,hint:'Which word means a lot of people?'},{opts:['fair','shy','brave'],a:1,hint:'Mia doesn’t like talking to new people.'},{opts:['aged','lazy','careful'],a:2,hint:'Mia doesn’t want to break anything.'},{opts:['member','guest','penfriend'],a:0,hint:'Which word is for a person in a team?'},{opts:['fair','aged','alone'],a:2,hint:'“Nobody was with me.”'},{opts:['teenager','partner','crowd'],a:1,hint:'Sam and Ben danced together.'}],
      clue:'Mia says she was with Mrs Bell. Leo says he was in the kitchen. Sam says he was dancing with Ben.'},
    {type:'trail', at:'cupboard', needs:1, gives:'gold key', locked:'The cupboard is locked. You need a small key.', head:'Inside the cupboard', task:'You find a book of messages. Choose the missing word to follow the footprints.',
      items:[['kind','lazy','married','aged'],['lazy','brave','kind','fair'],['married','single','shy','polite'],['polite','lazy','single','alone'],['single','aged','member','guest'],['teenager','penfriend','crowd','birth']],
      clue:'Mrs Bell talked to Mia from half past two to three. Ben danced with Sam all that time.'},
    {type:'fill', at:'box', needs:3, locked:'It’s the blue box! But it’s locked. You need a gold key.', head:'The blue box', task:'Write the whole word in each space. You can see its first letter.',
      docs:[{t:'Dear Grace,<br>Happy birthday! I’m sorry I can’t come to Taiwan and {0} with you. This ring used to {1} to my grandmother. Now it’s yours! Did you {2} all your classmates? Show the ring to every {3} at the party!<br>From Yuki, your {4} in Japan'}],
      gaps:[{ans:['celebrate','elebrate'],root:'c',hint:'To do something fun on a special day. Nine letters.'},{ans:['belong','elong'],root:'b',hint:'It was her grandmother’s ring. Six letters.'},{ans:['invite','nvite'],root:'i',hint:'To ask somebody to come. Six letters.'},{ans:['guest','uest'],root:'g',hint:'A person who comes to your party. Five letters.'},{ans:['penfriend','pen friend','pen-friend','enfriend'],root:'p',hint:'A friend you write to. Nine letters.'}],
      clue:'There was a ring in the blue box. Now there is only a card in it.'}],
  guilty:1, alibi:{0:'Mia was in the garden with Mrs Bell. Mrs Bell talked to her all that time.',2:'Sam danced with Ben from half past two to three. Ben told us.'},
  proof:{opts:['The kitchen door was locked until four o’clock.','There was a ring in the box.','Leo plays basketball with Grace.','There was a big crowd in the garden.'],a:0,hint:'Leo said he was in a room. Could he be there at that time?'},
  end:'“I’m sorry! I wanted to see the ring, but I dropped it out of the window. I was afraid, so I hid the box and locked the door. The ring is in the grass. Please help me find it!”',
  words:['penfriend','celebrate','belong','member','crowd'].map(w=>[w,KET1.find(x=>x.w===w).def])},

{ id:'pet', level:'PET', exam:'B1 Preliminary', title:'The Silent Concert', color:'#f58a6b', art:'guitar',
  intro:'The Night Owls were getting ready for the biggest concert of the year when their guitar vanished from the dressing room. Three people could get backstage. While you are looking round the dressing room, the door slams and locks behind you! Escape first. Then decide whose story doesn’t fit the facts.',
  extras:{mirror:'You look worried. Detectives should stay calm!',drum:'Boom! That was loud, but it wasn’t useful.',stand:'The guitar should be here. The stand is empty.'},
  door:{q:['The guitar was last seen at ___ o’clock.','How many people were holding the ladder?','What time did Ella go out? At ___ o’clock.'],code:'625',hint:'You read these facts in the police report and in the messages on the tablet. Tap them to read them again.'},
  suspects:[
    {n:'Ella',role:'singer',look:{skin:'#8a5a3b',hair:'#1d1933',style:'long',top:'#f7c61e'}},
    {n:'Marcus',role:'drummer',look:{skin:'#f1c39d',hair:'#7a4a22',style:'spiky',top:'#1d1933'}},
    {n:'Priya',role:'lights',look:{skin:'#c98d5f',hair:'#2a1a14',style:'bun',top:'#1f8a8a',glasses:1}}],
  steps:[
    {type:'fill', at:'report', gives:'locker key', head:'The police report', task:'Choose the word that fits each space.',
      docs:[{t:'The band’s guitar went {0} on Saturday evening. It was {1} seen in the dressing room at six o’clock, and by twenty past six it had gone. It had been raining {2} since a quarter to six, and there were [muddy|covered with wet earth] footprints leading from the back door to the dressing room and out again. The thief probably took {3} of the noise from the stage.'}],
      gaps:[{opts:['missing','losing','absent','away'],a:0,hint:'“Go ___” means that nobody can find it.'},{opts:['late','final','last','end'],a:2,hint:'“It was ___ seen at six.” Nobody saw it after that.'},{opts:['strongly','heavily','hardly','deeply'],a:1,hint:'Which adverb do we use with “rain”?'},{opts:['benefit','profit','chance','advantage'],a:3,hint:'“Take ___ of something” means to use it to help you.'}],
      clue:'The guitar was taken between 6.00 and 6.20. The thief walked in from outside.'},
    {type:'fill', at:'tablet', head:'Two video messages', task:'Write ONE word in each space.',
      docs:[
        {who:0,t:'“I went out {0} buy some sandwiches at five o’clock, but I was back {1} the theatre long before it started to rain. I’ve known our guitarist {2} we were six years old. I would never do this to her.”'},
        {who:2,t:'“I spent the whole evening at the top {3} a [ladder|a thing you climb to reach high places], fixing the lights. Two helpers were holding it the whole time, {4} I couldn’t go anywhere without them noticing!”'}],
      gaps:[{ans:['to'],hint:'Why did she go out? Use “___ + verb”.'},{ans:['in','at','inside'],hint:'Which preposition goes before a building?'},{ans:['since'],hint:'“For” + a length of time, “___” + the moment it started.'},{ans:['of'],hint:'“At the top ___ something.”'},{ans:['so','and'],hint:'The second part is the result of the first part.'}],
      clue:'Ella came back before the rain. Priya was on a ladder, and two helpers were with her.'},
    {type:'fill', at:'locker', needs:0, locked:'The locker won’t open. There must be a key somewhere near the desk.', head:'The stage manager’s notes', task:'Three sentences are missing. Put each one back. There is one you don’t need.',
      bank:['His jacket was dripping wet.','The tickets had sold out weeks before.','“I was far too busy to go outside,” he said.','He admitted that he still couldn’t play it.'],
      docs:[{who:1,t:'Marcus told me that he had stayed inside the theatre all evening. {0} However, I noticed something [odd|strange or unusual] when he came to see me at half past six. {1} He quickly took it off and hid it behind a chair. Then I asked him about the band’s difficult new song. {2} He seemed really worried about it.'}],
      gaps:[{a:2,hint:'What would Marcus say to support his story?'},{a:0,hint:'“He quickly took it off.” What is “it”?'},{a:3,hint:'The sentence before is about the new song.'}],
      clue:'Marcus says he never went outside. At 6.30 his jacket was dripping wet.'}],
  guilty:1, alibi:{0:'Ella was back before the rain began, so she didn’t leave the wet footprints.',2:'Two helpers were with Priya all evening. She couldn’t leave the ladder.'},
  proof:{opts:['Marcus couldn’t play the new song.','His jacket was wet, but he said he had stayed inside.','The guitar was last seen at six o’clock.','Ella bought sandwiches at five.'],a:1,hint:'That may explain why, or when. Which fact shows that his story is false?'},
  end:'“All right, it was me. The guitar is in my car, and I locked you in to gain some time. I hadn’t practised the new song, and I was hoping the concert would be cancelled. I should have just told the others.”',
  words:[['ladder','a thing you climb to reach high places'],['odd','strange or unusual'],['muddy','covered with wet earth'],['admit','to agree that you did something wrong'],['vanish','to disappear suddenly']]},

{ id:'fce', level:'FCE', exam:'B2 First', title:'The Lady in Grey', color:'#a796ea', art:'frame',
  intro:'A famous portrait has been stolen from the Harbour Gallery. All three suspects sound convincing, but one of them knows a little too much. As you examine the storeroom, the door swings shut and the lock clicks. Someone doesn’t want you to finish. Find the code, get out, and work out who is lying.',
  extras:{bust:'A stone head of a stern old man. He has seen everything, but he isn’t talking.',crate:'An empty crate. The label says “Handle with care”.'},
  door:{q:['The green cabinet was delivered at ___ on Friday evening.','How many of the suspects were at Thursday’s party?','How many hundred people heard Helena’s lecture?'],code:'632',hint:'Two of the answers are on the evidence board. For the other one, read the statements in the cabinet again.'},
  suspects:[
    {n:'Helena',role:'gallery director',look:{skin:'#f7d5b8',hair:'#b9b4c4',style:'long',top:'#5f2a55',glasses:1}},
    {n:'Victor',role:'art collector',look:{skin:'#f1c39d',hair:'#3a3346',style:'short',top:'#2f4a3a',beard:1}},
    {n:'Nina',role:'painter',look:{skin:'#8a5a3b',hair:'#8f2f1e',style:'curly',top:'#d9822b'}}],
  steps:[
    {type:'fill', at:'news', gives:'special lamp', head:'The morning paper', task:'Change the word in red so that it fits the space.',
      docs:[{t:'The sudden {0} of <i>The Lady in Grey</i> on Friday night has shocked the art world. There was no sign of a break-in, which detectives describe as highly {1}. The portrait had been moved from the main hall to a storeroom on Thursday for {2} reasons, and only gallery staff had been informed. The police {3} is continuing.'}],
      gaps:[{ans:['disappearance'],root:'DISAPPEAR',hint:'You need a noun after “sudden”.'},{ans:['unusual'],root:'USUAL',hint:'Is this normal? Add a prefix.'},{ans:['safety'],root:'SAFE',hint:'“For ___ reasons”: you need a noun.'},{ans:['investigation'],root:'INVESTIGATE',hint:'You need a noun after “the police”.'}],
      clue:'The portrait was stolen from the storeroom on Friday night. Only staff knew it was there.'},
    {type:'fill', at:'frame', needs:0, locked:'There’s a sheet of paper in the frame, but the writing is invisible. You need a special lamp.', head:'A letter in invisible ink', task:'Complete the second sentence so that it means the same as the first. Use the word in red and write two to five words.', kwt:1,
      docs:[{t:'It wasn’t necessary for the thief to break the lock.||The thief {0} break the lock.'},
            {t:'The alarm was switched off before the guard arrived.||By the time the guard arrived, somebody {1} the alarm.'},
            {t:'I regret not telling the police about the spare key sooner. It vanished at Thursday’s party, and all three suspects were there.||I {2} the police about the spare key sooner.'}],
      gaps:[{ans:['did not need to','didn’t need to','had no need to'],root:'NEED',hint:'Past negative of “need to”.'},{ans:['had switched off','had already switched off'],root:'SWITCHED',hint:'This happened before another past action: past perfect.'},{ans:['wish i had told','wish i’d told','wish that i had told','wish that i’d told'],root:'WISH',hint:'“Wish” + past perfect, for something you regret.'}],
      clue:'The thief had the spare key, which vanished at Thursday’s party. All three suspects were there.'},
    {type:'choose', at:'clip', gives:'iron key', head:'The guard’s report', task:'What can we work out from this report?',
      docs:[{t:'“At six on Friday evening, two men delivered an enormous green cabinet. We pushed it just inside the storeroom door, so anyone going in afterwards would have had to [squeeze|to get through a small space with difficulty] past it. I locked up at half past six, and nobody asked me to open the room again.”'}],
      opts:['The storeroom was left open during the night.','Anyone who had seen the cabinet there must have been in the room after six on Friday.','The cabinet was stolen at the same time as the portrait.'], a:1,
      hint:'When did the cabinet arrive? Who could have seen it before then?', clue:'The green cabinet only arrived in the storeroom at six on Friday.'},
    {type:'fill', at:'cabinet', needs:2, locked:'The cabinet is locked. Whoever wrote the guard’s report may have kept the key.', head:'Statements hidden in the cabinet', task:'Write ONE word in each space.',
      docs:[
        {who:0,t:'“I was giving a lecture in Rome {0} the time, in front {1} two hundred people. You’re welcome to ask any of them.”'},
        {who:1,t:'“I have {2} set foot in that storeroom in my life. Whoever did it must {3} had a dreadful time getting past that ugly green cabinet by the door!”'},
        {who:2,t:'“I was working {4} another portrait until midnight. The camera in my studio will back me {5}.”'}],
      gaps:[{ans:['at'],hint:'“___ the time” means “at that moment”.'},{ans:['of'],hint:'“In front ___ people.”'},{ans:['never'],hint:'Victor says he hasn’t been there, not even once.'},{ans:['have'],hint:'“Must ___ + past participle”, for a guess about the past.'},{ans:['on'],hint:'“Work ___” a project or a painting.'},{ans:['up'],hint:'“Back somebody ___” means to support their story.'}],
      clue:'Helena was in Rome. Nina was on camera. Victor says he has never been in the storeroom.'}],
  guilty:1, alibi:{0:'Two hundred people were listening to Helena in Rome.',2:'Nina’s studio camera shows that she was painting until midnight.'},
  proof:{opts:['Victor collects paintings.','Victor was at the party on Thursday.','Victor described a cabinet that only arrived on Friday evening.','The alarm was switched off.'],a:2,hint:'True, but that doesn’t prove he was in the room. What did he say that he couldn’t have known?'},
  end:'“The cabinet… How careless of me. Very well, the portrait is at my house. She belonged to my grandmother, and I couldn’t bear to see her locked away in a storeroom.”',
  words:[['convincing','easy to believe'],['squeeze','to get through a small space with difficulty'],['spare','extra, kept in case you need it'],['regret','to feel sorry about something you did'],['set foot in','to go into a place']]}
];
