/**
 * Curated pilot rotation. Every attribution is grounded in the cited source.
 * Prayers are from the Orthodox Horologion, Mainline Christian's 2026 CC0
 * English translation: https://www.mainlinechristian.org/pray/books/orthodox-prayers/
 * A seven-prayer editorial rotation, not a liturgical calendar.
 */
const PRAYER_SOURCE = "https://www.mainlinechristian.org/pray/books/orthodox-prayers/";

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

