/* =============================================================================
   Pages for different kinds of traveller. tools/build.mjs makes one page from
   each entry: <id>.html. After a change run: node tools/build.mjs
   how/extra/know text may contain simple HTML (links, <strong>).
   journeys: ids from assets/js/data/trips.js.
   ========================================================================== */
export default [
  {
    id: 'honeymoon',
    short: 'Honeymoons',
    kicker: 'Honeymoons in Bhutan',
    who: 'couples on honeymoon',
    title: 'Honeymoons in Bhutan',
    description: 'A private honeymoon in Bhutan: your own guide and car, quiet valleys, hot stone baths for two and the hotels to match. Planned from Paro, priced on request.',
    h1: 'Just the two of you, and a guide who knows when to step back.',
    lead: 'Every trip with us is private, so a honeymoon is simply a trip planned around the two of you: the pace, the hotels, the views and the evenings.',
    photo: 'punakhaJacaranda',
    alt: 'Punakha Dzong behind flowering trees beside the river',
    how: [
      ['Your own car and guide', 'No group, no fixed timetable. Start late, stop when you want, and keep the evenings to yourselves.'],
      ['Hotels for two', 'From small heritage hotels to the luxury lodges. We suggest the best room we can find in each valley, and say plainly what each costs.'],
      ['Hot stone baths', 'A <em>dotsho</em>: a wooden tub of river water heated with fire-hot stones and herbs, at a farmhouse or your hotel. Book one for two.'],
      ['Picnics and private dinners', 'Lunch above the Punakha valley, dinner by a fire in Bumthang, breakfast with a view of Tiger’s Nest.'],
      ['A blessing', 'Couples often ask for a blessing at a temple. Chimi Lhakhang in Punakha, the temple of the Divine Madman, is the best known; your guide will show you what to do.'],
      ['Time to do nothing', 'We leave free afternoons in the plan. Bhutan is good at quiet.']
    ],
    extra: {
      title: 'When to come',
      text: 'Spring and autumn are the most popular. Winter is clear, quiet and good value, and the warm Punakha valley is lovely in February.',
      items: [
        ['March to May.', 'Rhododendrons on the passes, jacarandas in Punakha, warm days.'],
        ['October and November.', 'Clear skies and the Himalaya on view. The busiest months: book early.'],
        ['December to February.', 'Cold nights, sunny days, few visitors, and the cranes in Phobjikha.'],
        ['June to August.', 'The monsoon: green, wet and empty. Fine if you don’t mind rain.']
      ]
    },
    journeys: ['heart', 'cranes', 'lodges'],
    know: [
      ['Can we change the itinerary?', 'Yes. The itineraries are starting points: add days in Punakha, drop the long drives, or end with two nights somewhere special.'],
      ['How far ahead should we book?', 'Six months for spring and autumn, when the best rooms go first. Three months is usually enough in winter and summer.'],
      ['Is Bhutan expensive for a honeymoon?', 'The government’s daily fee is US$100 per person per night, on top of the trip itself. <a href="is-bhutan-worth-it.html">What you get for it</a>.'],
      ['Can we combine Bhutan with somewhere else?', 'Yes. Flights to Paro connect through Delhi, Kolkata, Kathmandu, Bangkok and Singapore, so Bhutan pairs well with India, Nepal, Thailand or the Maldives.']
    ]
  },
  {
    id: 'families',
    short: 'Families',
    kicker: 'Bhutan with children',
    who: 'families travelling with children',
    title: 'Bhutan with children',
    description: 'Family trips to Bhutan: short drives, farmhouse cooking, archery, easy walks and a guide who is good with children. Children aged 6 to 11 pay half the daily fee and under-6s pay nothing.',
    h1: 'Bhutan with children is easier than you’d think.',
    lead: 'Short drives, plenty to do with your hands, people who love children, and the daily fee is half price for 6 to 11 year olds and free for under-6s.',
    photo: 'springFarm',
    alt: 'A farmhouse on a hillside among blossoming trees',
    how: [
      ['Short drives', 'We keep most drives under three hours and stop often. Mountain roads wind, so bring travel-sickness remedies if your children need them.'],
      ['Things to do, not just see', 'Try a bamboo bow at an archery range, cook momos at a farmhouse, spin prayer wheels, and meet the takin, the national animal.'],
      ['Easy walks', 'Tiger’s Nest is possible for most children over about eight; ponies can carry younger ones part of the way. Valley walks for everyone.'],
      ['Family rooms', 'We find hotels with connecting or family rooms, and say if a farmstay suits your children’s ages.'],
      ['Food children eat', 'Bhutanese food is famously spicy, but every hotel cooks rice, noodles, eggs and vegetables without chilli on request.'],
      ['Half-price fees', 'Children aged 6 to 11 pay US$50 a night instead of US$100, and under-6s pay nothing.<sup><a href="#fn-1" aria-label="Footnote 1">1</a></sup>']
    ],
    journeys: ['heart', 'haa', 'slow'],
    tripsText: 'These have the shortest drives. We usually shorten the days further for younger children.',
    know: [
      ['Is the altitude a problem for children?', 'Paro and Thimphu are at about 2,200 to 2,400 m, which most children manage well after a slow first day. Ask your doctor before you travel, especially for babies, and tell us of any health conditions.'],
      ['Do you have child seats?', 'Tell us the ages and weights of your children when you ask for a quote, and we’ll tell you what we can provide; some families bring their own.'],
      ['What about nappies and baby food?', 'You can buy the basics in Paro and Thimphu, but bring anything specific with you, especially for the east.'],
      ['How do the fees work for Indian families?', 'Indian visitors pay a daily fee of Nu 1,200 a night. Ask us about the rate for your children’s ages. <a href="regional.html">Travelling from India</a>.']
    ],
    notes: ['Fees are set by the Royal Government of Bhutan and can change. The US$100 rate is set until the end of 2029. We always quote the rate in force for your dates.']
  },
  {
    id: 'solo-women',
    short: 'Solo women',
    kicker: 'Solo women travellers',
    who: 'women travelling on their own',
    title: 'Bhutan for women travelling solo',
    description: 'Travelling to Bhutan alone as a woman: what it’s like, how a private trip works on your own, safety, dress and what to ask us. From a tour company in Paro.',
    h1: 'On your own, but never stuck.',
    lead: 'Bhutan is one of the easiest countries in Asia to travel alone, and every visitor has a licensed guide anyway. Here is what a solo trip with us looks like.',
    photo: 'monkBench',
    alt: 'A monk in red robes sitting on a bench above misty green hills',
    how: [
      ['A private trip for one', 'Your own guide and driver for the whole trip, and a plan built around what you want to do. You never wait for a group.'],
      ['A woman guide, if you prefer', 'Tell us. We’ll say honestly whether we can arrange one for your dates.'],
      ['Your own room', 'We book single rooms, and tell you in the quote what the single supplement is at each hotel.'],
      ['Time on your own', 'Your guide doesn’t have to be at your side every minute. Wander Paro or Thimphu town on your own in the evenings, as many women do.'],
      ['Meet people', 'Cook at a farmhouse, spend a morning with nuns, watch an archery match. Solo travellers often get the warmest welcome.'],
      ['Someone to call', 'Your guide and our office in Paro are a phone call away the whole trip.']
    ],
    journeys: ['heart', 'wellness', 'tbt'],
    know: [
      ['Is Bhutan safe for a woman travelling alone?', 'Bhutan has very little crime and people are courteous and reserved. Use the same common sense as anywhere: the main risks are the roads and the altitude, not people.'],
      ['What should I wear?', 'Long sleeves and a long skirt or trousers for dzongs and temples, and layers, because it is cool in the evenings all year. Nothing more is expected.'],
      ['Is it more expensive alone?', 'Some costs are shared on a group trip and aren’t on yours: the car and guide, and the single room supplement. We show each in your quote.'],
      ['Can I join other travellers?', 'We only run private trips. If you’d like company, bring a friend: the car and guide are shared, so the cost per person drops.']
    ]
  },
  {
    id: 'slow-travel',
    short: 'Easy pace',
    kicker: 'Slow travel and older travellers',
    who: 'older travellers and anyone who prefers an easy pace',
    title: 'Bhutan at an easy pace',
    description: 'Bhutan for older travellers and anyone who prefers to go slowly: short drives, fewer hotel changes, Tiger’s Nest by pony, hot stone baths and good hotels.',
    h1: 'Fewer places, more time in each.',
    lead: 'For older travellers, or anyone who would rather see less and enjoy it more: short drives, two or three nights in each place, and days that start when you’re ready.',
    photo: 'valleyChencho',
    alt: 'A broad Bhutanese valley with villages and snow-capped peaks beyond',
    howTitle: 'How we plan an easy-paced trip',
    how: [
      ['Short drives', 'Bhutan’s roads are slow and winding. We keep driving days short and break the long ones.'],
      ['Fewer hotel changes', 'Two or three nights in each place, so you unpack once or twice, not every day.'],
      ['Tiger’s Nest, your way', 'Ponies can carry you the first half of the way up, to the cafeteria with a view of the monastery. You decide whether to go on.'],
      ['Lower first', 'We start in the Paro and Punakha valleys and keep you below about 3,100 m unless you want to go higher.'],
      ['Comfortable hotels', 'Rooms on the ground floor or with lifts where there are any, and hotels close to what you’ve come to see.'],
      ['A guide who adjusts', 'Your guide changes the day as you go: a rest in the afternoon, a shorter walk, or more time where you’re happy.']
    ],
    journeys: ['slow', 'haa', 'wellness'],
    know: [
      ['Is the altitude a concern?', 'Paro and Thimphu are at 2,200 to 2,400 m, and the passes on the road east reach about 3,400 m. Talk to your doctor before you book, especially about heart or lung conditions, and tell us so we can plan around it.'],
      ['What if I feel unwell?', 'Your guide will get you to a doctor. There are hospitals in Paro and Thimphu and in every district. Make sure your travel insurance covers you, including evacuation.'],
      ['How much walking is there?', 'As little as you like. Dzongs and temples have steps and uneven courtyards, so good shoes matter more than fitness.'],
      ['Can we bring our own medicines?', 'Yes, bring enough for the trip in their original packaging, with a copy of your prescription.']
    ]
  },
  {
    id: 'pilgrimage',
    short: 'Pilgrimage',
    kicker: 'Buddhist pilgrimage',
    who: 'Buddhist pilgrims',
    title: 'A Buddhist pilgrimage in Bhutan',
    description: 'A Buddhist pilgrimage in Bhutan to the places of Guru Rinpoche: Taktsang, Kurjey Lhakhang, Kyichu Lhakhang and more, with a guide who knows the stories and the rituals.',
    h1: 'In the footsteps of Guru Rinpoche.',
    lead: 'Bhutan is a Vajrayana Buddhist country, and many of its holiest places are linked to Guru Rinpoche, who brought Buddhism here in the 8th century. We plan pilgrimages around them, with time for prayer, offerings and the stories behind each place.',
    photo: 'tigerHero',
    alt: 'Taktsang, the Tiger’s Nest monastery, on a sheer cliff above a forested valley',
    how: [
      ['Time at each place', 'Not a quick look: time to make offerings, light butter lamps, do kora (walk around the temple clockwise) and sit.'],
      ['A guide who knows the rituals', 'Your guide explains what each place means, how to make offerings, and what is and isn’t allowed.'],
      ['Blessings and pujas', 'We can ask monks to perform a puja or give a blessing at some temples. Tell us what you would like and we’ll say what is possible.'],
      ['Festival days', 'Tshechus fall on the tenth day of a lunar month, Guru Rinpoche’s day. Plan around one and see the dances that tell his story. <a href="festivals.html">Festival dates</a>.'],
      ['For groups', 'We plan pilgrimages for families, monasteries and Dharma groups from India, Bangladesh and further afield. <a href="regional.html">Travelling from India or Bangladesh</a>.'],
      ['Respectful hotels', 'Vegetarian meals on request, and quiet hotels close to the temples.']
    ],
    extra: {
      title: 'Places of Guru Rinpoche',
      text: 'The best known are in the west and in Bumthang. Some, like Singye Dzong, are a trek away.',
      items: [
        ['Taktsang, Paro.', 'The Tiger’s Nest: where Guru Rinpoche is said to have flown on the back of a tigress and meditated in a cave on the cliff.'],
        ['Kyichu Lhakhang, Paro.', 'One of the oldest temples in Bhutan, from the 7th century, which Guru Rinpoche is said to have visited.'],
        ['Kurjey Lhakhang, Bumthang.', 'The rock where Guru Rinpoche left the imprint of his body while meditating.'],
        ['Mebartsho, Bumthang.', 'The Burning Lake, where the treasure revealer Pema Lingpa found sacred texts hidden by Guru Rinpoche.'],
        ['Nabji, Trongsa.', 'Where Guru Rinpoche is said to have made peace between two warring kings; on an easy village trek.'],
        ['Gom Kora, Trashigang.', 'A temple by the river in the far east where Guru Rinpoche meditated and subdued a demon.'],
        ['Singye Dzong, Lhuentse.', 'One of the most sacred meditation places of all, reached only on a trek of several days.']
      ]
    },
    journeys: ['traverse', 'festival', 'heart'],
    tripsText: 'Each is a starting point; we add time at each temple and the places you most want to visit.',
    know: [
      ['What should we wear?', 'Long sleeves, long trousers or skirt, and no hats or shoes inside temples. Bhutanese wear a ceremonial scarf, a kabney or rachu, at dzongs; visitors don’t have to.'],
      ['Can we take photos inside temples?', 'No. Photos are not allowed inside temples and shrine rooms, though usually fine in courtyards.'],
      ['Can we bring offerings?', 'Yes. Your guide will help you buy butter lamps, incense or a khadar (white scarf), and show you how to offer them.'],
      ['Are there vegetarian meals?', 'Yes. Many Bhutanese avoid meat on holy days and every hotel cooks vegetarian food.']
    ]
  },
  {
    id: 'luxury',
    short: 'Luxury',
    kicker: 'Luxury travel in Bhutan',
    who: 'travellers who want luxury lodges and private service',
    title: 'Luxury trips in Bhutan',
    description: 'A luxury trip in Bhutan: the Aman, COMO and Six Senses lodges and the best independent hotels, private guides, picnics, domestic flights and helicopter transfers on request.',
    h1: 'The best room in every valley.',
    lead: 'Bhutan has some of the finest small lodges in Asia, a few in each valley. We plan the route between them, with a private guide and driver throughout, and handle everything else.',
    photo: 'snowPeaksDzong',
    alt: 'A dzong and village beneath snow-capped Himalayan peaks',
    how: [
      ['The lodges', 'Aman, COMO and Six Senses each have lodges in some or all of Paro, Thimphu, Punakha, Gangtey and Bumthang, and there are excellent independent hotels too. Tell us which you prefer.'],
      ['Private everything', 'Your own guide and driver throughout, with a comfortable car, and private picnics, dinners and visits arranged around you.'],
      ['Less driving', 'Domestic flights between Paro and Bumthang save two long days on the road when they run, and helicopter charters can be arranged, weather permitting.'],
      ['Experiences arranged', 'A private puja, an archery lesson, a cooking session with a farming family, a night at a farmhouse. Ask us.'],
      ['A clear quote', 'Lodge prices in Bhutan vary a lot by season. We price the lodges you want for your dates and show each one.'],
      ['Festivals in comfort', 'Seats arranged with your guide and the best lodge near the festival, booked early.']
    ],
    journeys: ['lodges', 'traverse', 'heart'],
    know: [
      ['How far ahead should we book?', 'The lodges are small. For spring, autumn and the big festivals, book six to nine months ahead.'],
      ['Can we do a lodge circuit in a week?', 'Paro, Thimphu and Punakha fit in a week. Add Gangtey and Bumthang for ten days or more, ideally with the domestic flight.'],
      ['Do you include the daily fee?', 'Yes. The US$100 per person per night Sustainable Development Fee is in every quote, itemised.'],
      ['Can you arrange a helicopter?', 'We can ask for a charter for your dates. Flights depend on the weather and availability, and are priced separately.']
    ]
  }
];
