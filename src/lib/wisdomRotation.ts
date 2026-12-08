/**
 * Curated pilot rotation. Every attribution is grounded in the cited source.
 * Wisdom texts are original summaries, NOT direct quotations.
 * Prayers are from the Orthodox Horologion, Mainline Christian's 2026 CC0
 * English translation: https://www.mainlinechristian.org/pray/books/orthodox-prayers/
 * Desert-father sources are in E. A. Wallis Budge's 1907 public-domain
 * translation of The Paradise of the Holy Fathers, vol. 2, book 1, ch. 1.
 * A 7-day editorial pilot, not a full liturgical lectionary.
 */
const PRAYER_SOURCE = "https://www.mainlinechristian.org/pray/books/orthodox-prayers/";
const FATHERS_SOURCE = "https://en.wikisource.org/wiki/The_Paradise/Volume_2/Book_1/Chapter_1";

export const dailyPrayers = [
  {
    title: "The Trisagion",
    text: "Holy God, Holy Mighty One, Holy Immortal One, have mercy on us.",
    attribution: "The Horologion · Trisagion (said three times)",
    sourceUrl: PRAYER_SOURCE,
  },
  {
    title: "A Prayer to the Holy Trinity",
    text: "All-holy Trinity, have mercy on us. Lord, be merciful to us in our sins. Master, pardon our wrongdoing. Holy One, come to us and heal our weaknesses, for your name’s sake.",
    attribution: "The Horologion · Trisagion prayers",
    sourceUrl: PRAYER_SOURCE,
  },
  {
    title: "Come, Let Us Worship",
    text: "Come, let us worship and bow down before God our King. Come, let us worship and bow down before Christ, our King and our God. Come, let us worship and bow down before Christ himself, our King and our God.",
    attribution: "The Horologion · Before the Psalms",
    sourceUrl: PRAYER_SOURCE,
  },
  {
    title: "My Hope Is the Father",
    text: "My hope is the Father, my refuge is the Son, my shelter is the Holy Spirit. Holy Trinity, glory to you.",
    attribution: "Traditionally attributed to St. Ioannikios the Great · Small Compline",
    sourceUrl: PRAYER_SOURCE,
  },
  {
    title: "The Song of Simeon",
    text: "Master, now you let your servant go in peace, as you promised; for my eyes have seen your salvation, which you have prepared in the sight of all peoples: a light to reveal you to the nations, and the glory of your people Israel.",
    attribution: "Luke 2:29–32 · Sung at Vespers",
    sourceUrl: PRAYER_SOURCE,
  },
  {
    title: "More Honored Than the Cherubim",
    text: "More honored than the cherubim and beyond compare more glorious than the seraphim, without corruption you gave birth to God the Word. True Theotokos, we magnify you.",
    attribution: "Orthodox hymn to the Mother of God",
    sourceUrl: PRAYER_SOURCE,
  },
  {
    title: "The Lord's Prayer",
    text: "Our Father in heaven, may your name be kept holy. May your kingdom come. May your will be done, on earth as it is in heaven. Give us today our daily bread. Forgive us our debts, as we forgive those who are in debt to us. Do not lead us into temptation, but rescue us from the evil one.",
    attribution: "Matthew 6:9–13 · Horologion rendering",
    sourceUrl: PRAYER_SOURCE,
  },
] as const;

export const desertWisdom = [
  {
    title: "Learning to Be Still",
    author: "The Desert Fathers",
    reference: "The Paradise, vol. 2, book 1, chapter 1, saying 3",
    teaching: "A desert elder used the image of disturbed water: only when the surface became still could a person see a clear reflection. The story connects quietness with the recognition of one's own faults.",
    practice: "Spend a short time in silence before judging another person's actions.",
    sourceUrl: FATHERS_SOURCE,
  },
  {
    title: "Begin With What You Can Do",
    author: "Abba Sarmata",
    reference: "The Paradise, vol. 2, book 1, chapter 1, saying 9",
    teaching: "When a troubled monk felt overwhelmed by his failures, Abba Sarmata encouraged him to remain faithful to the small effort he was actually able to make, rather than collapse under discouragement.",
    practice: "Choose one modest act of attention or prayer that you can genuinely sustain today.",
    sourceUrl: FATHERS_SOURCE,
  },
  {
    title: "Restraint in Speech",
    author: "Abba Nestir and Abba Joseph",
    reference: "The Paradise, vol. 2, book 1, chapter 1, saying 16",
    teaching: "Abba Nestir asked a brother troubled by excessive speaking whether his words brought him relief. The exchange challenges speech that only deepens our agitation.",
    practice: "Before one difficult conversation, ask whether your next words will bring understanding.",
    sourceUrl: FATHERS_SOURCE,
  },
  {
    title: "Watch Over the Tongue",
    author: "Abba Poemen",
    reference: "The Paradise, vol. 2, book 1, chapter 1, saying 17",
    teaching: "Abba Poemen turned a brother's concern about a closed monastic door into a lesson about guarding the tongue. The encounter draws attention to restraint rather than outward appearances.",
    practice: "Avoid repeating one unnecessary criticism today.",
    sourceUrl: FATHERS_SOURCE,
  },
  {
    title: "Hospitality and Silence",
    author: "Abba Arsenius and Abba Moses",
    reference: "The Paradise, vol. 2, book 1, chapter 1, saying 21",
    teaching: "A story contrasts the reserve of Abba Arsenius with the warm welcome of Abba Moses. Rather than dismissing either, it presents their distinct ways of serving God.",
    practice: "Respect another person's way of showing care instead of expecting everyone to act as you do.",
    sourceUrl: FATHERS_SOURCE,
  },
  {
    title: "The Restless Desire to Leave",
    author: "Abba Theodore and Abba Luke",
    reference: "The Paradise, vol. 2, book 1, chapter 1, saying 12",
    teaching: "Two monks spent years thinking about leaving their dwelling and repeatedly postponing the move. Their story invites reflection on how indecision can absorb a whole life.",
    practice: "Notice one recurring worry that keeps you from today's responsibility.",
    sourceUrl: FATHERS_SOURCE,
  },
  {
    title: "Small Steps Against Distraction",
    author: "Abba Arsenius",
    reference: "The Paradise, vol. 2, book 1, chapter 1, saying 7",
    teaching: "A brother who struggled with distraction learned gradually to take up work, reading and prayer in small steps. The story emphasizes patient practice rather than instant transformation.",
    practice: "Begin one neglected good task without demanding perfection from yourself.",
    sourceUrl: FATHERS_SOURCE,
  },
] as const;

export function dailyWisdomFor(date: Date) {
  const day = Math.floor(date.getTime() / 86400000);
  if (!Number.isFinite(day)) throw new Error("Invalid date");
  const index = ((day % dailyPrayers.length) + dailyPrayers.length) % dailyPrayers.length;
  return { prayer: dailyPrayers[index], wisdom: desertWisdom[index] };
}
