/**
 * Editorial starter cycle for the Today experience. These are original
 * OrthodoxAI reflections on cited Scripture passages, not quotations from
 * Church Fathers, liturgical calendars, or AI-generated daily prophecies.
 *
 * Dates rotate using UTC so the server-rendered day is deterministic across
 * deployments. Liturgical readings/fasting rules require parish context.
 */
export const dailyReflections = [
  {
    title: "Begin with attention",
    scripture: "Matthew 6:6",
    scripturePrompt: "Christ teaches us to pray without making a display of ourselves.",
    reflection: "Before you look for the right words, make a little room for silence. Even a brief prayer can be offered with attention rather than haste.",
    practice: "Set aside two quiet minutes without your phone.",
    journal: "What made it difficult to be still today?",
  },
  {
    title: "Ask for mercy",
    scripture: "Luke 18:9–14",
    scripturePrompt: "The parable of the Pharisee and the tax collector places humility at the center of prayer.",
    reflection: "Prayer is not a performance of spiritual achievement. We approach God as people in need of mercy, with gratitude rather than comparison.",
    practice: "Say the Jesus Prayer slowly and without counting achievements.",
    journal: "Where did I compare myself with someone else?",
  },
  {
    title: "Practice forgiveness",
    scripture: "Matthew 6:14–15",
    scripturePrompt: "Christ connects forgiveness received with forgiveness shown to others.",
    reflection: "Forgiveness is rarely an instant feeling. It can begin with refusing to feed resentment and asking for help to take one honest step toward peace.",
    practice: "Pray for someone with whom you have a difficult relationship.",
    journal: "What resentment am I tempted to rehearse?",
  },
  {
    title: "Listen before speaking",
    scripture: "James 1:19",
    scripturePrompt: "The apostle James encourages us to be quick to listen and slow to anger.",
    reflection: "A slower response can become a small act of love. Listening carefully is one way to make room for another person rather than defending ourselves.",
    practice: "Give someone your full attention in one conversation.",
    journal: "When would silence have been kinder than my reply?",
  },
  {
    title: "Remember the peacemakers",
    scripture: "Matthew 5:9",
    scripturePrompt: "Christ blesses those who make peace.",
    reflection: "Peace begins with truthful and patient actions, not simply the absence of conflict. Sometimes a gentle word is the first difficult step.",
    practice: "Choose one concrete act that will reduce tension today.",
    journal: "Where can I bring peace without avoiding the truth?",
  },
  {
    title: "Give thanks in ordinary things",
    scripture: "1 Thessalonians 5:16–18",
    scripturePrompt: "The apostle Paul calls believers to prayer and thanksgiving.",
    reflection: "Gratitude does not deny sorrow. It helps us notice what we have received even when the day is difficult or incomplete.",
    practice: "Name three simple gifts with gratitude.",
    journal: "What good thing did I overlook today?",
  },
  {
    title: "Choose the good portion",
    scripture: "Luke 10:38–42",
    scripturePrompt: "The account of Martha and Mary invites reflection on attention to Christ.",
    reflection: "Responsibilities matter, but being constantly occupied can leave the heart distracted. Find a moment to remember why you do what you do.",
    practice: "Pause before one ordinary task and offer it to God.",
    journal: "What has consumed my attention this week?",
  },
] as const;

export const innerPeaceTopics = [
  "Making room for silence",
  "Prayer without comparison",
  "The beginning of forgiveness",
  "Freedom from anger",
  "Learning humility",
  "Gratitude in difficult days",
  "Attention to Christ",
] as const;

const DAY_IN_MS = 24 * 60 * 60 * 1000;
export function dailyReflectionFor(date: Date) {
  const day = Math.floor(date.getTime() / DAY_IN_MS);
  if (!Number.isFinite(day)) throw new Error("Invalid date");
  return dailyReflections[((day % dailyReflections.length) + dailyReflections.length) % dailyReflections.length];
}

export function utcTodayLabel(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC", month: "long", day: "numeric", year: "numeric",
  }).format(date);
}
