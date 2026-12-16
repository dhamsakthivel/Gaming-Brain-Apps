import type { CatalogId } from "@/games/ids";

export type CatalogKind = "choice" | "study" | "multi" | "order" | "go" | "wait" | "rhythm" | "flash" | "dual" | "track" | "slide";

export type CatalogCategory = "focus" | "attention" | "grit" | "attitude" | "mind" | "courage" | "vision" | "money";

export interface CatalogOption {
  id: string;
  label: string;
  mark?: "good" | "worry";
}

export interface CatalogTrial {
  prompt: string;
  explain: string;
  options: CatalogOption[];
  answer: string;
  windowMs: number;
  study?: string[];
}

export interface CatalogDef {
  id: CatalogId;
  title: string;
  category: CatalogCategory;
  kind: CatalogKind;
  goal: string;
  steps: readonly string[];
  example: string;
  blurb: string;
  twists: readonly [string, string, string];
  trials: readonly CatalogTrial[];
}

const opt = (id: string, label: string, mark?: "good" | "worry"): CatalogOption => ({ id, label, mark });

function pack(prompt: string, explain: string, answer: string, options: CatalogOption[], windowMs = 5000, study?: string[]): CatalogTrial {
  return { prompt, explain, answer, options, windowMs, study };
}

export const CATALOG: Record<CatalogId, CatalogDef> = {
  "steady-beam": {
    id: "steady-beam",
    title: "Steady Beam",
    category: "focus",
    kind: "track",
    goal: "Keep your finger near the moving light.",
    steps: ["A gold light drifts across the bar.", "Slide your finger so it stays near the light.", "Hold it there until the round ends."],
    example: "The light swings left, then right. Your finger follows it the whole time.",
    blurb: "Stay with the drifting light.",
    twists: ["A quiet sky", "A side breeze", "Fireflies pass"],
    trials: [pack("Follow the gold light.", "Stay close to the light until the bar ends.", "held", [], 4200)],
  },
  "spot-the-one": {
    id: "spot-the-one",
    title: "Spot the One",
    category: "attention",
    kind: "choice",
    goal: "Tap the one item that does not match.",
    steps: ["A set of look-alikes appears.", "Find the single one that is different.", "Tap it."],
    example: "Five lamps are blue. One lamp is amber. Tap the amber lamp.",
    blurb: "Find the one that does not match.",
    twists: ["A busier shelf", "Closer colours", "A peeking bird"],
    trials: [
      pack("Tap the one that is different.", "The amber cup is the only one that is not blue.", "amber", [opt("amber", "Amber cup"), opt("a", "Blue cup"), opt("b", "Blue cup"), opt("c", "Blue cup")]),
      pack("Tap the one that is different.", "The square tile is the only one that is not round.", "square", [opt("square", "Square tile"), opt("a", "Round tile"), opt("b", "Round tile"), opt("c", "Round tile")]),
    ],
  },
  "night-watch": {
    id: "night-watch",
    title: "Night Watch",
    category: "attention",
    kind: "flash",
    goal: "Tap only when the lantern lights.",
    steps: ["Lights pass one at a time.", "Tap when you see the lantern.", "Leave every other light alone."],
    example: "A window, a star, a lantern. Tap on the lantern and skip the rest.",
    blurb: "Tap the rare lantern. Leave the rest.",
    twists: ["A still harbour", "Soft rain", "A whale offshore"],
    trials: [
      pack("Tap only the lantern.", "The lantern was the only light to tap.", "clean", [opt("w", "Window"), opt("s", "Star"), opt("l", "Lantern", "good"), opt("m", "Moon"), opt("l2", "Lantern", "good")], 5000),
    ],
  },
  "two-lanes": {
    id: "two-lanes",
    title: "Two Lanes",
    category: "attention",
    kind: "dual",
    goal: "Collect the light and answer the card.",
    steps: ["The top row is the thing to collect.", "The bottom row is a yes or no.", "Pick one from each, then tap Done."],
    example: "Collect the lantern, and yes, 2 + 3 is 5.",
    blurb: "Watch two jobs at once.",
    twists: ["A faster cart", "A second card", "Wind in the lane"],
    trials: [
      pack("Collect the lantern. Is 2 + 3 equal to 5?", "The lantern is the light, and 2 + 3 is 5.", "L:lantern|R:yes", [opt("L:lantern", "Lantern"), opt("L:stone", "Stone"), opt("R:yes", "Yes"), opt("R:no", "No")]),
      pack("Collect the kite. Is 4 + 1 equal to 6?", "The kite is the one to collect, and 4 + 1 is 5, not 6.", "L:kite|R:no", [opt("L:kite", "Kite"), opt("L:boot", "Boot"), opt("R:yes", "Yes"), opt("R:no", "No")]),
    ],
  },
  "long-climb": {
    id: "long-climb",
    title: "Long Climb",
    category: "grit",
    kind: "slide",
    goal: "Slide the tiles until the path reads in order.",
    steps: ["A small ledge is scrambled.", "Tap a tile next to the gap to slide it.", "Finish when the tiles read One, Two, Three."],
    example: "Slide Two into the gap, then One, until the row is One, Two, Three.",
    blurb: "One ledge at a time. The path stays.",
    twists: ["A new ledge", "A locked stone", "A clear morning"],
    trials: [pack("Put the path in order.", "The ledge reads One, Two, Three.", "1|2|3|0", [opt("1", "One"), opt("2", "Two"), opt("0", ""), opt("3", "Three")], 20000)],
  },
  reframe: {
    id: "reframe",
    title: "Reframe",
    category: "attitude",
    kind: "choice",
    goal: "Pick the fairer way to see the card.",
    steps: ["A gloomy line falls.", "Three replies appear.", "Tap the one that is fair and useful."],
    example: "The card says I missed it. The fair line is I can try the next one.",
    blurb: "Choose the fairer line.",
    twists: ["A slower card", "Closer wording", "A paper bird"],
    trials: [
      pack("I missed it.", "A fair line leaves room for the next try.", "next", [opt("next", "I can try the next one"), opt("never", "I never get these"), opt("done", "There is no point")]),
      pack("This is taking a while.", "A fair line names the effort, not a verdict.", "keep", [opt("keep", "I am still learning it"), opt("slow", "I am too slow"), opt("quit", "I should stop")]),
    ],
  },
  "bright-side": {
    id: "bright-side",
    title: "Bright Side",
    category: "attitude",
    kind: "choice",
    goal: "Tap the kinder scene.",
    steps: ["Two short scenes appear.", "Tap the hopeful or kind one.", "Speed grows as you get them."],
    example: "A neighbour shares a lamp, or a door stays shut. Tap the shared lamp.",
    blurb: "Tap the kinder picture.",
    twists: ["Dusk light", "A quicker flash", "Birds overhead"],
    trials: [
      pack("Which scene is kinder?", "Sharing the lamp is the kind scene.", "share", [opt("share", "A neighbour shares a lamp"), opt("shut", "A door stays shut")]),
      pack("Which scene is kinder?", "Saving a seat is the kind scene.", "seat", [opt("seat", "Someone saves you a seat"), opt("leave", "The bench is pulled away")]),
    ],
  },
  "stop-signal": {
    id: "stop-signal",
    title: "Stop Signal",
    category: "mind",
    kind: "go",
    goal: "Tap on Go. Stay still when Stop appears.",
    steps: ["A green Go means tap.", "Sometimes Stop replaces it.", "If you see Stop, do not tap."],
    example: "Go stays green, so you tap. Next time Stop appears, so you wait.",
    blurb: "Tap the go. Leave the stop.",
    twists: ["A village crossing", "A sleeping cat", "A new gate"],
    trials: [pack("Tap Go. Wait on Stop.", "Stop means leave the button alone.", "tap", [], 1600)],
  },
  "hold-the-line": {
    id: "hold-the-line",
    title: "Hold the Line",
    category: "mind",
    kind: "wait",
    goal: "Wait for the larger reward.",
    steps: ["A small reward is ready now.", "Waiting brings a larger one.", "Tap the larger one when it lights."],
    example: "Leave the small coin. When the larger coin lights, take that.",
    blurb: "The larger reward is worth the wait.",
    twists: ["A brighter coin", "A longer wait", "A quiet stall"],
    trials: [pack("Wait for the larger coin.", "The larger coin is the one that arrives after the wait.", "big", [], 4000)],
  },
  "calm-pilot": {
    id: "calm-pilot",
    title: "Calm Pilot",
    category: "mind",
    kind: "rhythm",
    goal: "Tap while the ring is green.",
    steps: ["The ring turns green on the beat.", "Tap then.", "Leave it when it is dark."],
    example: "Three green beats, three taps. The dark half is a rest.",
    blurb: "Tap with the green ring.",
    twists: ["A soft gust", "A passing bird", "A wider beat"],
    trials: [pack("Tap on the green beat.", "Green is the moment to tap.", "on", [], 5200)],
  },
  "mood-dial": {
    id: "mood-dial",
    title: "Mood Dial",
    category: "mind",
    kind: "choice",
    goal: "Name the ink, not the word.",
    steps: ["A feeling word is printed in a colour.", "Ignore the word.", "Tap the colour of the ink."],
    example: "The word says Calm and the ink is amber. Tap Amber.",
    blurb: "Name the ink colour.",
    twists: ["A flip round", "Faster words", "Balloons rise"],
    trials: [
      pack("The word says Calm. What colour is the ink?", "The ink is amber, even though the word says Calm.", "amber", [opt("amber", "Amber"), opt("calm", "Calm"), opt("teal", "Teal")]),
    ],
  },
  "thought-clouds": {
    id: "thought-clouds",
    title: "Thought Clouds",
    category: "mind",
    kind: "multi",
    goal: "Tap the action clouds. Leave the worry clouds.",
    steps: ["Clouds drift with short lines.", "Tap the ones that name a next step.", "Leave the rest, then tap Done."],
    example: "Tap Write one line. Leave I can't. Then tap Done.",
    blurb: "Keep the action clouds.",
    twists: ["More clouds", "A lookalike", "A slow drift"],
    trials: [
      pack("Tap the action clouds, then Done.", "Write one line is an action. The other cloud is not.", "write", [opt("write", "Write one line", "good"), opt("cant", "I can't", "worry")], 6000),
    ],
  },
  "remote-control": {
    id: "remote-control",
    title: "Remote Control",
    category: "mind",
    kind: "choice",
    goal: "Switch to the helpful channel.",
    steps: ["Several lines appear like channels.", "Find the one that helps you take a step.", "Tap it."],
    example: "Among the noise, Start with one small piece is the helpful channel.",
    blurb: "Find the helpful channel.",
    twists: ["More channels", "Closer wording", "Static clears"],
    trials: [
      pack("Which channel helps?", "A small first piece is a step you can take.", "piece", [opt("piece", "Start with one small piece"), opt("never", "This will never work"), opt("late", "You are already late")]),
    ],
  },
  "shadow-shapes": {
    id: "shadow-shapes",
    title: "Shadow Shapes",
    category: "courage",
    kind: "choice",
    goal: "Name the harmless thing the shadow really is.",
    steps: ["A soft shadow appears.", "Read the choices.", "Tap the ordinary object it becomes."],
    example: "The lumpy shadow is a folded coat, not a stranger.",
    blurb: "The lantern shows an ordinary thing.",
    twists: ["A softer blur", "One more choice", "The lantern warms"],
    trials: [
      pack("What is this soft shadow?", "It is a folded coat on a chair.", "coat", [opt("coat", "A folded coat"), opt("bag", "A shopping bag")]),
      pack("What is this soft shadow?", "It is a houseplant by the window.", "plant", [opt("plant", "A houseplant"), opt("curtain", "A curtain")]),
    ],
  },
  "steady-pressure": {
    id: "steady-pressure",
    title: "Steady Under Pressure",
    category: "courage",
    kind: "choice",
    goal: "Answer the card before the count ends.",
    steps: ["A short sum appears.", "Tap the right total.", "The count is the pressure. The sum stays simple."],
    example: "6 + 2 is 8. Tap 8.",
    blurb: "Simple sums, a visible count.",
    twists: ["A quieter crowd", "A shorter count", "A team round"],
    trials: [
      pack("6 + 2", "6 + 2 is 8.", "8", [opt("8", "8"), opt("7", "7"), opt("9", "9")], 3500),
      pack("5 + 4", "5 + 4 is 9.", "9", [opt("9", "9"), opt("8", "8"), opt("10", "10")], 3200),
    ],
  },
  "edge-walk": {
    id: "edge-walk",
    title: "Edge Walk",
    category: "courage",
    kind: "track",
    goal: "Tap when the walker is on the green part of the bridge.",
    steps: ["A walker crosses the rope.", "Watch for the middle.", "Tap Step while the walker is in the middle."],
    example: "The walker reaches the centre. You tap Step there.",
    blurb: "Step when the walker is in the middle.",
    twists: ["A low bridge", "A wider plank", "Clouds below, same timing"],
    trials: [pack("Tap Step in the middle of the bridge.", "The middle of the crossing is the step.", "held", [], 5000)],
  },
  "lantern-path": {
    id: "lantern-path",
    title: "Lantern Path",
    category: "courage",
    kind: "order",
    goal: "Repeat the safe stones in order.",
    steps: ["Remember the order of the safe stones.", "Tap them in that same order.", "Tap Done."],
    example: "The path was Left, Middle, Right. Tap them in that order.",
    blurb: "Remember the safe stones.",
    twists: ["A dimmer lamp", "One more stone", "A second look"],
    trials: [pack("Tap Left, then Middle, then Right.", "That is the order the lamp showed.", "left|middle|right", [opt("right", "Right"), opt("left", "Left"), opt("middle", "Middle")])],
  },
  "first-word": {
    id: "first-word",
    title: "First Word",
    category: "courage",
    kind: "choice",
    goal: "Pick the short line you would say.",
    steps: ["A friendly animal is listening.", "Three short lines appear.", "Tap the clear, kind one."],
    example: "To the owl, the line is Hello, I have a question.",
    blurb: "Choose the line you would say.",
    twists: ["A new animal", "A shorter line", "A quiet porch"],
    trials: [
      pack("The owl is listening. Which line do you say?", "A clear question is enough.", "hello", [opt("hello", "Hello, I have a question"), opt("nothing", "Say nothing"), opt("later", "Maybe some other year")]),
    ],
  },
  "brave-steps": {
    id: "brave-steps",
    title: "Brave Steps",
    category: "courage",
    kind: "choice",
    goal: "Pick the next small step on the ladder.",
    steps: ["Two real-world steps appear.", "Pick the smaller one you could do today.", "Not today is allowed on the path, not as the better step here."],
    example: "Say hello to one person is smaller than give a speech. Tap the hello.",
    blurb: "Choose the next small step.",
    twists: ["A new rung", "A shorter board", "A paper map"],
    trials: [
      pack("Which step is the smaller one for today?", "Saying hello is the smaller step.", "hello", [opt("hello", "Say hello to one person"), opt("speech", "Give a long speech")]),
    ],
  },
  "vision-builder": {
    id: "vision-builder",
    title: "Vision Builder",
    category: "vision",
    kind: "order",
    goal: "Put the board pieces back in order.",
    steps: ["Remember the order of the pieces.", "Tap them from first to last.", "Tap Done."],
    example: "The board was Door, Desk, Lamp. Rebuild that order.",
    blurb: "Rebuild the board in order.",
    twists: ["More pieces", "A shorter look", "Similar frames"],
    trials: [pack("Rebuild Door, then Desk, then Lamp.", "That was the board order.", "door|desk|lamp", [opt("lamp", "Lamp"), opt("door", "Door"), opt("desk", "Desk")])],
  },
  "goal-path": {
    id: "goal-path",
    title: "Goal Path",
    category: "vision",
    kind: "choice",
    goal: "Pick the if-then that clears the obstacle.",
    steps: ["An obstacle sits on the path.", "Three plans appear.", "Tap the one that names a next action."],
    example: "If I feel stuck, then I will write the first line.",
    blurb: "Choose the plan that clears the block.",
    twists: ["Another obstacle", "A tighter move limit", "A fork in the path"],
    trials: [
      pack("The obstacle is feeling stuck. Which plan helps?", "The plan names a first line you can write.", "line", [opt("line", "If I feel stuck, I will write the first line"), opt("wait", "If I feel stuck, I will wait for a perfect day"), opt("skip", "If I feel stuck, I will drop the goal")]),
    ],
  },
  "affirmation-echo": {
    id: "affirmation-echo",
    title: "Affirmation Echo",
    category: "vision",
    kind: "order",
    goal: "Put the line back in order.",
    steps: ["Read the line.", "The words are scrambled.", "Tap them in the original order, then Done."],
    example: "I show up for this every day. Tap those words in that order.",
    blurb: "Rebuild the line.",
    twists: ["A longer line", "A decoy word", "A quicker flash"],
    trials: [pack("Rebuild: I show up today.", "The line is I, show, up, today.", "i|show|up|today", [opt("today", "today"), opt("i", "I"), opt("up", "up"), opt("show", "show")])],
  },
  "intention-archer": {
    id: "intention-archer",
    title: "Intention Archer",
    category: "vision",
    kind: "choice",
    goal: "Tap only the goal symbol.",
    steps: ["Symbols drift.", "One of them is the goal.", "Tap that one."],
    example: "The goal is the paper kite. Tap the kite, not the coin or the boot.",
    blurb: "Hit the goal symbol.",
    twists: ["Faster drift", "Closer decoys", "More symbols"],
    trials: [pack("Tap the paper kite.", "The kite is the goal symbol.", "kite", [opt("kite", "Paper kite"), opt("coin", "Coin"), opt("boot", "Boot")])],
  },
  "gratitude-catch": {
    id: "gratitude-catch",
    title: "Gratitude Catch",
    category: "vision",
    kind: "multi",
    goal: "Catch the good moments, then keep them.",
    steps: ["Good moments and plain items appear.", "Tap the good moments.", "Tap Done."],
    example: "Tap a shared meal. Leave the spare button. Then Done.",
    blurb: "Catch the good moments.",
    twists: ["Faster fall", "More items", "Recall in order"],
    trials: [pack("Tap the good moments, then Done.", "A shared meal is the good moment.", "meal", [opt("meal", "A shared meal", "good"), opt("button", "A spare button", "worry")])],
  },
  "dream-ladder": {
    id: "dream-ladder",
    title: "Dream Ladder",
    category: "vision",
    kind: "order",
    goal: "Order the steps from today toward the goal.",
    steps: ["The steps are shuffled.", "Tap the earliest step first.", "End on the goal, then Done."],
    example: "Open the notebook, write one page, share it.",
    blurb: "Order the steps toward the goal.",
    twists: ["More steps", "A dependency", "A shorter clock"],
    trials: [pack("Order the steps from first to last.", "Open the notebook comes before writing, and writing before sharing.", "open|write|share", [opt("share", "Share it"), opt("open", "Open the notebook"), opt("write", "Write one page")])],
  },
  "coin-jars": {
    id: "coin-jars",
    title: "Coin Jars",
    category: "money",
    kind: "choice",
    goal: "Sort the coin by the rule on the sign.",
    steps: ["Read the sign.", "Tap the jar that matches.", "When the sign changes, use the new rule."],
    example: "The sign says savings coins go in Savings. Tap Savings.",
    blurb: "Sort coins. Watch for a new sign.",
    twists: ["A new sign", "Faster coins", "One more jar"],
    trials: [
      pack("Sign: savings coins go in Savings.", "A savings coin belongs in the Savings jar.", "savings", [opt("savings", "Savings"), opt("fun", "Fun"), opt("needs", "Needs")]),
      pack("Sign: fun coins go in Fun.", "The sign changed. This coin goes in Fun.", "fun", [opt("fun", "Fun"), opt("savings", "Savings"), opt("giving", "Giving")]),
    ],
  },
  "deal-detective": {
    id: "deal-detective",
    title: "Deal Detective",
    category: "money",
    kind: "choice",
    goal: "Pick the better-priced offer.",
    steps: ["Two offers appear.", "Compare the price for the same amount.", "Tap the lower price."],
    example: "3 for 6 is 2 each. 1 for 3 is 3 each. Tap 3 for 6.",
    blurb: "Which offer costs less?",
    twists: ["A closer pair", "A bulk shelf", "A small coupon"],
    trials: [
      pack("Which offer costs less per item?", "3 for 6 is 2 each. 1 for 3 is 3 each.", "three", [opt("three", "3 for 6"), opt("one", "1 for 3")]),
      pack("Which offer costs less?", "8 with 2 off is 6. The other price is 7.", "off", [opt("off", "8, with 2 off"), opt("plain", "7")]),
    ],
  },
  "budget-builder": {
    id: "budget-builder",
    title: "Budget Builder",
    category: "money",
    kind: "choice",
    goal: "Pick the split that fits the jars.",
    steps: ["You have a small amount to place.", "The jars have simple targets.", "Tap the split that fits."],
    example: "10 to place: 6 needs and 4 savings fits. 10 needs and 0 savings does not.",
    blurb: "Fit the coins into the jars.",
    twists: ["A surprise bill", "One more jar", "Less spare room"],
    trials: [
      pack("Place 10. Needs wants 6. Savings wants 4. Which split fits?", "6 and 4 uses the whole 10 and meets both.", "fit", [opt("fit", "6 needs, 4 savings"), opt("over", "10 needs, 4 savings")]),
    ],
  },
  "compound-climb": {
    id: "compound-climb",
    title: "Compound Climb",
    category: "money",
    kind: "choice",
    goal: "Guess which savings plan ends higher.",
    steps: ["Two plans appear.", "Tap the one that ends with more.", "Then read the short note."],
    example: "Starting earlier with 2 a week can pass a later start of 5 a week.",
    blurb: "Which plan ends higher?",
    twists: ["A longer span", "Closer totals", "A slow bloom"],
    trials: [
      pack("Plan A starts now with 2 a week. Plan B starts much later with 5 a week. Which ends higher?", "Starting earlier often matters more than starting bigger.", "early", [opt("early", "Plan A, the early start"), opt("late", "Plan B, the later start")]),
    ],
  },
  "price-check": {
    id: "price-check",
    title: "Price Check",
    category: "money",
    kind: "study",
    goal: "Spot which price changed.",
    steps: ["Study the tags.", "They hide.", "Tap the tag that changed."],
    example: "Tea was 4, then 5. Tap Tea.",
    blurb: "Which price changed?",
    twists: ["More tags", "A smaller change", "A new shelf"],
    trials: [
      pack("Which price changed?", "Tea moved from 4 to 5.", "tea", [opt("tea", "Tea is now 5"), opt("bread", "Bread is still 3")], 5000, ["Tea 4", "Bread 3"]),
    ],
  },
  "need-or-want": {
    id: "need-or-want",
    title: "Need or Want",
    category: "money",
    kind: "choice",
    goal: "Sort the item without scolding the purchase.",
    steps: ["An item appears.", "Tap Need, Want, or Save.", "Keep the choice that fits the sign."],
    example: "The sign says rent is a Need. Tap Need.",
    blurb: "Need, want, or save.",
    twists: ["A closer call", "A faster belt", "A wider budget"],
    trials: [
      pack("Sign: rent is a need. Where does it go?", "Rent is a need on this sign.", "need", [opt("need", "Need"), opt("want", "Want"), opt("save", "Save")]),
      pack("Sign: a poster is a want. Where does it go?", "A poster is a want on this sign. Either choice can be fine in real life. Follow the sign.", "want", [opt("want", "Want"), opt("need", "Need"), opt("save", "Save")]),
    ],
  },
};

export function catalogDef(id: CatalogId): CatalogDef {
  return CATALOG[id];
}

export const CATALOG_LIST: readonly CatalogDef[] = (Object.keys(CATALOG) as CatalogId[]).map((id) => CATALOG[id]);

export const CATALOG_CATEGORIES: readonly CatalogCategory[] = ["focus", "attention", "grit", "attitude", "mind", "courage", "vision", "money"];
