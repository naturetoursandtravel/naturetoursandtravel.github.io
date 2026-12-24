/* =============================================================================
   Nature Tours and Travels Paro: things to do
   Things to add to a trip (Places page) and extra must-sees for the planner.
   ========================================================================== */
window.AC = window.AC || {};

(function (AC) {
  'use strict';

  /* ---------------------------------------------------------------------------
     Things to do (the "+" tiles and the planner's must-haves)
     ------------------------------------------------------------------------ */
  AC.EXPERIENCES = {
    archery: {
      short: 'Archery', kicker: 'Sport', title: 'Watch an archery match', photo: 'archer',
      alt: 'A Bhutanese archer in a gho drawing a bow',
      text: ['Archery is the national sport. Teams shoot at a target about 145 m away, twice the Olympic distance, while the other side sings, dances and heckles.',
             'Most towns have a range with a match on at weekends, and you can try a bamboo bow yourself.'],
      where: 'Ranges in most towns', when: 'All year; the big tournaments are around Losar'
    },
    tshechu: {
      short: 'A tshechu', kicker: 'Festivals', title: 'See a tshechu', photo: 'maskRedGold',
      alt: 'Masked dancers in red and gold silk costumes at a festival',
      text: ['Tshechus are religious festivals for Guru Rinpoche: days of masked dances (cham) in dzong and temple courtyards. People come in their best clothes and bring a picnic, and the atsara clowns keep everyone laughing.',
             'Many end at dawn on the last day, when a huge thangka called the thongdrel is shown for a few hours.'],
      where: 'Paro, Thimphu, Punakha, Bumthang and elsewhere', when: 'The big ones are in spring and autumn'
    },
    monastery: {
      short: 'Meditation with a monk', kicker: 'Monasteries', title: 'Meditate with a monk', photo: 'youngMonks',
      alt: 'Two young monks in red robes sitting in a sunlit doorway',
      text: ['Spend a morning at a monastery: sit in on prayers, learn a simple meditation from a monk, then drink butter tea in the courtyard.',
             'No experience needed. Shoes come off inside, so wear socks without holes.'],
      where: 'Thimphu, Punakha and Bumthang', when: 'All year'
    },
    kitchen: {
      short: 'Farmhouse cooking', kicker: 'Food', title: 'Cook at a farmhouse', photo: 'momos',
      alt: 'Steamed momo dumplings in bamboo baskets with a red chilli sauce',
      text: ['Make momos and ema datshi (chillies in cheese) and cook red rice on a wood stove with a farming family.',
             'Then eat it together on the floor, with suja (butter tea) or a glass of ara, the home-made spirit.'],
      where: 'Paro, Punakha and Haa', when: 'All year'
    },
    stonebath: {
      short: 'Hot stone bath', kicker: 'Farmhouses', title: 'Have a hot stone bath', photo: 'riverRapids',
      alt: 'A clear mountain river rushing over smooth boulders',
      text: ['River stones are heated in a fire until they glow, then dropped into a wooden tub of water with artemisia leaves in it.',
             'Good for sore legs after Tiger’s Nest.'],
      where: 'Farmhouses and hotels in Paro, Punakha and Haa', when: 'Best on cold evenings, October to April'
    },
    rafting: {
      short: 'River rafting', kicker: 'Rivers', title: 'Raft the Mo Chhu', photo: 'riverBlue',
      alt: 'A turquoise glacial river flowing through a forested valley',
      text: ['An easy float down the Mo Chhu past Punakha Dzong, with a few small rapids. You don’t need any experience.',
             'The Pho Chhu is rougher if you want more of a ride.'],
      where: 'Punakha', when: 'October to May, outside the monsoon'
    },
    trekking: {
      short: 'A trek', kicker: 'Walking', title: 'Go trekking', photo: 'snowFlags',
      alt: 'Prayer flags strung between snowy pine trees on a mountain pass',
      text: ['From half-day walks in rhododendron forest to two weeks under 7,000 m peaks. The trails are quiet: Bhutan gets far fewer trekkers than Nepal.',
             'Horses or yaks carry the tents and food, and a cook comes with you.'],
      where: 'Druk Path, Jomolhari, Bumthang and more', when: 'March to May and September to November'
    },
    crafts: {
      short: 'The thirteen arts', kicker: 'Crafts', title: 'See the thirteen traditional arts', photo: 'carvings',
      alt: 'Carved and painted woodwork on a dzong window',
      text: ['Zorig Chusum, the thirteen traditional arts, include painting, wood carving, weaving, embroidery and sculpture.',
             'Watch the students at the arts school in Thimphu, or visit weavers and painters working at home.'],
      where: 'Thimphu, Trashiyangtse and Lhuentse', when: 'All year'
    }
  };

  /* Extra must-haves offered in the planner (besides the things to do) */
  AC.MUST_EXTRA = { taktsang: 'Tiger’s Nest hike', cranes: 'Black-necked cranes' };
})(window.AC);
