/* =============================================================================
   Nature Tours and Travels Paro: trips
   Kinds of trip and the sample itineraries (home, Trips and Plan pages).
   ========================================================================== */
window.AC = window.AC || {};

(function (AC) {
  'use strict';

  /* ---------------------------------------------------------------------------
     Itineraries. `months` = how good each month is, Jan→Dec
     (0 avoid, 1 good, 2 best). `plan` = [title, description, overnight]
     ------------------------------------------------------------------------ */
  AC.STYLES = {
    culture:  { label: 'Sightseeing', short: 'Sightseeing', photo: 'dzongWall',   blurb: 'Dzongs, temples, towns and valleys' },
    festival: { label: 'Festivals',   short: 'Festivals',   photo: 'maskDancer',  blurb: 'Plan the trip around a tshechu' },
    trek:     { label: 'Trekking',    short: 'Treks',       photo: 'trekRidge',   blurb: 'Camping treks with a cook and pack horses' },
    slow:     { label: 'Easy pace',   short: 'Easy pace',   photo: 'monkBench',   blurb: 'Short drives, farm stays, hot stone baths' },
    mixed:    { label: 'A mix',       short: 'Mixed',       photo: 'flagsWheels', blurb: 'Some sightseeing, some walking' },
    special:  { label: 'Special interest', short: 'Special interest', photo: 'archer', blurb: 'Birds, textiles, the lodge circuit' }
  };

  AC.JOURNEYS = [
    {
      id: 'heart', name: 'Paro, Thimphu and Punakha',
      tagline: 'The usual first trip: the Paro valley, the capital and the warm Punakha valley.',
      style: 'culture', days: 7, photo: 'punakhaKlavins',
      alt: 'Punakha Dzong beside a river beneath forested hills',
      route: ['Paro', 'Thimphu', 'Dochula', 'Punakha'],
      maxAlt: 3120, level: 2, levelLabel: 'Easy',
      months: [1, 1, 2, 2, 2, 1, 1, 1, 2, 2, 2, 1],
      idealFor: 'A first visit',
      highlights: ['Tiger’s Nest', 'Punakha Dzong', 'The chortens on Dochula'],
      plan: [
        ['Arrive in Paro, drive to Thimphu', 'Your guide meets you at the airport. About an hour’s drive along the river to Thimphu, then Buddha Dordenma in the late afternoon.', 'Thimphu'],
        ['Thimphu', 'The Memorial Chorten, the school of traditional arts, the takin enclosure, and Tashichho Dzong, which visitors can see after office hours.', 'Thimphu'],
        ['Over Dochula to Punakha', 'A stop at the 108 chortens on the pass (3,100 m), then down to Punakha at 1,250 m and a walk through the rice fields to Chimi Lhakhang.', 'Punakha'],
        ['Punakha', 'Punakha Dzong, the long suspension bridge, and a walk up to Khamsum Yulley Chorten for the view up the valley.', 'Punakha'],
        ['Back to Paro', 'About 4 hours on the road. Kyichu Lhakhang, one of the oldest temples in Bhutan, then Rinpung Dzong and dinner at a farmhouse.', 'Paro'],
        ['Tiger’s Nest', '2 to 3 hours up to Taktsang and about 2 down, with lunch at the cafeteria on the way. A hot stone bath in the evening if you want one.', 'Paro'],
        ['Fly out', 'Your guide takes you to the airport.', null]
      ]
    },
    {
      id: 'cranes', name: 'Western Bhutan and Phobjikha',
      tagline: 'The first-trip route plus two nights in the Phobjikha valley. Best from November to February, when the cranes are there.',
      style: 'culture', days: 9, photo: 'phobjikhaKaushik',
      alt: 'Farmhouses in the wide, golden Phobjikha valley under a blue sky',
      route: ['Paro', 'Thimphu', 'Punakha', 'Phobjikha'],
      maxAlt: 3120, level: 2, levelLabel: 'Easy',
      months: [2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2],
      idealFor: 'Birdwatchers, walkers and photographers',
      highlights: ['Black-necked cranes, November to February', 'The Gangtey nature trail', 'Tiger’s Nest'],
      plan: [
        ['Arrive in Paro, drive to Thimphu', 'Airport pickup and the drive to Thimphu. Buddha Dordenma in the evening.', 'Thimphu'],
        ['Thimphu', 'The Memorial Chorten, the arts school, the takin enclosure and, at weekends, the farmers’ market.', 'Thimphu'],
        ['Over Dochula to Punakha', 'The chortens on the pass, then down to Punakha and Chimi Lhakhang.', 'Punakha'],
        ['Punakha Dzong, then on to Phobjikha', 'Punakha Dzong in the morning, then about 3 hours up to Phobjikha at 2,900 m.', 'Phobjikha'],
        ['Phobjikha', 'Gangtey Goenpa, the crane centre, and the Gangtey nature trail: 1 to 2 hours through pine forest and across the valley floor.', 'Phobjikha'],
        ['Back to Punakha', 'An easier day. Rafting on the Mo Chhu if the river is right, or a picnic by the water.', 'Punakha'],
        ['Punakha to Paro', 'Over Dochula again. Kyichu Lhakhang and dinner at a farmhouse.', 'Paro'],
        ['Tiger’s Nest', 'The walk up to Taktsang, then a hot stone bath.', 'Paro'],
        ['Fly out', 'Drive to the airport.', null]
      ]
    },
    {
      id: 'traverse', name: 'Paro to Bumthang',
      tagline: 'Across the middle of Bhutan to the old temples of Bumthang, over three passes above 3,000 m.',
      style: 'culture', days: 12, photo: 'valleyChencho',
      alt: 'A broad Bhutanese valley with villages and snow-capped peaks beyond',
      route: ['Paro', 'Thimphu', 'Punakha', 'Phobjikha', 'Trongsa', 'Bumthang'],
      maxAlt: 3425, level: 3, levelLabel: 'Moderate',
      months: [0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1],
      idealFor: 'A longer first trip, or a second visit',
      highlights: ['Trongsa Dzong', 'Jambay Lhakhang and Kurjey Lhakhang', 'Pele La and Yotong La'],
      plan: [
        ['Arrive in Paro, drive to Thimphu', 'Airport pickup and an easy first afternoon in the capital.', 'Thimphu'],
        ['Thimphu', 'Buddha Dordenma, the arts school, the takin enclosure and Tashichho Dzong.', 'Thimphu'],
        ['Over Dochula to Punakha', 'The chortens on Dochula, then Punakha Dzong, where the two rivers meet.', 'Punakha'],
        ['Punakha to Phobjikha', 'Up to the Phobjikha valley and Gangtey Goenpa.', 'Phobjikha'],
        ['Over Pele La to Trongsa', 'Over Pele La (3,420 m), with a stop at Chendebji Chorten, to Trongsa and its dzong.', 'Trongsa'],
        ['Trongsa to Bumthang', 'The tower museum above Trongsa, then over Yotong La (3,425 m) and through Chumey, where yathra wool is woven.', 'Bumthang'],
        ['Bumthang', 'Jambay Lhakhang from the 7th century, Kurjey Lhakhang and Jakar Dzong.', 'Bumthang'],
        ['Tang valley', 'Mebar Tsho, the Burning Lake, and the Ogyen Choling manor museum.', 'Bumthang'],
        ['Fly back to Paro', 'About 30 minutes on the domestic flight when it’s running. When it isn’t, we drive back over two days.', 'Paro'],
        ['Paro', 'Kyichu Lhakhang, Rinpung Dzong and dinner at a farmhouse.', 'Paro'],
        ['Tiger’s Nest', 'The walk up to Taktsang.', 'Paro'],
        ['Fly out', 'Drive to the airport.', null]
      ]
    },
    {
      id: 'festival', name: 'Paro Tshechu',
      tagline: 'Built around the Paro festival in spring. We run the same trip for the Thimphu festival in autumn.',
      style: 'festival', days: 8, photo: 'tshechuDzong',
      alt: 'Crowds gathered in a dzong courtyard for a tshechu festival',
      route: ['Paro', 'Thimphu', 'Punakha'],
      maxAlt: 3120, level: 2, levelLabel: 'Easy',
      months: [0, 1, 2, 2, 0, 0, 0, 0, 2, 2, 1, 1],
      idealFor: 'Photographers, and anyone curious about Bhutanese Buddhism',
      highlights: ['Masked dances in the dzong courtyard', 'The thongdrel, shown at dawn on the last day', 'Tiger’s Nest'],
      plan: [
        ['Arrive in Paro, drive to Thimphu', 'Airport pickup. Buddha Dordenma in the evening.', 'Thimphu'],
        ['Thimphu', 'The Memorial Chorten, the arts school and the takin enclosure. Your guide explains what you’ll see at the festival and what to wear.', 'Thimphu'],
        ['Over Dochula to Punakha', 'Mountain views from the pass, then Chimi Lhakhang among the rice fields.', 'Punakha'],
        ['Punakha to Paro', 'Punakha Dzong in the morning, then the drive to Paro.', 'Paro'],
        ['Festival day', 'A day at Rinpung Dzong for the masked dances, with the atsara clowns working the crowd.', 'Paro'],
        ['Tiger’s Nest', 'A break from the festival to walk up to Taktsang.', 'Paro'],
        ['The thongdrel', 'Before sunrise on the last day a huge thangka is unrolled for a few hours. Then a last morning at the dances.', 'Paro'],
        ['Fly out', 'Drive to the airport.', null]
      ],
      note: 'Festival dates follow the lunar calendar and change every year. We fit the days around the dates in your year.'
    },
    {
      id: 'drukpath', name: 'Druk Path Trek',
      tagline: 'Five days walking the ridge between Paro and Thimphu, camping beside high lakes.',
      style: 'trek', days: 9, photo: 'trekRidge',
      alt: 'Trekkers on a high ridge strung with prayer flags',
      route: ['Paro', 'Jele Dzong', 'Jimilang Tsho', 'Simkota Tsho', 'Thimphu'],
      maxAlt: 4200, level: 4, levelLabel: 'Challenging',
      months: [0, 0, 1, 2, 2, 0, 0, 0, 1, 2, 2, 0],
      idealFor: 'Fit walkers who want a classic trek',
      highlights: ['Jimilang Tsho and Simkota Tsho', 'Rhododendron forest in spring', 'Jomolhari on a clear day'],
      plan: [
        ['Arrive in Paro', 'Airport pickup and a quiet first day to get used to the altitude.', 'Paro'],
        ['Acclimatisation walk', 'Up to Tiger’s Nest and back, which is good training for the days ahead.', 'Paro'],
        ['Trek to Jele Dzong (3,480 m)', 'Up through blue pine forest to a small dzong above the Paro valley. About 5 hours.', 'Camp'],
        ['To Jangchulakha (3,770 m)', 'Along the ridge through rhododendron forest, past yak herders’ camps. About 4 hours.', 'Camp'],
        ['To Jimilang Tsho (3,880 m)', 'A lake known for its big trout. On a clear day you can see Jichu Drake behind it. About 4 hours.', 'Camp'],
        ['To Simkota Tsho (4,110 m)', 'Past Janetso lake to a high, exposed camp by the water. About 4 hours.', 'Camp'],
        ['Over the top to Thimphu', 'Over the highest point, about 4,200 m, then down past Phajoding monastery to Thimphu. A long day.', 'Thimphu'],
        ['Thimphu', 'A rest day: Buddha Dordenma, the market and a hot stone bath.', 'Thimphu'],
        ['Fly out', 'Drive back to Paro for your flight.', null]
      ]
    },
    {
      id: 'jomolhari', name: 'Jomolhari Trek',
      tagline: 'Up the Paro valley to base camp under Jomolhari (7,326 m), then back over two passes above 4,500 m.',
      style: 'trek', days: 12, photo: 'trailHiker',
      alt: 'A trekker walking a forest trail in warm evening light',
      route: ['Paro', 'Jangothang', 'Bonte La', 'Thimphu', 'Punakha'],
      maxAlt: 4890, level: 5, levelLabel: 'Strenuous',
      months: [0, 0, 0, 2, 2, 0, 0, 0, 1, 2, 1, 0],
      idealFor: 'Experienced trekkers',
      highlights: ['Base camp at Jangothang, 4,080 m', 'Bonte La, 4,890 m', 'Yaks, blue sheep and glacial lakes'],
      plan: [
        ['Arrive in Paro', 'Airport pickup and a rest day to adjust to the altitude.', 'Paro'],
        ['Tiger’s Nest', 'The walk up to Taktsang, as an acclimatisation day.', 'Paro'],
        ['Shana to Thangthangkha (3,610 m)', 'Up the Paro Chhu through oak and rhododendron forest.', 'Camp'],
        ['To Jangothang (4,080 m)', 'Past yak herders’ villages to base camp, right under Jomolhari.', 'Camp'],
        ['Rest day at base camp', 'Walk up to the Tshophu lakes or towards the glacier, or rest.', 'Camp'],
        ['Over Bonte La (4,890 m)', 'The highest pass of the trek, then down to Soi Yaksa.', 'Camp'],
        ['Over Takhung La (4,520 m)', 'Across high meadows to Thombu Shong.', 'Camp'],
        ['Down to Shana and Paro', 'The last descent and the drive back to Paro.', 'Paro'],
        ['Paro to Thimphu', 'An easy day in the capital.', 'Thimphu'],
        ['Over Dochula to Punakha', 'The chortens on the pass, then Punakha Dzong.', 'Punakha'],
        ['Punakha to Paro', 'Back to Paro for the last night.', 'Paro'],
        ['Fly out', 'Drive to the airport.', null]
      ]
    },
    {
      id: 'haa', name: 'Haa Valley',
      tagline: 'Over Chele La to the quiet valley west of Paro, with a night in a farmhouse.',
      style: 'slow', days: 5, photo: 'haaValley',
      alt: 'A farmhouse and river in a green Himalayan valley',
      route: ['Paro', 'Chele La', 'Haa'],
      maxAlt: 3988, level: 2, levelLabel: 'Easy',
      months: [0, 0, 1, 2, 2, 1, 2, 1, 2, 2, 1, 0],
      idealFor: 'A short trip, or an add-on to a longer one',
      highlights: ['Chele La, 3,988 m', 'A night in a farmhouse', 'The white and black temples'],
      plan: [
        ['Arrive in Paro', 'Airport pickup, Rinpung Dzong and Kyichu Lhakhang.', 'Paro'],
        ['Over Chele La to Haa', 'Over Chele La (3,988 m), one of the highest roads in Bhutan, and down to a farmhouse in Haa.', 'Farmhouse, Haa'],
        ['Haa valley', 'Lhakhang Karpo and Lhakhang Nagpo, a walk up to Juneydrak hermitage and lunch at the farmhouse. Back to Paro.', 'Paro'],
        ['Tiger’s Nest', 'The walk up to Taktsang, then a hot stone bath.', 'Paro'],
        ['Fly out', 'Drive to the airport.', null]
      ]
    },
    {
      id: 'slow', name: 'Western Bhutan, slowly',
      tagline: 'The same ground as a first trip, with shorter drives, later starts and more time at farmhouses and temples.',
      style: 'slow', days: 8, photo: 'monkBench',
      alt: 'A monk in red robes sitting quietly above forested mountains',
      route: ['Paro', 'Thimphu', 'Punakha'],
      maxAlt: 3120, level: 1, levelLabel: 'Gentle',
      months: [1, 1, 2, 2, 2, 1, 1, 1, 2, 2, 2, 1],
      idealFor: 'Anyone who doesn’t want to rush',
      highlights: ['Morning meditation with a monk', 'Cooking at a farmhouse', 'Hot stone baths'],
      plan: [
        ['Arrive in Paro, drive to Thimphu', 'Airport pickup. Butter lamps at the Memorial Chorten in the evening.', 'Thimphu'],
        ['Thimphu', 'A morning meditation session with a monk, then the arts school.', 'Thimphu'],
        ['To Punakha', 'A long stop at Dochula on the way down.', 'Punakha'],
        ['Punakha valley', 'A slow walk through the rice fields to Chimi Lhakhang and a picnic by the Mo Chhu.', 'Punakha'],
        ['Punakha to Paro', 'Back to Paro with the afternoon free.', 'Paro'],
        ['A farmhouse day', 'Cook lunch with a farming family, then a hot stone bath.', 'Paro'],
        ['Tiger’s Nest, slowly', 'Take as long as you like. Ponies can carry you the first half of the way up.', 'Paro'],
        ['Fly out', 'Drive to the airport.', null]
      ]
    },
    {
      id: 'tbt',
      name: 'The Trans Bhutan Trail',
      tagline: 'Walk the old road across Bhutan, a section at a time, with a car to meet you at the end of each day.',
      style: 'trek',
      camp: false,
      days: 13,
      photo: 'trekRidge',
      alt: 'Trekkers on a high ridge strung with prayer flags',
      route: ['Paro', 'Haa', 'Dochula', 'Punakha', 'Phobjikha', 'Pele La', 'Trongsa', 'Bumthang'],
      maxAlt: 3988, level: 3, levelLabel: 'Moderate',
      months: [0, 0, 2, 2, 1, 0, 0, 0, 1, 2, 2, 1],
      idealFor: 'Walkers who want to see the country on foot, without camping',
      highlights: ['Walking down from Dochula to Punakha', 'Pele La to Chendebji', 'The trail into Trongsa'],
      plan: [
        ['Arrive in Paro', 'Your guide meets you at the airport. A gentle afternoon to get used to the altitude.', 'Paro'],
        ['Tiger’s Nest', 'The classic first walk, and good training: 2 to 3 hours up and about 2 down.', 'Paro'],
        ['Over Chele La to Haa', 'The trail starts in the Haa valley. Drive over the highest road pass in Bhutan, 3,988 m, then walk the first stretch along the valley.', 'Haa'],
        ['Haa to Thimphu', 'A morning walk in the Haa valley, then the drive to the capital.', 'Thimphu'],
        ['Dochula to Punakha', 'From the 108 chortens on the pass, the trail drops through forest and villages to the warm Punakha valley.', 'Punakha'],
        ['Punakha', 'Punakha Dzong, the long suspension bridge, and a short walk to Chimi Lhakhang.', 'Punakha'],
        ['To Phobjikha', 'Drive up to the wide glacial valley and walk the Gangtey nature trail across it.', 'Phobjikha'],
        ['Pele La to Chendebji', 'A long, beautiful day: from the meadows of the pass down through dwarf bamboo and old villages to the chorten at Chendebji.', 'Trongsa'],
        ['Into Trongsa', 'The trail drops to the river, crosses on a cantilever bridge and climbs up to Trongsa Dzong, the way travellers arrived for centuries.', 'Trongsa'],
        ['Over Yotong La to Bumthang', 'Drive over the pass to the valleys with the oldest temples in Bhutan.', 'Bumthang'],
        ['Toward the Burning Lake', 'A walk on the trail through the Tang valley to Mebartsho, the Burning Lake.', 'Bumthang'],
        ['Fly to Paro', 'A short domestic flight back west when it runs; otherwise we drive back over two days.', 'Paro'],
        ['Fly out', 'Your guide takes you to the airport.', null]
      ],
      note: 'The trail was the main route across Bhutan for centuries, until the road was built in the 1960s. It was restored and reopened in 2022. You sleep in hotels and farmstays, and the car carries your bags. We choose the sections to suit your pace and the season.'
    },
    {
      id: 'wellness',
      name: 'Slow days and hot stone baths',
      tagline: 'Meditation with monks, forest walks, an astrologer’s reading and a hot stone bath most evenings.',
      style: 'slow',
      days: 8,
      photo: 'youngMonks',
      alt: 'Two young monks in red robes sitting in a sunlit doorway',
      route: ['Paro', 'Punakha', 'Thimphu'],
      maxAlt: 3120, level: 1, levelLabel: 'Gentle',
      months: [1, 1, 2, 2, 2, 1, 1, 1, 2, 2, 2, 1],
      idealFor: 'Anyone who wants to rest as much as see',
      highlights: ['Morning meditation at a monastery', 'A reading with a Bhutanese astrologer', 'Hot stone baths'],
      plan: [
        ['Arrive in Paro', 'Airport pickup, a slow afternoon, and a hot stone bath at a farmhouse in the evening.', 'Paro'],
        ['Meditation and a forest walk', 'Morning prayers and a simple meditation with a monk, then an unhurried walk through pine forest above the valley.', 'Paro'],
        ['Tiger’s Nest, slowly', 'Take all day if you like, with lunch at the cafeteria halfway. Ponies can carry you the first half of the way up.', 'Paro'],
        ['Over Dochula to Punakha', 'Butter lamps at a temple on the way, then down to the warm Punakha valley.', 'Punakha'],
        ['Punakha', 'A reading with a tsip, a traditional astrologer, a walk through the rice fields, and another hot stone bath.', 'Punakha'],
        ['Back over the pass to Thimphu', 'A forest walk in the Royal Botanical Park at Lamperi on the way.', 'Thimphu'],
        ['Thimphu to Paro', 'A quiet morning at a nunnery above Thimphu, then a farmhouse dinner in Paro.', 'Paro'],
        ['Fly out', 'Drive to the airport.', null]
      ],
      note: 'Nothing here is a spa programme: it is the Bhutanese way of doing these things, in temples, farmhouses and forests. We plan short drives and late starts.'
    },
    {
      id: 'birding',
      name: 'Birds of the western valleys',
      tagline: 'Pheasants on Chele La at dawn, the rare white-bellied heron on the Mo Chhu, and the black-necked cranes in Phobjikha.',
      style: 'special',
      days: 9,
      photo: 'phobjikhaFarm',
      alt: 'Farmhouses at the edge of a golden field in the Phobjikha valley',
      route: ['Paro', 'Chele La', 'Thimphu', 'Punakha', 'Phobjikha'],
      maxAlt: 3988, level: 2, levelLabel: 'Easy',
      months: [2, 2, 2, 2, 1, 0, 0, 0, 0, 1, 2, 2],
      idealFor: 'Birdwatchers and nature photographers',
      highlights: ['Monals and blood pheasants on Chele La', 'The white-bellied heron', 'Black-necked cranes (November to February)'],
      plan: [
        ['Arrive in Paro', 'Your guide meets you at the airport. The river below Paro in the afternoon, where ibisbills spend the winter.', 'Paro'],
        ['Chele La at dawn', 'Up to the pass before sunrise, when the pheasants and monals feed beside the road. Back down through forest.', 'Paro'],
        ['To Thimphu', 'Forest birding on the way and in the hills above the capital.', 'Thimphu'],
        ['Over Dochula to Punakha', 'The mixed forest on the pass in the morning, then down to the warm valley.', 'Punakha'],
        ['The Mo Chhu', 'Along the river looking for the white-bellied heron, one of the rarest birds in the world, and up into the edge of Jigme Dorji National Park.', 'Punakha'],
        ['To Phobjikha', 'The drive up through forest to the crane valley.', 'Phobjikha'],
        ['Phobjikha', 'Cranes on the valley floor at first light (in winter), the crane centre, and the nature trail.', 'Phobjikha'],
        ['Back to Paro', 'A long drive back west, with stops for birds on the way.', 'Paro'],
        ['Fly out', 'Your guide takes you to the airport.', null]
      ],
      note: 'Bhutan has more than 700 recorded bird species. Tell us what you most want to see and we’ll plan around it; with four more days we can go south to Zhemgang for hornbills.'
    },
    {
      id: 'textiles',
      name: 'Weaving and textiles',
      tagline: 'From the textile museum in Thimphu to the wool weavers of Bumthang, with time at the loom yourself.',
      style: 'special',
      days: 9,
      photo: 'carvings',
      alt: 'Carved and painted woodwork on a dzong window',
      route: ['Paro', 'Thimphu', 'Punakha', 'Trongsa', 'Bumthang'],
      maxAlt: 3425, level: 2, levelLabel: 'Easy',
      months: [1, 1, 2, 2, 2, 1, 1, 1, 2, 2, 2, 1],
      idealFor: 'Weavers, designers and anyone who loves craft',
      highlights: ['The Royal Textile Academy', 'Yathra weavers in Chumey', 'A day at a backstrap loom'],
      plan: [
        ['Arrive in Paro, drive to Thimphu', 'Your guide meets you at the airport. The weekend market in the afternoon, if it’s on.', 'Thimphu'],
        ['Thimphu', 'The Royal Textile Academy and its museum, then the school of the thirteen traditional arts, where students learn weaving and embroidery.', 'Thimphu'],
        ['Weaving in Thimphu', 'A morning with a weaving family, learning how kira patterns are set up on the loom.', 'Thimphu'],
        ['Over Dochula to Punakha', 'The chortens on the pass, then Punakha Dzong.', 'Punakha'],
        ['To Trongsa', 'A long drive east over Pele La, past villages where women weave on their porches.', 'Trongsa'],
        ['Over Yotong La to Chumey', 'The Chumey valley is known for yathra, the thick, patterned wool cloth of Bumthang. Visit the weavers.', 'Bumthang'],
        ['Bumthang', 'Temples, and a day at the loom with a weaver if you want to try it yourself.', 'Bumthang'],
        ['Fly to Paro', 'A short domestic flight back west when it runs; otherwise two days’ drive.', 'Paro'],
        ['Fly out', 'Your guide takes you to the airport.', null]
      ],
      note: 'Bhutanese textiles are woven by hand, mostly by women at home. Buying directly from weavers is welcome; your guide will help with the language and with fair prices.'
    },
    {
      id: 'lodges',
      name: 'The lodge circuit',
      tagline: 'Paro, Thimphu, Punakha, Gangtey and Bumthang, staying at the small luxury lodges in each valley.',
      style: 'special',
      days: 10,
      photo: 'paroAerial',
      alt: 'A dzong above the green Paro valley, seen from the air',
      route: ['Paro', 'Thimphu', 'Punakha', 'Gangtey', 'Bumthang'],
      maxAlt: 3425, level: 2, levelLabel: 'Easy',
      months: [1, 1, 2, 2, 2, 1, 1, 1, 2, 2, 2, 1],
      idealFor: 'Travellers who want the best rooms in each valley',
      highlights: ['A lodge in every valley', 'Private dinners and picnics', 'A domestic flight home from Bumthang'],
      plan: [
        ['Arrive in Paro, drive to Thimphu', 'Your guide meets you at the airport and drives you to your lodge in the capital.', 'Thimphu'],
        ['Thimphu', 'The Memorial Chorten, the arts school and Tashichho Dzong, at your pace.', 'Thimphu'],
        ['Over Dochula to Punakha', 'A picnic on the pass, then the Punakha valley.', 'Punakha'],
        ['Punakha', 'Punakha Dzong, Khamsum Yulley Chorten, and an afternoon by the river.', 'Punakha'],
        ['To Gangtey', 'Up to the Phobjikha valley and a lodge looking over it.', 'Gangtey'],
        ['Gangtey', 'The nature trail across the valley, and the cranes in winter.', 'Gangtey'],
        ['Over the passes to Bumthang', 'A long, beautiful drive east over Pele La and Yotong La, with lunch in Trongsa.', 'Bumthang'],
        ['Bumthang', 'Jambay and Kurjey Lhakhang, and a walk between temples.', 'Bumthang'],
        ['Fly to Paro', 'The domestic flight west, and Tiger’s Nest the next morning or the same afternoon.', 'Paro'],
        ['Fly out', 'Your guide takes you to the airport.', null]
      ],
      note: 'Aman, COMO and Six Senses each have lodges in some or all of these valleys, and there are fine independent hotels too. Tell us which you prefer and we’ll quote for them; the domestic flight depends on the schedule and the weather.'
    }
  ];

  AC.INCLUDED = [
    'Your own licensed guide, driver and car',
    'Hotels and all meals',
    'Visa or entry permit, and the Sustainable Development Fee',
    'Entrance fees, permits and airport transfers'
  ];
  AC.TREK_EXTRA = 'Tents, a cook, a kitchen crew and pack animals';
})(window.AC);
