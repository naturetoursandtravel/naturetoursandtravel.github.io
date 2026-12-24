/* =============================================================================
   The regional pages: visitors from India, Bangladesh and the Maldives, in
   English (regional.html), Hindi (regional-hi.html) and Bengali
   (regional-bn.html). tools/build.mjs makes all three from this file, so the
   three always have the same sections. After a change run: node tools/build.mjs

   The Hindi and Bengali were written for this site and should be read by a
   native speaker before launch.
   ========================================================================== */
const common = {
  photo: 'thimphuFlags',
  alt: { en: 'The Thimphu valley seen through strings of prayer flags', hi: 'प्रार्थना-झंडों के बीच से दिखती थिम्पू घाटी', bn: 'প্রার্থনা-পতাকার ফাঁক দিয়ে দেখা থিম্পু উপত্যকা' }
};

export default [
  /* ------------------------------------------------------------------ English */
  {
    lang: 'en', file: 'regional.html', ...common,
    title: 'Bhutan from India, Bangladesh and the Maldives',
    description: 'Visiting Bhutan from India, Bangladesh or the Maldives: entry permits and visas on arrival, the daily fee for each, and how to get here by road through Phuentsholing or by air to Paro.',
    search: 'A page on a Bhutan tour company’s website for visitors from India, Bangladesh and the Maldives: permits, visas on arrival and daily fees for each nationality, a 3D relief map of the overland routes from Bagdogra, New Jalpaiguri, Hasimara and the Bangladesh border to Phuentsholing and Thimphu, with flights curving in to Paro, trip ideas and FAQs. Also in Hindi and Bengali.',
    kicker: 'India · Bangladesh · the Maldives',
    h1: 'Bhutan from next door.',
    lead: 'Visitors from India, Bangladesh and the Maldives have their own entry rules and fees, and many come by road. Here is everything that’s different for you.',
    ctaPlan: 'Plan a trip', ctaWa: 'WhatsApp us',
    factsTitle: 'What you need', factsText: 'It depends on your passport. Whichever it is, we do the paperwork.',
    order: ['india', 'bangladesh', 'maldives'],
    nat: {
      india: { name: 'From India', rows: [
        ['Visa', 'Not needed', 'You need an entry permit instead. It’s free, and we arrange it.'],
        ['Documents', 'Passport or voter ID', 'A passport valid for six months, or a voter ID card. For children, a passport or birth certificate.'],
        ['Daily fee', 'Nu 1,200 a night', 'The same as ₹1,200, paid to the government and itemised in your quote.']
      ], cta: ['Plan a trip from India', 'plan.html#regional-india'] },
      bangladesh: { name: 'From Bangladesh', rows: [
        ['Visa', 'On arrival', 'You get it when you arrive, by air or by road. We prepare the papers beforehand.'],
        ['Documents', 'Passport', 'Valid for at least six months. By road you also need an Indian visa for the land port.'],
        ['Daily fee', 'US$15 a night', 'For the first 15,000 Bangladeshi visitors each year. We confirm the rate for your dates.']
      ], cta: ['Plan a trip from Bangladesh', 'plan.html#regional-bangladesh'] },
      maldives: { name: 'From the Maldives', rows: [
        ['Visa', 'On arrival', 'You get it when you land in Paro. We prepare the papers beforehand.'],
        ['Documents', 'Passport', 'Valid for at least six months.'],
        ['Daily fee', 'In your quote', 'We confirm the rate for Maldivian visitors when we price your trip.']
      ], cta: ['Plan a trip from the Maldives', 'plan.html#regional-maldives'] }
    },
    roadTitle: 'Getting here', roadText: 'Most visitors from India and Bangladesh come by road, over the border at Phuentsholing. The rest fly to Paro.',
    tabRoad: 'By road', tabAir: 'By air',
    routes: [
      { focus: 'bagdogra', name: 'From Bagdogra airport', time: 'About 4 to 5 hours to Phuentsholing', text: 'The nearest big airport in India, with flights from Delhi, Kolkata and most big cities.' },
      { focus: 'njp', name: 'From New Jalpaiguri (NJP)', time: 'About 4 to 5 hours', text: 'The main railway station for Siliguri, with trains from Kolkata, Delhi and Guwahati.' },
      { focus: 'hasimara', name: 'From Hasimara station', time: '18 km, under an hour', text: 'The nearest railway station to the border, on the line between Siliguri and Assam.' },
      { focus: 'changrabandha', name: 'From Bangladesh, via Burimari', time: 'About 4 hours from the border post', text: 'Cross from Burimari to Changrabandha in India, then drive to Phuentsholing. You need an Indian visa that allows this land port.' },
      { focus: 'phuentsholing', name: 'Phuentsholing to Thimphu', time: 'About 150 km, 5 to 6 hours', text: 'Up from the plains to 2,300 m. Indian visitors stop for the permit in Phuentsholing first.', d: 110 }
    ],
    air: [
      { focus: 'x-kolkata', name: 'From Delhi and Kolkata', text: 'Drukair and Bhutan Airlines both fly to Paro. There are no direct flights from Mumbai; connect in Delhi or Kolkata.' },
      { focus: 'x-guwahati', name: 'From Guwahati', text: 'Drukair flies a few times a week.' },
      { focus: 'x-dhaka', name: 'From Dhaka', text: 'Direct flights to Paro, about an hour.' },
      { focus: 'x-kathmandu', name: 'From Kathmandu', text: 'About an hour along the Himalaya. Sit on the left for Everest on a clear day.' },
      { focus: 'paro', name: 'From the Maldives', text: 'No direct flights from Malé: connect in India or in Bangkok. We help with the connection.' }
    ],
    more: 'Read more',
    airNote: 'Schedules change by season. We check them for your dates.',
    otherCrossings: 'Gelephu and Samdrup Jongkhar, two more border towns on the Assam side, are useful for trips to central and eastern Bhutan.',
    mapNames: { delhi: 'Delhi', kolkata: 'Kolkata', guwahati: 'Guwahati', dhaka: 'Dhaka', kathmandu: 'Kathmandu', flights: 'Flights to Paro', hint: 'Drag to look around' },
    permitTitle: 'The permit for Indian visitors',
    permitText: 'Indian nationals don’t need a visa, but everyone needs a permit, issued where you enter.',
    permitSteps: [
      ['By road', 'At the immigration office in Phuentsholing. We book your hotels and guide first, which the permit needs.'],
      ['By air', 'At Paro airport, when you land.'],
      ['Going further', 'The first permit covers Thimphu and Paro. For Punakha, Phobjikha, Bumthang and beyond you need a route permit too, which we get for you.'],
      ['Holidays', 'Immigration offices can close on government holidays. We plan your crossing around them.']
    ],
    typesTitle: 'Trips people from the region ask us for',
    types: [
      ['Honeymoons', 'Private, slow and romantic, with the best rooms we can find.', 'honeymoon.html'],
      ['Families', 'Short drives and plenty for children to do.', 'families.html'],
      ['School groups', 'Study trips about Bhutan’s history, Buddhism, forests and Gross National Happiness, with care for the students throughout.', ''],
      ['Company groups', 'Offsites and incentive trips in Paro and Thimphu, with meeting rooms, team activities and a day out.', ''],
      ['Pilgrimage', 'To Taktsang, Kurjey and the other places of Guru Rinpoche, with a guide who knows the rituals.', 'pilgrimage.html'],
      ['A long weekend', 'Four or five days from Siliguri or Kolkata: Phuentsholing, Thimphu and Paro.', '']
    ],
    moneyTitle: 'Money',
    money: [
      'The ngultrum is pegged 1:1 to the Indian rupee, and rupees are widely accepted, though some shops refuse large notes.',
      'Cards work in bigger hotels and shops; carry cash for villages, markets and tips.'
    ],
    rupeesYes: 'You can pay for your trip in Indian rupees.', rupeesNo: 'We take payment for the trip in US dollars.',
    langsLabel: 'Our guides speak:',
    faqTitle: 'Questions from the region',
    faq: [
      ['When is the best time for a short trip?', 'October to April is clear and dry. Durga Puja, Diwali and the winter holidays are the busiest weeks for visitors from India and Bangladesh, so book early.'],
      ['Is the food all right for vegetarians?', 'Yes. Every hotel cooks vegetarian food, and many serve Indian dishes alongside Bhutanese ones.'],
      ['Will my phone work?', 'Indian SIMs often work near the border and sometimes beyond on roaming. A local SIM from B-Mobile or TashiCell is cheap and easy to buy.'],
      ['Do I need a guide?', 'Our trips always include a licensed guide, a driver and a car. The rules on guides for regional visitors have changed over the years; we follow the current ones for you.']
    ],
    ctaTitle: 'Plan your trip with us', ctaText: 'Send us your dates and where you’re coming from. We reply with a plan and one price.',
    notes: ['Fees and entry rules are set by the Royal Government of Bhutan and can change. The US$15 rate for Bangladeshi visitors is set to run until 2027. We always quote the rate in force for your dates.']
  },

  /* ------------------------------------------------------------------ Hindi */
  {
    lang: 'hi', file: 'regional-hi.html', ...common,
    title: 'भारत, बांग्लादेश और मालदीव से भूटान',
    description: 'भारत, बांग्लादेश या मालदीव से भूटान यात्रा: परमिट, ऑन-अराइवल वीज़ा, रोज़ाना शुल्क, और फुंटशोलिंग के रास्ते सड़क से या पारो तक हवाई जहाज़ से पहुँचने की पूरी जानकारी।',
    search: 'A page in Hindi on a Bhutan tour company’s website for visitors from India, Bangladesh and the Maldives: permits, visas on arrival and daily fees, a 3D relief map of the road routes to Phuentsholing and Thimphu with flights to Paro, trip ideas and FAQs.',
    kicker: 'भारत · बांग्लादेश · मालदीव',
    h1: 'पड़ोस से भूटान।',
    lead: 'भारत, बांग्लादेश और मालदीव से आने वालों के लिए प्रवेश के नियम और शुल्क अलग हैं, और बहुत से लोग सड़क से आते हैं। आपके लिए जो कुछ अलग है, वह सब यहाँ है।',
    ctaPlan: 'यात्रा की योजना बनाएँ', ctaWa: 'WhatsApp करें',
    factsTitle: 'आपको क्या चाहिए', factsText: 'यह आपके पासपोर्ट पर निर्भर करता है। कागज़ी काम हम करते हैं।',
    order: ['india', 'bangladesh', 'maldives'],
    nat: {
      india: { name: 'भारत से', rows: [
        ['वीज़ा', 'ज़रूरत नहीं', 'इसकी जगह प्रवेश परमिट चाहिए। यह मुफ़्त है, और इसकी व्यवस्था हम करते हैं।'],
        ['दस्तावेज़', 'पासपोर्ट या वोटर आईडी', 'कम से कम छह महीने वैध पासपोर्ट, या वोटर आईडी कार्ड। बच्चों के लिए पासपोर्ट या जन्म प्रमाणपत्र।'],
        ['रोज़ाना शुल्क', '₹1,200 प्रति रात', 'नु 1,200, यानी ₹1,200, सरकार को जाता है और आपके कोटेशन में अलग से लिखा होता है।']
      ], cta: ['भारत से यात्रा की योजना', 'plan.html#regional-india'] },
      bangladesh: { name: 'बांग्लादेश से', rows: [
        ['वीज़ा', 'ऑन-अराइवल', 'पहुँचने पर मिलता है, हवाई या सड़क, दोनों रास्तों से। कागज़ हम पहले से तैयार रखते हैं।'],
        ['दस्तावेज़', 'पासपोर्ट', 'कम से कम छह महीने वैध। सड़क से आने पर लैंड पोर्ट के लिए भारतीय वीज़ा भी चाहिए।'],
        ['रोज़ाना शुल्क', 'US$15 प्रति रात', 'हर साल पहले 15,000 बांग्लादेशी पर्यटकों के लिए। आपकी तारीखों का शुल्क हम पक्का करते हैं।']
      ], cta: ['बांग्लादेश से यात्रा की योजना', 'plan.html#regional-bangladesh'] },
      maldives: { name: 'मालदीव से', rows: [
        ['वीज़ा', 'ऑन-अराइवल', 'पारो पहुँचने पर मिलता है। कागज़ हम पहले से तैयार रखते हैं।'],
        ['दस्तावेज़', 'पासपोर्ट', 'कम से कम छह महीने वैध।'],
        ['रोज़ाना शुल्क', 'कोटेशन में', 'मालदीव के पर्यटकों का शुल्क हम आपकी यात्रा का दाम बताते समय पक्का करते हैं।']
      ], cta: ['मालदीव से यात्रा की योजना', 'plan.html#regional-maldives'] }
    },
    roadTitle: 'यहाँ कैसे पहुँचें', roadText: 'भारत और बांग्लादेश से ज़्यादातर लोग सड़क से, फुंटशोलिंग की सीमा पार करके आते हैं। बाकी लोग पारो तक उड़ान लेते हैं।',
    tabRoad: 'सड़क से', tabAir: 'हवाई जहाज़ से',
    routes: [
      { focus: 'bagdogra', name: 'बागडोगरा हवाई अड्डे से', time: 'फुंटशोलिंग तक लगभग 4 से 5 घंटे', text: 'भारत का सबसे नज़दीकी बड़ा हवाई अड्डा, दिल्ली, कोलकाता और ज़्यादातर बड़े शहरों से उड़ानें।' },
      { focus: 'njp', name: 'न्यू जलपाईगुड़ी (NJP) से', time: 'लगभग 4 से 5 घंटे', text: 'सिलीगुड़ी का मुख्य रेलवे स्टेशन, कोलकाता, दिल्ली और गुवाहाटी से ट्रेनें।' },
      { focus: 'hasimara', name: 'हासीमारा स्टेशन से', time: '18 किमी, एक घंटे से कम', text: 'सीमा का सबसे नज़दीकी रेलवे स्टेशन, सिलीगुड़ी और असम के बीच की लाइन पर।' },
      { focus: 'changrabandha', name: 'बांग्लादेश से, बुड़ीमारी होकर', time: 'सीमा चौकी से लगभग 4 घंटे', text: 'बुड़ीमारी से भारत के चंगराबांधा में प्रवेश, फिर फुंटशोलिंग तक सड़क। इस लैंड पोर्ट के लिए मान्य भारतीय वीज़ा ज़रूरी है।' },
      { focus: 'phuentsholing', name: 'फुंटशोलिंग से थिम्पू', time: 'लगभग 150 किमी, 5 से 6 घंटे', text: 'मैदानों से 2,300 मीटर की ऊँचाई तक। भारतीय पर्यटक पहले फुंटशोलिंग में परमिट लेते हैं।', d: 110 }
    ],
    air: [
      { focus: 'x-kolkata', name: 'दिल्ली और कोलकाता से', text: 'ड्रुकएयर और भूटान एयरलाइंस, दोनों पारो जाती हैं। मुंबई से सीधी उड़ान नहीं है; दिल्ली या कोलकाता में फ़्लाइट बदलें।' },
      { focus: 'x-guwahati', name: 'गुवाहाटी से', text: 'ड्रुकएयर की उड़ानें हफ़्ते में कुछ दिन।' },
      { focus: 'x-dhaka', name: 'ढाका से', text: 'पारो के लिए सीधी उड़ानें, लगभग एक घंटा।' },
      { focus: 'x-kathmandu', name: 'काठमांडू से', text: 'हिमालय के साथ-साथ लगभग एक घंटे की उड़ान। साफ़ मौसम में एवरेस्ट देखने के लिए बाईं ओर बैठें।' },
      { focus: 'paro', name: 'मालदीव से', text: 'माले से सीधी उड़ान नहीं: भारत या बैंकॉक होकर आएँ। कनेक्शन में हम मदद करते हैं।' }
    ],
    more: 'और जानें',
    airNote: 'उड़ानों का समय मौसम के हिसाब से बदलता है। आपकी तारीखों के लिए हम देख लेते हैं।',
    otherCrossings: 'असम की तरफ़ गेलेफू और समद्रुप जोंगखर भी सीमा-शहर हैं, जो मध्य और पूर्वी भूटान की यात्रा के लिए काम आते हैं।',
    mapNames: { delhi: 'दिल्ली', kolkata: 'कोलकाता', guwahati: 'गुवाहाटी', dhaka: 'ढाका', kathmandu: 'काठमांडू', flights: 'पारो की उड़ानें', hint: 'घुमाने के लिए खींचें', phuentsholing: 'फुंटशोलिंग', thimphu: 'थिम्पू', paro: 'पारो', bagdogra: 'बागडोगरा', njp: 'न्यू जलपाईगुड़ी', hasimara: 'हासीमारा', changrabandha: 'चंगराबांधा', gelephu: 'गेलेफू', samdrupjongkhar: 'समद्रुप जोंगखर' },
    permitTitle: 'भारतीय पर्यटकों के लिए परमिट',
    permitText: 'भारतीय नागरिकों को वीज़ा नहीं चाहिए, लेकिन परमिट सबको चाहिए, जो प्रवेश की जगह पर मिलता है।',
    permitSteps: [
      ['सड़क से', 'फुंटशोलिंग के इमिग्रेशन ऑफ़िस में। परमिट के लिए होटल और गाइड की बुकिंग चाहिए, जो हम पहले से कर देते हैं।'],
      ['हवाई जहाज़ से', 'पारो हवाई अड्डे पर, पहुँचते ही।'],
      ['आगे जाने के लिए', 'पहला परमिट थिम्पू और पारो के लिए होता है। पुनाखा, फोबजिखा, बुमथांग और आगे के लिए रूट परमिट भी चाहिए, जो हम ले आते हैं।'],
      ['छुट्टियाँ', 'सरकारी छुट्टियों पर इमिग्रेशन ऑफ़िस बंद रह सकते हैं। सीमा पार करने का दिन हम उसी हिसाब से रखते हैं।']
    ],
    typesTitle: 'हमारे पड़ोसी देशों के लोग किस तरह की यात्राएँ पूछते हैं',
    types: [
      ['हनीमून', 'निजी, आराम से और रोमांटिक, सबसे अच्छे कमरों के साथ।', 'honeymoon.html'],
      ['परिवार', 'छोटे सफ़र, बच्चों के लिए करने को बहुत कुछ।', 'families.html'],
      ['स्कूल ग्रुप', 'भूटान के इतिहास, बौद्ध धर्म, जंगलों और सकल राष्ट्रीय खुशहाली (GNH) पर शैक्षिक यात्राएँ, पूरे समय छात्रों की देखभाल के साथ।', ''],
      ['कंपनी ग्रुप', 'पारो और थिम्पू में ऑफ़साइट और इंसेंटिव ट्रिप: मीटिंग रूम, टीम गतिविधियाँ और घूमने का एक दिन।', ''],
      ['तीर्थयात्रा', 'तकत्सांग, कुर्जे और गुरु रिनपोछे के दूसरे पवित्र स्थानों तक, ऐसे गाइड के साथ जो विधि-विधान जानता है।', 'pilgrimage.html'],
      ['लंबा वीकेंड', 'सिलीगुड़ी या कोलकाता से चार-पाँच दिन: फुंटशोलिंग, थिम्पू और पारो।', '']
    ],
    moneyTitle: 'पैसा',
    money: [
      'भूटानी न्गुलत्रुम भारतीय रुपये के बराबर है, और रुपया ज़्यादातर जगह चलता है, हालाँकि कुछ दुकानें बड़े नोट नहीं लेतीं।',
      'बड़े होटलों और दुकानों में कार्ड चलते हैं; गाँवों, बाज़ारों और टिप के लिए नकद रखें।'
    ],
    rupeesYes: 'आप अपनी यात्रा का भुगतान भारतीय रुपये में कर सकते हैं।', rupeesNo: 'यात्रा का भुगतान हम अमेरिकी डॉलर में लेते हैं।',
    langsLabel: 'हमारे गाइड ये भाषाएँ बोलते हैं:',
    faqTitle: 'आपके सवाल',
    faq: [
      ['छोटी यात्रा के लिए सबसे अच्छा समय कब है?', 'अक्टूबर से अप्रैल तक मौसम साफ़ और सूखा रहता है। दुर्गा पूजा, दिवाली और सर्दियों की छुट्टियों में सबसे ज़्यादा भीड़ होती है, इसलिए जल्दी बुक करें।'],
      ['क्या शाकाहारी खाना मिलता है?', 'हाँ। हर होटल में शाकाहारी खाना बनता है, और कई जगह भूटानी के साथ भारतीय खाना भी मिलता है।'],
      ['क्या मेरा फ़ोन चलेगा?', 'भारतीय सिम सीमा के पास और कभी-कभी आगे भी रोमिंग पर चलते हैं। बी-मोबाइल या ताशीसेल का लोकल सिम सस्ता है और आसानी से मिल जाता है।'],
      ['क्या गाइड ज़रूरी है?', 'हमारी हर यात्रा में लाइसेंसधारी गाइड, ड्राइवर और गाड़ी शामिल होती है। पड़ोसी देशों के पर्यटकों के लिए गाइड के नियम समय-समय पर बदले हैं; मौजूदा नियमों का पालन हम आपके लिए करते हैं।']
    ],
    ctaTitle: 'हमारे साथ यात्रा की योजना बनाएँ', ctaText: 'अपनी तारीखें और आप कहाँ से आ रहे हैं, हमें बताएँ। हम एक योजना और एक कीमत भेजेंगे।',
    notes: ['शुल्क और प्रवेश के नियम भूटान की शाही सरकार तय करती है और बदल सकते हैं। बांग्लादेशी पर्यटकों के लिए US$15 का शुल्क 2027 तक चलना तय है। हम हमेशा आपकी तारीखों पर लागू शुल्क ही बताते हैं।']
  },

  /* ------------------------------------------------------------------ Bengali */
  {
    lang: 'bn', file: 'regional-bn.html', ...common,
    title: 'বাংলাদেশ, ভারত ও মালদ্বীপ থেকে ভুটান',
    description: 'বাংলাদেশ, ভারত বা মালদ্বীপ থেকে ভুটান ভ্রমণ: অন-অ্যারাইভাল ভিসা, পারমিট, দৈনিক ফি, আর বুড়িমারী বা ফুন্টশোলিং হয়ে সড়কপথে কিংবা পারো পর্যন্ত বিমানে আসার সব তথ্য।',
    search: 'A page in Bengali on a Bhutan tour company’s website for visitors from Bangladesh, India and the Maldives: visas on arrival, permits and daily fees, a 3D relief map of the road routes via Burimari and Phuentsholing to Thimphu with flights to Paro, trip ideas and FAQs.',
    kicker: 'বাংলাদেশ · ভারত · মালদ্বীপ',
    h1: 'প্রতিবেশীর দেশ ভুটান।',
    lead: 'বাংলাদেশ, ভারত ও মালদ্বীপের পর্যটকদের জন্য প্রবেশের নিয়ম আর ফি আলাদা, আর অনেকেই আসেন সড়কপথে। আপনার জন্য যা যা আলাদা, সব এখানে।',
    ctaPlan: 'ভ্রমণের পরিকল্পনা করুন', ctaWa: 'WhatsApp করুন',
    factsTitle: 'আপনার যা লাগবে', factsText: 'এটা আপনার পাসপোর্টের ওপর নির্ভর করে। কাগজপত্রের কাজ আমরাই করি।',
    order: ['bangladesh', 'india', 'maldives'],
    nat: {
      india: { name: 'ভারত থেকে', rows: [
        ['ভিসা', 'লাগে না', 'এর বদলে প্রবেশ পারমিট লাগে। এটা বিনামূল্যে, আর ব্যবস্থা আমরাই করি।'],
        ['কাগজপত্র', 'পাসপোর্ট বা ভোটার আইডি', 'অন্তত ছয় মাস মেয়াদি পাসপোর্ট, বা ভোটার আইডি কার্ড। শিশুদের জন্য পাসপোর্ট বা জন্ম সনদ।'],
        ['দৈনিক ফি', 'রাতপ্রতি ₹১,২০০', 'নু ১,২০০, অর্থাৎ ₹১,২০০, সরকারকে দিতে হয় এবং আপনার কোটেশনে আলাদা করে লেখা থাকে।']
      ], cta: ['ভারত থেকে ভ্রমণের পরিকল্পনা', 'plan.html#regional-india'] },
      bangladesh: { name: 'বাংলাদেশ থেকে', rows: [
        ['ভিসা', 'অন-অ্যারাইভাল', 'পৌঁছানোর পর পাবেন, বিমানে বা সড়কপথে, দুইভাবেই। কাগজপত্র আমরা আগে থেকে তৈরি রাখি।'],
        ['কাগজপত্র', 'পাসপোর্ট', 'অন্তত ছয় মাস মেয়াদি। সড়কপথে এলে স্থলবন্দরের জন্য ভারতীয় ভিসাও লাগবে।'],
        ['দৈনিক ফি', 'রাতপ্রতি US$১৫', 'প্রতি বছর প্রথম ১৫,০০০ বাংলাদেশি পর্যটকের জন্য। আপনার তারিখের ফি আমরা নিশ্চিত করে জানাই।']
      ], cta: ['বাংলাদেশ থেকে ভ্রমণের পরিকল্পনা', 'plan.html#regional-bangladesh'] },
      maldives: { name: 'মালদ্বীপ থেকে', rows: [
        ['ভিসা', 'অন-অ্যারাইভাল', 'পারোতে নামার পর পাবেন। কাগজপত্র আমরা আগে থেকে তৈরি রাখি।'],
        ['কাগজপত্র', 'পাসপোর্ট', 'অন্তত ছয় মাস মেয়াদি।'],
        ['দৈনিক ফি', 'কোটেশনে', 'মালদ্বীপের পর্যটকদের ফি আমরা আপনার ভ্রমণের দাম জানানোর সময় নিশ্চিত করি।']
      ], cta: ['মালদ্বীপ থেকে ভ্রমণের পরিকল্পনা', 'plan.html#regional-maldives'] }
    },
    roadTitle: 'কীভাবে আসবেন', roadText: 'বাংলাদেশ ও ভারত থেকে বেশির ভাগ মানুষ আসেন সড়কপথে, ফুন্টশোলিং সীমান্ত পেরিয়ে। বাকিরা পারো পর্যন্ত বিমানে আসেন।',
    tabRoad: 'সড়কপথে', tabAir: 'বিমানে',
    routes: [
      { focus: 'changrabandha', name: 'বাংলাদেশ থেকে, বুড়িমারী হয়ে', time: 'সীমান্ত চৌকি থেকে প্রায় ৪ ঘণ্টা', text: 'বুড়িমারী দিয়ে ভারতের চ্যাংরাবান্ধায় ঢুকে সড়কপথে ফুন্টশোলিং। এই স্থলবন্দরের অনুমতিসহ ভারতীয় ভিসা লাগবে।' },
      { focus: 'bagdogra', name: 'বাগডোগরা বিমানবন্দর থেকে', time: 'ফুন্টশোলিং পর্যন্ত প্রায় ৪ থেকে ৫ ঘণ্টা', text: 'ভারতের সবচেয়ে কাছের বড় বিমানবন্দর, দিল্লি, কলকাতাসহ বেশির ভাগ বড় শহর থেকে ফ্লাইট।' },
      { focus: 'njp', name: 'নিউ জলপাইগুড়ি (NJP) থেকে', time: 'প্রায় ৪ থেকে ৫ ঘণ্টা', text: 'শিলিগুড়ির প্রধান রেলস্টেশন, কলকাতা, দিল্লি ও গুয়াহাটি থেকে ট্রেন।' },
      { focus: 'hasimara', name: 'হাসিমারা স্টেশন থেকে', time: '১৮ কিমি, এক ঘণ্টার কম', text: 'সীমান্তের সবচেয়ে কাছের রেলস্টেশন, শিলিগুড়ি আর আসামের মাঝের লাইনে।' },
      { focus: 'phuentsholing', name: 'ফুন্টশোলিং থেকে থিম্পু', time: 'প্রায় ১৫০ কিমি, ৫ থেকে ৬ ঘণ্টা', text: 'সমতল থেকে ২,৩০০ মিটার উঁচুতে। ভারতীয় পর্যটকেরা আগে ফুন্টশোলিংয়ে পারমিট নেন।', d: 110 }
    ],
    air: [
      { focus: 'x-dhaka', name: 'ঢাকা থেকে', text: 'পারো পর্যন্ত সরাসরি ফ্লাইট, প্রায় এক ঘণ্টা।' },
      { focus: 'x-kolkata', name: 'দিল্লি ও কলকাতা থেকে', text: 'দ্রুকএয়ার ও ভুটান এয়ারলাইনস, দুটোই পারোতে যায়। মুম্বাই থেকে সরাসরি ফ্লাইট নেই; দিল্লি বা কলকাতায় বদলাতে হয়।' },
      { focus: 'x-guwahati', name: 'গুয়াহাটি থেকে', text: 'দ্রুকএয়ারের ফ্লাইট সপ্তাহে কয়েক দিন।' },
      { focus: 'x-kathmandu', name: 'কাঠমান্ডু থেকে', text: 'হিমালয়ের পাশ দিয়ে প্রায় এক ঘণ্টার ফ্লাইট। আকাশ পরিষ্কার থাকলে এভারেস্ট দেখতে বাঁ দিকে বসুন।' },
      { focus: 'paro', name: 'মালদ্বীপ থেকে', text: 'মালে থেকে সরাসরি ফ্লাইট নেই: ভারত বা ব্যাংকক হয়ে আসুন। সংযোগ ফ্লাইটে আমরা সাহায্য করি।' }
    ],
    more: 'আরও জানুন',
    airNote: 'ফ্লাইটের সময়সূচি মৌসুম অনুযায়ী বদলায়। আপনার তারিখের জন্য আমরা দেখে নিই।',
    otherCrossings: 'আসামের দিকে গেলেফু আর সামদ্রুপ জোংখারও সীমান্ত শহর, মধ্য ও পূর্ব ভুটান ভ্রমণে কাজে আসে।',
    mapNames: { delhi: 'দিল্লি', kolkata: 'কলকাতা', guwahati: 'গুয়াহাটি', dhaka: 'ঢাকা', kathmandu: 'কাঠমান্ডু', flights: 'পারোর ফ্লাইট', hint: 'ঘোরাতে টেনে দেখুন', phuentsholing: 'ফুন্টশোলিং', thimphu: 'থিম্পু', paro: 'পারো', bagdogra: 'বাগডোগরা', njp: 'নিউ জলপাইগুড়ি', hasimara: 'হাসিমারা', changrabandha: 'চ্যাংরাবান্ধা', gelephu: 'গেলেফু', samdrupjongkhar: 'সামদ্রুপ জোংখার' },
    permitTitle: 'ভারতীয় পর্যটকদের পারমিট',
    permitText: 'ভারতীয় নাগরিকদের ভিসা লাগে না, তবে পারমিট সবার লাগে, যা প্রবেশের জায়গায় দেওয়া হয়।',
    permitSteps: [
      ['সড়কপথে', 'ফুন্টশোলিংয়ের ইমিগ্রেশন অফিসে। পারমিটের জন্য হোটেল আর গাইডের বুকিং লাগে, যা আমরা আগেই করে রাখি।'],
      ['বিমানে', 'পারো বিমানবন্দরে, নামার সঙ্গে সঙ্গে।'],
      ['আরও দূরে যেতে', 'প্রথম পারমিট থিম্পু ও পারোর জন্য। পুনাখা, ফোবজিখা, বুমথাং ও তার পরের জায়গার জন্য রুট পারমিটও লাগে, যা আমরা করিয়ে দিই।'],
      ['ছুটির দিন', 'সরকারি ছুটিতে ইমিগ্রেশন অফিস বন্ধ থাকতে পারে। সীমান্ত পার হওয়ার দিন আমরা সেভাবেই ঠিক করি।']
    ],
    typesTitle: 'প্রতিবেশী দেশগুলো থেকে মানুষ যে ধরনের ভ্রমণ চান',
    types: [
      ['মধুচন্দ্রিমা', 'একান্ত, ধীরেসুস্থে, আর সবচেয়ে ভালো ঘরগুলোতে থাকা।', 'honeymoon.html'],
      ['পরিবার', 'ছোট যাত্রা, শিশুদের জন্য করার মতো অনেক কিছু।', 'families.html'],
      ['স্কুলের দল', 'ভুটানের ইতিহাস, বৌদ্ধধর্ম, বন আর মোট জাতীয় সুখ (GNH) নিয়ে শিক্ষাসফর, পুরো সময় শিক্ষার্থীদের যত্নসহ।', ''],
      ['অফিসের দল', 'পারো ও থিম্পুতে অফসাইট আর ইনসেনটিভ ট্রিপ: মিটিং রুম, টিমের কাজ আর একদিন বেড়ানো।', ''],
      ['তীর্থযাত্রা', 'তাকসাং, কুর্জে আর গুরু রিনপোচের অন্যান্য পবিত্র স্থানে, আচার-অনুষ্ঠান জানা গাইডের সঙ্গে।', 'pilgrimage.html'],
      ['লম্বা সপ্তাহান্ত', 'শিলিগুড়ি বা কলকাতা থেকে চার-পাঁচ দিন: ফুন্টশোলিং, থিম্পু আর পারো।', '']
    ],
    moneyTitle: 'টাকাপয়সা',
    money: [
      'ভুটানি এনগুলট্রাম ভারতীয় রুপির সমান, আর রুপি প্রায় সব জায়গায় চলে, যদিও কিছু দোকান বড় নোট নেয় না।',
      'বড় হোটেল আর দোকানে কার্ড চলে; গ্রাম, বাজার আর বখশিশের জন্য নগদ রাখুন।'
    ],
    rupeesYes: 'ভারতীয় পর্যটকেরা ভ্রমণের দাম রুপিতে দিতে পারেন।', rupeesNo: 'ভ্রমণের দাম আমরা মার্কিন ডলারে নিই।',
    langsLabel: 'আমাদের গাইডেরা যে ভাষায় কথা বলেন:',
    faqTitle: 'আপনার প্রশ্ন',
    faq: [
      ['ছোট সফরের জন্য সবচেয়ে ভালো সময় কখন?', 'অক্টোবর থেকে এপ্রিল আকাশ পরিষ্কার আর শুকনো থাকে। দুর্গাপূজা, দিওয়ালি আর শীতের ছুটিতে সবচেয়ে ভিড় হয়, তাই আগে বুক করুন।'],
      ['নিরামিষ খাবার পাওয়া যায়?', 'হ্যাঁ। প্রতিটি হোটেলে নিরামিষ রান্না হয়, আর অনেক জায়গায় ভুটানি খাবারের পাশাপাশি ভারতীয় খাবারও পাওয়া যায়।'],
      ['আমার ফোন চলবে?', 'সীমান্তের কাছে, কখনো কখনো তার পরেও রোমিংয়ে ফোন চলে। বি-মোবাইল বা তাশিসেলের লোকাল সিম সস্তা আর সহজেই কেনা যায়।'],
      ['গাইড কি লাগবেই?', 'আমাদের প্রতিটি ভ্রমণে লাইসেন্সধারী গাইড, চালক আর গাড়ি থাকে। প্রতিবেশী দেশের পর্যটকদের জন্য গাইডের নিয়ম সময়ে সময়ে বদলেছে; বর্তমান নিয়ম আমরা আপনার হয়ে মেনে চলি।']
    ],
    ctaTitle: 'আমাদের সঙ্গে ভ্রমণের পরিকল্পনা করুন', ctaText: 'আপনার তারিখ আর কোথা থেকে আসছেন জানান। আমরা একটি পরিকল্পনা আর একটি দাম পাঠাব।',
    notes: ['ফি ও প্রবেশের নিয়ম ভুটানের রাজকীয় সরকার ঠিক করে এবং বদলাতে পারে। বাংলাদেশি পর্যটকদের জন্য US$১৫ ফি ২০২৭ সাল পর্যন্ত চলার কথা। আমরা সবসময় আপনার তারিখে চালু থাকা ফি-ই জানাই।']
  }
];
