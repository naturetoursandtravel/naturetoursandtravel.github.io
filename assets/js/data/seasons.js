/* =============================================================================
   Nature Tours and Travels Paro: seasons
   Month by month: weather, festivals and trekking (When to go and Plan pages).
   ========================================================================== */
window.AC = window.AC || {};

(function (AC) {
  'use strict';

  /* ---------------------------------------------------------------------------
     Month by month (When to go, the planner and the home page's "Right now").
     Temps: typical Thimphu high/low °C. rain / trek / crowd: 1 low … 3 high.
     photo: the month's picture (assets/photos/<photo>-800/-1600.webp).
     Festival dates follow the lunar calendar and move every year.
     ------------------------------------------------------------------------ */
  AC.SEASONS = {
    winter: { name: 'Winter', color: '#2f7fd8', photo: 'winterSnow',     alt: 'A snow-covered valley with a dzong beneath clouds' },
    spring: { name: 'Spring', color: '#d9466f', photo: 'springFarm',     alt: 'A farmhouse on a hillside among blossoming trees' },
    summer: { name: 'Summer', color: '#2e9e57', photo: 'summerRice',     alt: 'Green rice paddies around a farmhouse, seen from above' },
    autumn: { name: 'Autumn', color: '#d4762a', photo: 'autumnTerraces', alt: 'Golden rice terraces ready for harvest below forested hills' }
  };

  AC.MONTHS = [
    { name: 'January',   season: 'winter', hi: 12, lo: -2, rain: 1, trek: 1, crowd: 1,
      fests: ['Trongsa Tshechu (Dec–Jan)', 'Nabji Lhakhang Drup, Trongsa'],
      photo: 'winterSnow', alt: 'A snow-covered valley with a dzong beneath clouds',
      note: 'Cold and dry, with the clearest mountain views of the year. Snow can close the high passes for a few hours. The cranes are in Phobjikha and Punakha stays mild.' },
    { name: 'February',  season: 'winter', hi: 14, lo: 1, rain: 1, trek: 1, crowd: 1,
      fests: ['Losar, the Bhutanese New Year (Feb–Mar)', 'Punakha Drubchen & Tshechu (Feb–Mar)'],
      photo: 'snowPeaksDzong', alt: 'A dzong and village beneath snow-capped Himalayan peaks',
      note: 'Sunny days and cold nights. Peach and plum blossom in the lower valleys. The Punakha festival, with its re-enacted 17th-century battle, usually falls this month or next.' },
    { name: 'March',     season: 'spring', hi: 17, lo: 4, rain: 1, trek: 2, crowd: 2,
      fests: ['Paro Tshechu (Mar–Apr)', 'Punakha Tshechu', 'Gomphu Kora, Trashiyangtse'],
      photo: 'springFarm', alt: 'A farmhouse on a hillside among blossoming trees',
      note: 'Warmer, and the first rhododendrons are out on the passes. Paro Tshechu is in March or April, and Paro hotels fill up months ahead of it.' },
    { name: 'April',     season: 'spring', hi: 20, lo: 7, rain: 2, trek: 3, crowd: 3,
      fests: ['Paro Tshechu (Mar–Apr)', 'Rhododendron Festival, Lamperi', 'Ura Yakchoe (Apr–May)'],
      photo: 'tshechuDzong', alt: 'A crowd watching masked dances in a dzong courtyard at a tshechu',
      note: 'Rhododendrons in full flower on Dochula and Chele La. Warm days, cool nights and good trekking. One of the two busy seasons.' },
    { name: 'May',       season: 'spring', hi: 23, lo: 12, rain: 2, trek: 3, crowd: 2,
      fests: ['Ura Yakchoe, Bumthang (Apr–May)'],
      photo: 'punakhaJacaranda', alt: 'Punakha Dzong behind flowering trees beside the river',
      note: 'Warm and green, with some afternoon showers late in the month. The last good month for high treks before the monsoon.' },
    { name: 'June',      season: 'summer', hi: 25, lo: 15, rain: 3, trek: 1, crowd: 1,
      fests: ['Nimalung Tshechu, Bumthang (Jun–Jul)', 'Kurjey Tshechu, Bumthang (Jun–Jul)'],
      photo: 'haaValley', alt: 'A green valley with a river and a temple below sunlit hills',
      note: 'The monsoon starts: showers most afternoons and cloud on the peaks. Few visitors and easy hotel bookings. Not a month for high treks.' },
    { name: 'July',      season: 'summer', hi: 25, lo: 16, rain: 3, trek: 1, crowd: 1,
      fests: ['Haa Summer Festival', 'Kurjey Tshechu, Bumthang'],
      photo: 'summerRice', alt: 'Green rice paddies around a farmhouse, seen from above',
      note: 'The wettest month. The rice fields are bright green and the Haa Summer Festival is on. Expect leeches on lower forest trails.' },
    { name: 'August',    season: 'summer', hi: 25, lo: 16, rain: 3, trek: 1, crowd: 1,
      fests: ['Matsutake Mushroom Festival, Ura'],
      photo: 'monkBench', alt: 'A monk in red robes sitting on a bench above misty green hills',
      note: 'Still wet, misty and quiet. Mushroom season in Ura, in Bumthang. Landslides can slow the road east, so leave extra time.' },
    { name: 'September', season: 'autumn', hi: 23, lo: 14, rain: 2, trek: 2, crowd: 2,
      fests: ['Thimphu Drubchen & Tshechu (Sep–Oct)', 'Wangdue Tshechu', 'Tour of the Dragon bike race'],
      photo: 'autumnTerraces', alt: 'Golden rice terraces ready for harvest below forested hills',
      note: 'The rain eases off through the month and the rice turns gold. Thimphu Tshechu is usually in September or October.' },
    { name: 'October',   season: 'autumn', hi: 21, lo: 9, rain: 1, trek: 3, crowd: 3,
      fests: ['Thimphu Tshechu (Sep–Oct)', 'Royal Highland Festival, Laya', 'Jambay Lhakhang Drup (Oct–Nov)'],
      photo: 'trekRidge', alt: 'Prayer flags along a high ridge above a wide valley',
      note: 'Clear skies, good views and the best trekking of the year. Also the busiest month, so book flights and hotels early.' },
    { name: 'November',  season: 'autumn', hi: 17, lo: 3, rain: 1, trek: 3, crowd: 2,
      fests: ['Black-Necked Crane Festival, Gangtey (11 Nov)', 'Jambay Lhakhang Drup, Bumthang', 'Mongar & Trashigang Tshechu'],
      photo: 'phobjikhaKaushik', alt: 'A farmhouse on a wide valley floor, with snow on the hills behind',
      note: 'Dry and clear, getting cold at night. The cranes are back in Phobjikha, and the crane festival there is on 11 November.' },
    { name: 'December',  season: 'winter', hi: 13, lo: -1, rain: 1, trek: 1, crowd: 1,
      fests: ['Druk Wangyel Tshechu, Dochula (13 Dec)', 'Trongsa Tshechu', 'Lhuentse Tshechu'],
      photo: 'dochulaChortens', alt: 'Rows of white chortens with gold tops on Dochula',
      note: 'Cold nights, sunny days and few visitors. The Dochula festival is on 13 December, with the mountains behind the dancers if the sky is clear.' }
  ];
})(window.AC);
