/* =============================================================================
   Nature Tours and Travels Paro: photos
   Every photo the site uses (for the credits) and the photo grid on the home page.
   ========================================================================== */
window.AC = window.AC || {};

(function (AC) {
  'use strict';

  /* ---------------------------------------------------------------------------
     Photos: Unsplash photo ID + photographer (shown in the photo credits).
     The files live in assets/photos as <key>-800.webp and <key>-1600.webp.
     To use your own photo, overwrite both files for that key and change the
     name here.
     ------------------------------------------------------------------------ */
  AC.PHOTOS = {
    tigerHero:         ['1590319909173-05955b117587', 'Ameya Sawant'],
    tigerAaron:        ['1578556881786-851d4b79cb73', 'Aaron Santelices'],
    tigerHaiN:         ['1766984726172-4cb953d45e7c', 'Hai Nguyen'],
    punakhaKlavins:    ['1608236475087-615bfbcdf772', 'Raimond Klavins'],
    punakhaJacaranda:  ['1585982343981-53b06b597857', 'Jaanam Haleem'],
    dochulaChortens:   ['1772702812424-208b331c58a0', 'Pema Gyamtsho'],
    stupasSky:         ['1761048803679-c0e20dde90a9', 'Rama Krushna Behera'],
    thimphuFlags:      ['1629778634400-21720d1b92b3', 'Passang Tobgay'],
    thimphuStreet:     ['1766900213161-57404f865d88', 'Hai Nguyen'],
    paroAerial:        ['1760286045085-8bbfd0d077bf', 'Penden Wangchuk'],
    phobjikhaKaushik:  ['1655314945875-6d09b1442b97', 'Kaushik Gogoi'],
    phobjikhaFarm:     ['1680984967747-ff173546e9c3', 'Deepavali Gaind'],
    trongsaFlags:      ['1680951768919-e360f73ae4d6', 'Deepavali Gaind'],
    bumthangCourtyard: ['1680951680070-1d9bd864e36a', 'Deepavali Gaind'],
    valleyChencho:     ['1776032155414-4a949faa88cb', 'Chencho Nedup'],
    snowPeaksDzong:    ['1638245771029-9bdb1e3e7a01', 'Ugyen Tenzin'],
    haaValley:         ['1637552588842-6eb9ddef76e9', 'Ugyen Tenzin'],
    trekRidge:         ['1662546803799-9a1d5532514f', 'Pema Gyamtsho'],
    trailHiker:        ['1599025740240-fb3e25f59932', 'Aaron Santelices'],
    tshechuDzong:      ['1662547233877-0f1bb0dfd4b7', 'Pema Gyamtsho'],
    maskDancer:        ['1667984866675-5daf6fcb8175', 'Nithil Dennis'],
    maskRedGold:       ['1581587697675-45756bc5c402', 'Pema Gyamtsho'],
    masks:             ['1585903839731-39da51193913', 'Pema Gyamtsho'],
    archer:            ['1689794406725-365704381115', 'Nimrod Sheinman'],
    monkBench:         ['1629780595644-51ae076d8396', 'Passang Tobgay'],
    monkBridge:        ['1650747858910-5d48a4116296', 'Unma Desai'],
    monkHall:          ['1605904583059-7880dad25595', 'Unma Desai'],
    monksWalking:      ['1729179380404-77b8b9317128', 'Raul Taciu'],
    youngMonks:        ['1762179861385-793eba9c7623', 'Serge Pareit'],
    momos:             ['1782875976147-d4dcbe74d037', 'Sudhan Chitgopkar'],
    riverRapids:       ['1639373285393-47516537cdd5', 'Ugyen Tenzin'],
    riverBlue:         ['1761048152542-50fb008820ce', 'Rama Krushna Behera'],
    carvings:          ['1666059036451-0365eb51a678', 'B W'],
    dzongWindows:      ['1729176990188-b11bdb3d902a', 'Raul Taciu'],
    dzongWall:         ['1676607619185-42cf18a73814', 'Kushal Villa'],
    goldenRoof:        ['1617469165786-8007eda3caa7', 'Raimond Klavins'],
    flagsWheels:       ['1761048163587-0c13c4ae450b', 'Rama Krushna Behera'],
    flagsPoles:        ['1615966192427-10aa89bce5ef', 'Unma Desai'],
    snowFlags:         ['1664090087448-bccb2ac0046a', 'Pema Gyamtsho'],
    wheelHorse:        ['1593332029823-9ad9906276b3', 'Marish Sharma'],
    bridgeFaris:       ['1544240477-b87ce5315b49', 'Faris Mohammed'],
    hazySunrise:       ['1772702824356-934c933fd3a4', 'Pema Gyamtsho'],
    springFarm:        ['1746189130426-6ccdb53779ba', 'Nikita Agrawal'],
    summerRice:        ['1697601287571-8099b071466c', 'Tenzin Wangchuk'],
    autumnTerraces:    ['1760286044593-f1b0045faac1', 'Penden Wangchuk'],
    winterSnow:        ['1640925764609-0ac160e681b5', 'Ugyen Tenzin']
  };

  /* ---------------------------------------------------------------------------
     Photos on the home page: [photo, caption]
     ------------------------------------------------------------------------ */
  AC.GALLERY = [
    ['tigerHaiN', 'Taktsang, close up'],
    ['monkBridge', 'A monk crossing a bridge hung with prayer flags'],
    ['goldenRoof', 'Gilded temple roofs'],
    ['flagsPoles', 'Prayer flags on a pass'],
    ['monkHall', 'A dzong corridor in the morning'],
    ['wheelHorse', 'Ponies by a prayer wheel'],
    ['dzongWindows', 'Carved and painted dzong windows'],
    ['stupasSky', 'Chortens on Dochula'],
    ['bridgeFaris', 'Prayer flags on a suspension bridge'],
    ['monksWalking', 'Monks after morning prayers'],
    ['masks', 'Festival masks'],
    ['tigerAaron', 'Taktsang from the trail']
  ];
})(window.AC);
