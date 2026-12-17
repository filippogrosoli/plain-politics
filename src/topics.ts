// A-level Politics course links, worked out on the device (no AI): which topics of the course a text touches,
// matched by the words it uses. Each topic has its Edexcel name (UK Politics, UK Government, US Politics) and the
// nearest AQA (7152) name; the reader picks the board. English texts only.

export type Board = "edexcel" | "aqa";

export interface CourseTopic {
  paper: "UK Politics" | "UK Government" | "US Politics";
  topic: string;
  /** The nearest AQA A-level Politics (7152) topic name, and its paper. Names checked against both specifications on 12 Dec 2026. */
  aqa: string;
  aqaPaper: "UK" | "USA";
  /** A debatable view for an exam-style practice question: one side of an argument, never the app's own opinion. */
  view: string;
  /** Words or phrases (see has() for capitals); a topic needs two different ones to count. */
  words: string[];
}

export const COURSE_TOPICS: CourseTopic[] = [
  { paper: "UK Politics", topic: "Democracy and participation", aqa: "Democracy and participation", aqaPaper: "UK", view: "the UK suffers from a participation crisis", words: ["referendum", "petition", "turnout", "franchise", "votes at 16", "suffrage", "suffragette", "suffragettes", "pressure group", "pressure groups", "campaign group", "lobbying", "public consultation", "protest", "human rights", "the right to vote", "Representation of the People", "voting age", "polling station", "polling stations", "electoral register", "Electoral Commission", "voter ID"] },
  { paper: "UK Politics", topic: "Political parties", aqa: "Political parties", aqaPaper: "UK", view: "political parties in the UK no longer offer voters a real choice", words: ["Labour", "Conservative", "Conservatives", "Tory", "Tories", "Liberal Democrat", "Liberal Democrats", "Reform UK", "Green Party", "SNP", "Plaid Cymru", "manifesto", "party leader", "Leader of the Opposition", "opposition party", "party funding", "party members"] },
  { paper: "UK Politics", topic: "Electoral systems", aqa: "Elections and referendums", aqaPaper: "UK", view: "first past the post should be replaced for UK general elections", words: ["first past the post", "fptp", "proportional representation", "additional member system", "single transferable vote", "supplementary vote", "constituency", "constituencies", "safe seat", "marginal seat", "electoral reform", "electoral system"] },
  { paper: "UK Politics", topic: "Voting behaviour and the media", aqa: "Elections and referendums", aqaPaper: "UK", view: "the media now matter more than social class in how people vote", words: ["opinion poll", "opinion polls", "polling", "voters", "general election", "by-election", "candidate", "election campaign", "newspaper", "newspapers", "social media", "social class", "age group"] },
  { paper: "UK Government", topic: "The constitution", aqa: "The nature and sources of the British Constitution", aqaPaper: "UK", view: "the UK constitution is no longer fit for purpose", words: ["UK constitution", "British constitution", "constitutional reform", "parliamentary sovereignty", "rule of law", "Human Rights Act", "codified", "uncodified", "constitutional convention"] },
  // Edexcel teaches devolution inside "The constitution"; AQA gives it a topic of its own.
  { paper: "UK Government", topic: "The constitution: devolution", aqa: "Devolution", aqaPaper: "UK", view: "devolution has gone far enough in the UK", words: ["devolution", "devolved", "Scottish Parliament", "Scottish Government", "Senedd", "Welsh Government", "Stormont", "Northern Ireland Executive", "Holyrood", "metro mayor", "mayors", "combined authority", "combined authorities", "regional government"] },
  // "Bill" with a capital names a law ("the Shared Scooters Bill"); a lower-case "bill" is often an energy bill.
  { paper: "UK Government", topic: "Parliament", aqa: "The structure and role of Parliament", aqaPaper: "UK", view: "Parliament is effective at scrutinising the laws the government proposes", words: ["parliament", "House of Commons", "House of Lords", "MP", "MPs", "Bill", "second reading", "select committee", "backbench", "backbencher", "backbenchers", "royal assent", "Act of Parliament", "secondary legislation", "statutory instrument", "by regulations", "Westminster"] },
  { paper: "UK Government", topic: "Prime Minister and executive", aqa: "The Prime Minister and cabinet", aqaPaper: "UK", view: "the Prime Minister now dominates the cabinet", words: ["Prime Minister", "cabinet", "minister", "ministers", "Secretary of State", "Downing Street", "government department", "collective responsibility", "ministerial", "Chancellor", "Home Secretary", "civil service", "reshuffle"] },
  { paper: "UK Government", topic: "Relations between the branches", aqa: "The judiciary", aqaPaper: "UK", view: "the judiciary is an effective check on the government", words: ["UK Supreme Court", "judicial review", "judges", "judiciary", "European Union", "Brexit", "separation of powers", "executive dominance"] },
  { paper: "US Politics", topic: "The US Constitution and federalism", aqa: "The constitutional framework of US government", aqaPaper: "USA", view: "the US Constitution is too hard to change", words: ["US Constitution", "Constitution of the United States", "federalism", "states' rights", "Bill of Rights", "Founding Fathers", "Confederacy", "constitutional amendment"] },
  { paper: "US Politics", topic: "US Congress", aqa: "The legislative branch: Congress", aqaPaper: "USA", view: "Congress is an effective check on the President", words: ["Congress", "Senate", "senator", "senators", "House of Representatives", "congressman", "congresswoman", "filibuster"] },
  { paper: "US Politics", topic: "US presidency", aqa: "The executive branch: President", aqaPaper: "USA", view: "the President's power depends on persuasion rather than formal powers", words: ["US President", "President of the United States", "White House", "executive order", "commander in chief", "inaugural address", "Oval Office"] },
  { paper: "US Politics", topic: "US Supreme Court and US civil rights", aqa: "Civil rights", aqaPaper: "USA", view: "the Supreme Court has done more than Congress to protect civil rights", words: ["US Supreme Court", "civil rights", "segregation", "equal protection", "slavery", "emancipation", "First Amendment"] },
];

// Whole words only, so "MP" doesn't match "impact" and "Bill" doesn't match "Billion". A word with a capital letter
// must match with that capital ("Labour" the party, not "labour market"); an all lower-case one matches any case.
function has(text: string, word: string): boolean {
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]");
  return /[A-Z]/.test(word)
    ? new RegExp(`(^|[^A-Za-z-])${esc}([^A-Za-z-]|$)`).test(text)
    : new RegExp(`(^|[^a-z-])${esc}([^a-z-]|$)`, "i").test(text);
}

export interface TopicMatch { paper: CourseTopic["paper"]; topic: string; aqa: string; aqaPaper: CourseTopic["aqaPaper"]; view: string; hits: string[] }

/** Up to `max` topics, strongest first; each needs at least two different words from its list. */
export function courseTopics(text: string, max = 3): TopicMatch[] {
  return COURSE_TOPICS
    .map((c) => ({ paper: c.paper, topic: c.topic, aqa: c.aqa, aqaPaper: c.aqaPaper, view: c.view, hits: c.words.filter((w) => has(text, w)) }))
    .filter((m) => m.hits.length >= 2)
    .sort((x, y) => y.hits.length - x.hits.length)
    .slice(0, max);
}

/** The topic's name and paper as the chosen exam board writes them. */
export function topicLabel(t: TopicMatch, board: Board): { name: string; paper: string } {
  return board === "aqa"
    ? { name: t.aqa, paper: t.aqaPaper === "UK" ? "AQA Paper 1, UK" : "AQA Paper 2, USA" }
    : { name: t.topic, paper: `Edexcel ${t.paper}` };
}
