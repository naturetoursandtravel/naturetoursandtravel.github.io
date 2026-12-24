/* =============================================================================
   Nature Tours and Travels Paro: festivals
   The festival calendar (festivals.html) and one page per big festival.
   tools/build.mjs makes the festival pages from this file, so after a change
   run: node tools/build.mjs

   Dates are for 2027 and are provisional. Most festivals follow the lunar
   calendar; four published calendars agree on these dates, but the
   Department of Tourism hasn't published its 2027 list yet. Check them
   against the official list when it comes out.
   place: a key in data/geo.js (the 3D map).
   ========================================================================== */
window.AC = window.AC || {};

(function (AC) {
  'use strict';

  AC.FESTIVALS = {
    year: 2027,
    checked: 'December 2026',
    list: [
      { id: 'punakha-drubchen', name: 'Punakha Drubchen', venue: 'Punakha Dzong', place: 'punakha', start: '2027-02-13', end: '2027-02-15', page: true },
      { id: 'punakha-tshechu', name: 'Punakha Tshechu', venue: 'Punakha Dzong', place: 'punakha', start: '2027-02-16', end: '2027-02-18', see: 'punakha-drubchen' },
      { id: 'paro-tshechu', name: 'Paro Tshechu', venue: 'Rinpung Dzong, Paro', place: 'paro', start: '2027-03-18', end: '2027-03-22', page: true },
      { id: 'ura-yakchoe', name: 'Ura Yakchoe', venue: 'Ura Lhakhang, Bumthang', place: 'ura', start: '2027-04-18', end: '2027-04-22', page: true, tentative: true },
      { id: 'rhododendron', name: 'Rhododendron Festival', venue: 'Royal Botanical Park, Lamperi', place: 'dochula', start: '2027-04-22', end: '2027-04-23' },
      { id: 'nimalung', name: 'Nimalung Tshechu', venue: 'Nimalung Gonpa, Chumey, Bumthang', place: 'bumthang', start: '2027-06-12', end: '2027-06-14' },
      { id: 'kurjey', name: 'Kurjey Tshechu', venue: 'Kurjey Lhakhang, Bumthang', place: 'bumthang', start: '2027-06-14', end: '2027-06-14' },
      { id: 'thimphu-drubchen', name: 'Thimphu Drubchen', venue: 'Tashichho Dzong, Thimphu', place: 'thimphu', start: '2027-10-05', end: '2027-10-05', see: 'thimphu-tshechu' },
      { id: 'wangdue', name: 'Wangdue Tshechu', venue: 'Wangdue Phodrang', place: 'wangdue', start: '2027-10-08', end: '2027-10-10' },
      { id: 'thimphu-tshechu', name: 'Thimphu Tshechu', venue: 'Tashichho Dzong, Thimphu', place: 'thimphu', start: '2027-10-10', end: '2027-10-12', page: true },
      { id: 'gangtey', name: 'Gangtey Tshechu', venue: 'Gangtey Gonpa, Phobjikha', place: 'phobjikha', start: '2027-10-13', end: '2027-10-15' },
      { id: 'royal-highland', name: 'Royal Highland Festival', venue: 'Laya, Gasa', place: 'laya', start: '2027-10-23', end: '2027-10-24' },
      { id: 'jakar-tshechu', name: 'Jakar Tshechu', venue: 'Jakar Dzong, Bumthang', place: 'bumthang', start: '2027-11-06', end: '2027-11-09', page: true },
      { id: 'black-necked-crane-festival', name: 'Black-necked Crane Festival', venue: 'Gangtey Gonpa, Phobjikha', place: 'phobjikha', start: '2027-11-11', end: '2027-11-11', page: true, fixed: true },
      { id: 'jambay-lhakhang-drup', name: 'Jambay Lhakhang Drup', venue: 'Jambay Lhakhang, Bumthang', place: 'bumthang', start: '2027-11-14', end: '2027-11-17', page: true },
      { id: 'prakhar', name: 'Prakhar Duchhoed', venue: 'Prakhar Lhakhang, Chumey, Bumthang', place: 'bumthang', start: '2027-11-15', end: '2027-11-17' },
      { id: 'mongar', name: 'Mongar Tshechu', venue: 'Mongar Dzong', place: 'mongar', start: '2027-12-06', end: '2027-12-08' },
      { id: 'trashigang', name: 'Trashigang Tshechu', venue: 'Trashigang Dzong', place: 'trashigang', start: '2027-12-07', end: '2027-12-09' },
      { id: 'druk-wangyel-tshechu', name: 'Druk Wangyel Tshechu', venue: 'Dochula', place: 'dochula', start: '2027-12-13', end: '2027-12-13', page: true, fixed: true },
      { id: 'trongsa', name: 'Trongsa Tshechu', venue: 'Trongsa Dzong', place: 'trongsa', start: '2028-01-05', end: '2028-01-09' },
      { id: 'lhuentse', name: 'Lhuentse Tshechu', venue: 'Lhuentse Dzong', place: 'lhuentse', start: '2028-01-05', end: '2028-01-09' }
    ],

    /* The festival pages. journeys: itineraries in data/trips.js that fit. */
    pages: {
      'paro-tshechu': {
        title: 'Paro Tshechu',
        lead: 'Five days of masked dances at Rinpung Dzong, ending before sunrise on the last day, when a thangka of Guru Rinpoche the height of a building is unrolled down a wall above the crowd.',
        photo: 'tshechuDzong', alt: 'A crowd watching masked dances in a dzong courtyard at a tshechu',
        about: [
          'Paro Tshechu is one of the biggest festivals in Bhutan and the one most visitors plan around. It honours Guru Rinpoche, who brought Buddhism to Bhutan, and each dance tells part of a story about him, about death and rebirth, or about protecting the faith.',
          'The first day is in the dzong courtyard; after that the dances move to the festival ground just above the dzong. Families come from all over the valley in their best gho and kira, sit on the grass with picnics, and stay all day. Between dances the atsaras, masked clowns, tease the crowd and the visitors.',
          'On the last morning, long before the sun is up, monks hang the thongdrel, a huge appliqué thangka, on the wall of the festival ground. Seeing it is said to free you from rebirth in the lower realms. It is rolled up again before the sun touches it, so be there by about 4 am.'
        ],
        highlights: [
          ['The thongdrel at dawn', 'Last day, from about 3 am until sunrise. Wrap up warm: March mornings in Paro are close to freezing.'],
          ['The Black Hat dance', 'Dancers in wide hats and silk brocade spin in slow circles to drive away evil spirits.'],
          ['The atsaras', 'Clowns in red masks who keep the crowd laughing and hand out blessings with a wooden phallus.']
        ],
        tips: [
          'Paro fills up for the festival, and so do flights. Ask us at least six months ahead.',
          'Wear long sleeves and trousers or a long skirt, and no hat in the dzong. We can lend or help you buy a gho or kira, which people love to see.',
          'Photos are fine, but don’t step onto the dance ground or block the people behind you. Leave the flash off.',
          'Bring a cushion or a mat and something to eat: everyone else does.'
        ],
        journeys: ['festival', 'heart']
      },
      'thimphu-tshechu': {
        title: 'Thimphu Tshechu',
        lead: 'Three days of dances in the capital, after days of prayers at Tashichho Dzong. The crowd is the biggest of the year, and half of Thimphu takes the day off.',
        photo: 'maskRedGold', alt: 'Masked dancers in red and gold silk costumes at a festival',
        about: [
          'Thimphu Tshechu is held in front of Tashichho Dzong, the seat of government, in autumn. It comes at the end of several days of prayers and rituals, the Thimphu Drubchen, which are mostly held inside the dzong.',
          'The programme is like Paro’s: masked dances by monks and lay dancers, the atsaras, and a thongdrel shown at dawn on the last day. It is also a social event, with stalls, families in their finest clothes and plenty of people watching other people.',
          'October is one of the clearest months of the year, so it fits well with a trip east to Punakha and Phobjikha, where the black-necked cranes arrive at the end of the month.'
        ],
        highlights: [
          ['The crowd', 'The biggest festival crowd in Bhutan, and the best clothes. Bring a long lens and patience.'],
          ['The thongdrel', 'Unrolled before dawn on the last day and taken down as the sun comes up.'],
          ['Autumn weather', 'Clear skies and warm days, with cold nights from late October.']
        ],
        tips: [
          'Hotels in Thimphu sell out for the festival. Ask us six months ahead or more.',
          'The same dress code as any dzong: long sleeves, long trousers or skirt, no hat.',
          'One day at the festival is plenty for most people; we use the other days to see the city and the valleys around it.'
        ],
        journeys: ['festival', 'cranes', 'heart']
      },
      'punakha-drubchen': {
        title: 'Punakha Drubchen and Tshechu',
        lead: 'A festival that re-enacts a battle: militia in old battle dress march and shout in the courtyard of Punakha Dzong, remembering the 17th-century defence against an army from Tibet. The masked dances of the tshechu follow.',
        photo: 'punakhaKlavins', alt: 'Punakha Dzong beside a river beneath forested hills',
        about: [
          'The Drubchen remembers the time an army from Tibet came for a sacred relic held at Punakha. The story goes that Zhabdrung Ngawang Namgyel, who unified Bhutan, pretended to throw the relic into the river, and the invaders turned back. Every year local men dressed as pazaps, the old militia, act out the battle and the victory.',
          'The Punakha Tshechu, with masked dances and a thongdrel, follows straight after, so you can see both in one trip.',
          'Punakha is at 1,250 m, the warmest of the central valleys, so February here is mild and sunny when Paro and Thimphu are cold.'
        ],
        highlights: [
          ['The pazaps', 'Men in battle dress with swords and shields, marching, chanting and firing old muskets.'],
          ['Punakha Dzong', 'Perhaps the most beautiful dzong in Bhutan, where the two rivers meet.'],
          ['A warm valley in winter', 'Sunny days in February, while the higher valleys are cold.']
        ],
        tips: [
          'February is quiet in Bhutan, so this is a festival without the spring and autumn crowds.',
          'Nights are cold even in Punakha. Bring a warm layer for the evenings.',
          'We usually start in Paro and drive over Dochula, where the views are clearest in winter.'
        ],
        journeys: ['festival', 'heart']
      },
      'jambay-lhakhang-drup': {
        title: 'Jambay Lhakhang Drup',
        lead: 'At one of the oldest temples in Bhutan, people run under a burning gate at night for a blessing. It’s the most intense festival of the year, in the Bumthang valley in late autumn.',
        photo: 'bumthangCourtyard', alt: 'Painted stairways in the courtyard of a Bumthang dzong',
        about: [
          'Jambay Lhakhang is said to have been built in the 7th century by the Tibetan king Songtsen Gampo, as one of 108 temples to pin down a demoness lying across the Himalaya. Its festival is held every autumn.',
          'The best-known part is the Mewang, the fire blessing. A gate of dry straw is set alight and people run under it to be cleansed of bad luck, usually after dark on the first evening.',
          'There is also the Tercham, a sacred dance held at midnight. Photography is not allowed and visitors are expected to be discreet; your guide will tell you how to behave.'
        ],
        highlights: [
          ['The Mewang', 'The fire blessing: people run under a burning straw gate after dark.'],
          ['An old temple', 'Jambay Lhakhang is one of the oldest temples in the country.'],
          ['Bumthang in autumn', 'Golden buckwheat fields and some of the best walking in Bhutan.']
        ],
        tips: [
          'Bumthang is at 2,600 m and higher. November nights are well below freezing, so bring a down jacket.',
          'It’s a long drive from Paro: at least two days each way, or a domestic flight to Bumthang when it runs.',
          'Jakar Tshechu is the week before and Prakhar Duchhoed is the same week, so you can see more than one.'
        ],
        journeys: ['traverse']
      },
      'black-necked-crane-festival': {
        title: 'Black-necked Crane Festival',
        lead: 'Every 11 November, the Phobjikha valley welcomes back the black-necked cranes that spend the winter there, with crane dances by the village children in the courtyard of Gangtey Gonpa.',
        photo: 'phobjikhaKaushik', alt: 'Farmhouses in the wide, golden Phobjikha valley under a blue sky',
        about: [
          'Black-necked cranes breed on the Tibetan plateau and fly south over the Himalaya to spend the winter in a few high valleys. Phobjikha, a wide glacial valley at about 2,900 m, is the best known in Bhutan. The first birds usually arrive in late October and they leave in February or March.',
          'The festival is held on the same day every year in the courtyard of Gangtey Gonpa. Schoolchildren dance as cranes, there are folk songs and masked dances, and talks about protecting the birds and the wetland they depend on. It is organised by the community with the Royal Society for Protection of Nature, which runs the crane centre in the valley.',
          'It’s a small, local festival. Afterwards you can watch the cranes feeding in the valley from the trails and the hides.'
        ],
        highlights: [
          ['Crane dances', 'Children in crane costumes, the highlight of the day.'],
          ['The cranes themselves', 'Hundreds winter in the valley; early mornings are best for watching them.'],
          ['The Gangtey nature trail', 'An easy walk across the valley floor, through pine forest and past farmhouses.']
        ],
        tips: [
          'The date is fixed, so you can plan a year ahead. Phobjikha has only a few hotels; book early.',
          'Keep your distance from the birds and stay on the trails. Your guide knows the best viewing spots.',
          'It’s cold: frost in the morning and sunny days.'
        ],
        journeys: ['cranes', 'traverse']
      },
      'druk-wangyel-tshechu': {
        title: 'Druk Wangyel Tshechu',
        lead: 'A one-day festival on the Dochula pass every 13 December, among the 108 chortens at 3,100 m. The dances are performed by soldiers of the Royal Bhutan Army, not monks.',
        photo: 'dochulaChortens', alt: 'Rows of white chortens with gold tops on Dochula',
        about: [
          'The Druk Wangyel Tshechu was first held in 2011. It honours the armed forces and the Fourth King, and most accounts link it to the military campaign of 2003. The 108 chortens on the pass were built in the same spirit.',
          'Unlike other tshechus, the masked dances are performed by members of the Royal Bhutan Army, and they aren’t the same as the dances at other festivals. It is held in the open air on the festival ground beside the chortens.',
          'On a clear December day the view north from Dochula takes in a long line of Himalayan peaks, including Gangkhar Puensum, the highest unclimbed mountain in the world.'
        ],
        highlights: [
          ['The Himalaya', 'December has the clearest skies of the year on the pass.'],
          ['Soldiers as dancers', 'Masked dances performed by the army, not by monks.'],
          ['The 108 chortens', 'White chortens in rows around a small hill on the pass.']
        ],
        tips: [
          'It’s cold at 3,100 m in December: hat, gloves, a down jacket, and a flask.',
          'Dochula is 22 km from Thimphu, so you can see the festival on the way to Punakha.',
          'The date is fixed, and December is quiet, so it’s easy to fit around a winter trip.'
        ],
        journeys: ['heart', 'cranes']
      },
      'ura-yakchoe': {
        title: 'Ura Yakchoe',
        lead: 'A village festival in Ura, the highest of the Bumthang valleys, where a sacred relic is carried out of a house and shown to the people. Few visitors make it this far.',
        photo: 'masks', alt: 'Festival masks',
        about: [
          'Ura is a village of stone houses and cobbled lanes at about 3,100 m, an hour or two east of the main Bumthang valley over the Shertang La pass. Its festival is held in spring in the village temple.',
          'The centre of the festival is a sacred relic that is kept in a village house and brought out, with dances and prayers, for the people to receive its blessing.',
          'This is a festival for the village rather than for visitors, so it feels very different from Paro or Thimphu.'
        ],
        highlights: [
          ['A village festival', 'Small, local and unhurried.'],
          ['Ura village', 'Stone houses and narrow lanes, unusual in Bhutan.'],
          ['Spring in Bumthang', 'Rhododendrons on the passes and the start of the planting season.']
        ],
        tips: [
          'The 2027 dates are tentative even by the standards of lunar calendars. We confirm them with the village before you book.',
          'Ura is a long way from Paro, so this festival fits a longer trip east.',
          'Spring nights at 3,100 m are cold.'
        ],
        journeys: ['traverse']
      },
      'jakar-tshechu': {
        title: 'Jakar Tshechu',
        lead: 'Masked dances at Jakar Dzong, on the ridge above Bumthang’s main town, in early November. It starts the season of Bumthang festivals.',
        photo: 'maskDancer', alt: 'A masked dancer in a bright silk costume at a tshechu',
        about: [
          'Jakar Dzong stands on a spur above Chamkhar, the main town in Bumthang, the valley with the oldest temples in Bhutan.',
          'Its tshechu has the masked dances and atsaras of the bigger festivals, with smaller crowds. Jambay Lhakhang Drup and Prakhar Duchhoed follow the next week, so you can stay in Bumthang and see two or three festivals.',
          'Between festival days there’s plenty to do: walks between temples, the Swiss cheese and beer from the valley, and the Burning Lake.'
        ],
        highlights: [
          ['Jakar Dzong', 'A dzong on a ridge with views over the valley.'],
          ['Festival week', 'Three festivals in Bumthang within ten days.'],
          ['Bumthang’s temples', 'Kurjey, Jambay and Tamshing are an easy walk apart.']
        ],
        tips: [
          'November nights in Bumthang are below freezing. Hotels have heaters, but bring a warm layer.',
          'Bumthang is a two-day drive from Paro; we break it in Phobjikha or Trongsa.',
          'Ask us early if you want to combine it with Jambay Lhakhang Drup.'
        ],
        journeys: ['traverse']
      }
    }
  };
})(window.AC);
