// Profile details, reviews, posts and messages for the made-up members in
// `seed.ts`. Kept apart so `db:fill` can add them to a database that was
// filled before these existed.
import type { CERTIFICATIONS, PostType, SKILLS } from "@/lib/constants";

type Skill = (typeof SKILLS)[number];
type Certification = (typeof CERTIFICATIONS)[number];
type SitterExtra = [headline: string, skills: Skill[], certifications?: Certification[], minKidAge?: number];

export const SITTERS: Record<string, SitterExtra> = {
  "Jake Thompson": ["Homework first, then the backyard", ["Homework help", "Sports", "Dogs"], ["CPR"]],
  "Sofia Martinez": ["Crafts, Spanish homework and quiet evenings", ["Arts and crafts", "Spanish", "Homework help"]],
  "Ava Chen": ["Board games and banana bread", ["Cooking", "Arts and crafts"], [], 3],
  "Liam Walker": ["Good with kids who can't sit still", ["Sports", "Dogs"], [], 4],
  "Mia Patel": ["Piano practice without the fight", ["Music", "Homework help"], [], 5],
  "Noah Kim": ["Oldest of four, hard to rattle", ["Toddlers", "Bedtime", "Cooking"], ["First aid"]],
  "Emma Davis": ["I bring the craft kit", ["Arts and crafts", "Bedtime"], [], 3],
  "Chloe Bennett": ["Toddlers and bedtime are my thing", ["Toddlers", "Bedtime", "Arts and crafts"], ["CPR"]],
  "Owen Grant": ["Dog walker, math helper", ["Dogs", "Homework help"], [], 5],
  "Zoe Alvarez": ["Swim team, always outside", ["Swimming", "Sports"], ["Lifeguard"], 4],
  "Isaiah Brooks": ["Mac and cheese, then a park walk", ["Cooking", "Sports"]],
  "Lena Fischer": ["New sitter, took the Red Cross class", ["Reading", "Arts and crafts"], ["Babysitting course"], 4],
  "Nadia Rahman": ["Reading tutor with a bag of picture books", ["Reading", "Homework help"]],
  "Caleb Wright": ["Drummer, patient teacher", ["Music", "Sports"], [], 4],
  "Harper Quinn": ["Weekend mornings, cats welcome", ["Cats", "Dogs", "Reading"], [], 4],
  "Theo Marsh": ["School pickup on foot", ["Homework help", "Sports"], ["First aid"]],
  "Ivy Nolan": ["Scavenger hunts and sidewalk chalk", ["Arts and crafts", "Reading"], [], 4],
  "Eli Rosen": ["Chess for one brother, football for the other", ["Sports", "Homework help"], [], 5],
  "Nora Castillo": ["Bilingual, three years of Wednesdays", ["Spanish", "Toddlers", "Bedtime"], ["CPR", "First aid"]],
  "Simone Price": ["Bedtime stories in full voices", ["Reading", "Bedtime", "Music"]],
  "Diego Ramos": ["Half my building trusts me with their dogs", ["Dogs", "Cats"], [], 5],
  "Megan Foster": ["Four years on this street, fine with late nights", ["Bedtime", "Toddlers", "Cooking"], ["CPR"]],
  "Lucas Bae": ["Legos, violin and algebra", ["Music", "Homework help"], [], 5],
  "Abby Sinclair": ["Taught swim lessons at our pool", ["Swimming", "Toddlers"]],
  "Kofi Mensah": ["I remember the medicine and the meals", ["Dogs", "Cats"], [], 6],
  "Grace Kowalski": ["Calm at bedtime, texts updates", ["Bedtime", "Cooking"]],
  "Anish Rao": ["Cardboard robots all afternoon", ["Arts and crafts", "Homework help"], [], 6],
  "Hailey Brandt": ["I drive, so late is fine", ["Sports", "Bedtime"], ["CPR"]],
  "Ryan Osei": ["Rec basketball coach, reading helper", ["Sports", "Reading"], [], 5],
  "Leah Goldstein": ["Afternoons, fresh from the Red Cross class", ["Arts and crafts", "Reading"], ["Babysitting course"], 4],
  "Tyler Nash": ["Grilled cheese and card games", ["Cooking", "Sports"], [], 4],
  "Maddie Ortega": ["Dancer who bakes", ["Cooking", "Music"], [], 4],
  "Ella Zhang": ["Science kits, in English or Mandarin", ["Mandarin", "Homework help"], [], 4],
  "Jonah Reese": ["Two labs, three years, no lost leashes", ["Dogs", "Sports"], [], 6],
  "Paige Whitaker": ["Same two boys every Tuesday", ["Bedtime", "Homework help", "Cooking"], ["CPR"]],
  "Dev Kapoor": ["Chess, cricket and card tricks", ["Sports", "Homework help"], [], 6],
  "Sadie Lang": ["I bring watercolors and clean up after", ["Arts and crafts"], [], 3],
  "Marcus Bell": ["Pool lifeguard, weekday evenings", ["Swimming", "Sports"], ["Lifeguard", "CPR", "First aid"]],
  "Jenna Cole": ["Early riser, great for Saturday mornings", ["Sports", "Dogs"], [], 3],
  "Wes Harmon": ["Fort builder, learning guitar", ["Music", "Arts and crafts"], [], 5],
};

type FamilyExtra = [kidsAges: number[], pets?: string, houseNotes?: string];

export const FAMILIES: Record<string, FamilyExtra> = {
  "Alex Xu": [[4, 7], "One old beagle, Biscuit", "The side door sticks, push hard. Lights out at 8, and the 4-year-old wants the hallway light on. No peanuts."],
  "Maya Rodriguez": [[8], "", "Homework before screens. Snacks are in the drawer by the fridge."],
  "Lucy Park": [[3, 5], "", "Nap at 1 for the little one. The stroller is on the porch."],
  "Nick Smith": [[6], "A cat who hides", "Soccer cleats stay outside, please."],
  "Ethan King": [[2], "", "Bath at 7, two books, then bed."],
  "Ava Miller": [[5, 9], "", "The 9-year-old can read until 9."],
  "Leo Tran": [[], "Pepper, a border collie", "The leash is on the hook. She pulls near the park."],
  "Priya Shah": [[3, 6], "", "Vegetarian house. Leftovers are fair game."],
  "Tom Becker": [[], "Gus, a slow basset hound", "One scoop at 5. He'll say he hasn't eaten."],
  "Dana Whitfield": [[7], ""],
  "Marcus Hill": [[4], "", "Street parking only. The code for the gate is in our messages."],
  "Renee Coleman": [[6, 10], "", "Both can have one show after dinner."],
  "Will Novak": [[5], "Two goldfish"],
  "Anita Desai": [[6], "", "Allergic to eggs. The list is on the fridge."],
  "Jess Moreno": [[8], ""],
  "Paul Everett": [[], "Olive and Fig, two cats", "Olive takes half a pill with breakfast."],
  "Keisha Lawson": [[1, 4], ""],
  "Sam Osborne": [[7, 9], "", "Pickup is at the side entrance at 2:30."],
  "Grace Liu": [[5], ""],
  "Hannah Weiss": [[2], "", "Naps in the front bedroom, white noise on."],
  "Andre Fulton": [[10], "A golden retriever"],
  "Mei Tanaka": [[6, 8], "", "They'll ask for the trampoline. One at a time."],
  "Chris Dalton": [[9], ""],
  "Yara Haddad": [[4], "", "Buzz 4B. The elevator is slow, so allow a few minutes."],
  "Erin Holloway": [[3, 7], "", "Bedtime is 7:30 and 8:30."],
  "Raj Mehta": [[8], ""],
  "Claire Donnelly": [[2], "", "Shoes off at the door, please."],
  "Peter Yoon": [[5], ""],
  "Tasha Greene": [[], "Milo, a beagle mix", "He gets a walk and dinner. No table food."],
  "Molly Pruitt": [[4, 6], ""],
  "Vikram Iyer": [[7], "", "He's happiest with a project and a roll of tape."],
  "Laura Jennings": [[5, 8], "A corgi", "Keep the corgi off the couch if you can."],
  "Daniel Cho": [[7], ""],
  "Monique Baptiste": [[5], ""],
  "Heather Lund": [[9], ""],
  "Omar Siddiqui": [[3], ""],
  "Susan Park": [[6], "", "Mandarin practice counts as playing."],
  "Greg Tillman": [[], "Two labs, Moose and Honey", "Both need 20 minutes outside before dinner."],
  "Kim Ashford": [[6, 9], "", "Wi-Fi password is on the whiteboard."],
  "Luis Ferrer": [[4], ""],
  "Beth Nakamura": [[8], ""],
  "Karen Boyd": [[7], "", "No pool unless an adult is home."],
  "Miles Everhart": [[11], ""],
  "Tara Mullins": [[4, 6], "", "Pancake mix is above the stove."],
  "Scott Avery": [[8], ""],
};

/** For the first finished booking between the two. Pairs left out still show "Leave a review". */
export const REVIEWS: [family: string, sitter: string, rating: number, text: string][] = [
  ["Alex Xu", "Sofia Martinez", 5, "The kids made paper lanterns and were in bed on time. Already asked her back."],
  ["Alex Xu", "Jake Thompson", 5, "Homework was done and the dog was walked. He texted when he got home, too."],
  ["Alex Xu", "Ava Chen", 4, "Sweet with the kids. We came home to muffins and a slightly floury kitchen."],
  ["Alex Xu", "Noah Kim", 5, "My 4-year-old usually cries when we leave. Not this time."],
  ["Nick Smith", "Jake Thompson", 5, "On time and good with our son. They were outside the whole morning."],
  ["Maya Rodriguez", "Jake Thompson", 5, "Got through a whole math worksheet without tears."],
  ["Leo Tran", "Jake Thompson", 4, "Pepper came back tired, which is what we wanted. Ran ten minutes late but told us ahead."],
  ["Ava Miller", "Jake Thompson", 5, "Handled two kids and a power cut. We'd book him again tomorrow."],
  ["Tom Becker", "Owen Grant", 5, "Gus is slow and Owen didn't mind."],
  ["Dana Whitfield", "Zoe Alvarez", 5, "They spent three hours at the park and she packed the sunscreen herself."],
  ["Marcus Hill", "Chloe Bennett", 5, "Bedtime took ten minutes. I don't know how she did it."],
  ["Renee Coleman", "Isaiah Brooks", 5, "The mac and cheese is as good as he says."],
  ["Will Novak", "Nadia Rahman", 4, "Lots of reading. He'd have liked a bit more running around."],
  ["Jess Moreno", "Caleb Wright", 4, "Our son now wants a drum kit. Otherwise great."],
  ["Paul Everett", "Harper Quinn", 5, "Gave Olive her pill on the first try."],
  ["Sam Osborne", "Theo Marsh", 5, "Walked both kids home from school in the rain, and nobody complained."],
  ["Hannah Weiss", "Nora Castillo", 5, "Gentle and calm with our 2-year-old."],
  ["Mei Tanaka", "Eli Rosen", 4, "The boys loved him. House was a little wild when we got back."],
  ["Yara Haddad", "Simone Price", 5, "I listened from the hall for a minute. She really does do every voice."],
  ["Peter Yoon", "Megan Foster", 5, "We stayed out later than planned and she was fine with it."],
  ["Tasha Greene", "Kofi Mensah", 5, "Left a note with what Milo ate and when."],
  ["Erin Holloway", "Abby Sinclair", 5, "Great with our 3-year-old, who doesn't take to many people."],
  ["Molly Pruitt", "Grace Kowalski", 5, "Texted us twice with photos. Both kids were asleep when we got in."],
  ["Laura Jennings", "Hailey Brandt", 5, "It was after ten and she drove herself home. A big help."],
  ["Daniel Cho", "Ryan Osei", 4, "Read three chapters together. We'd have him again."],
  ["Heather Lund", "Tyler Nash", 5, "Grilled cheese was a hit."],
  ["Kim Ashford", "Paige Whitaker", 5, "The boys ask for her by name."],
  ["Karen Boyd", "Marcus Bell", 5, "Careful around the water, which matters to us."],
  ["Tara Mullins", "Jenna Cole", 5, "Showed up at 8:30 on a Saturday, wide awake."],
];

interface PostSeed {
  neighborhood: string;
  author: string;
  type: PostType;
  hoursAgo: number;
  text: string;
  /** Next time this weekday comes around, for "need a sitter" posts. */
  weekday?: number;
  startTime?: string;
  endTime?: string;
  replies?: [author: string, text: string][];
}

export const POSTS: PostSeed[] = [
  {
    neighborhood: "Virginia-Highland", author: "Lucy Park", type: "need-sitter", hoursAgo: 3,
    text: "Looking for someone Saturday evening for two kids, 3 and 5. Dinner's already made.",
    weekday: 6, startTime: "17:30", endTime: "21:00",
    replies: [["Sofia Martinez", "I'm free then! Send me a request."], ["Maya Rodriguez", "Sofia was great with ours."]],
  },
  {
    neighborhood: "Virginia-Highland", author: "Jake Thompson", type: "available", hoursAgo: 20,
    text: "I added some extra Wednesday hours next week if anyone needs help with homework.",
    replies: [["Nick Smith", "Just what we need. Sending you a request."]],
  },
  {
    neighborhood: "Virginia-Highland", author: "Ava Miller", type: "recommendation", hoursAgo: 52,
    text: "If your kids like baking, book Ava Chen. Ours haven't stopped talking about the banana bread.",
  },
  {
    neighborhood: "Virginia-Highland", author: "Ethan King", type: "question", hoursAgo: 75,
    text: "What do people do about tipping for late nights? First time booking past 10.",
    replies: [["Alex Xu", "We round up to the next hour."], ["Lucy Park", "Same, and we send leftovers home."]],
  },
  {
    neighborhood: "Virginia-Highland", author: "Leo Tran", type: "question", hoursAgo: 140,
    text: "Does anyone's sitter also do dog walks at lunch in the summer?",
    replies: [["Liam Walker", "I do! Once school's out."]],
  },
  {
    neighborhood: "Inman Park", author: "Priya Shah", type: "recommendation", hoursAgo: 30,
    text: "Chloe got both of ours to sleep by 8. Book her before I do.",
    replies: [["Marcus Hill", "Too late, I have her next weekend."]],
  },
  {
    neighborhood: "Inman Park", author: "Zoe Alvarez", type: "available", hoursAgo: 66,
    text: "Swim season is over, so my Saturday mornings are open again.",
  },
  {
    neighborhood: "Dunmoor", author: "Claire Donnelly", type: "need-sitter", hoursAgo: 8,
    text: "Need a couple of hours Friday so we can go to the school play. One toddler, early bedtime.",
    weekday: 5, startTime: "18:00", endTime: "20:30",
    replies: [["Megan Foster", "I'm booked Friday but Abby might be around."]],
  },
  {
    neighborhood: "Dunmoor", author: "Peter Yoon", type: "question", hoursAgo: 90,
    text: "Is there a good spot on Dunmoor Way for teaching a kid to ride a bike?",
    replies: [["Raj Mehta", "The cul-de-sac at the end. Everyone learns there."]],
  },
];

/** Under the first accepted, upcoming booking between the two. */
export const MESSAGES: { family: string; sitter: string; lines: [from: "family" | "sitter", text: string][] }[] = [
  {
    family: "Alex Xu", sitter: "Sofia Martinez",
    lines: [
      ["family", "Hi Sofia! Biscuit will bark for a minute when you knock. He's all talk."],
      ["sitter", "Haha okay. Should I bring the lantern stuff again?"],
      ["family", "Yes please, they've been asking."],
    ],
  },
  {
    family: "Maya Rodriguez", sitter: "Jake Thompson",
    lines: [
      ["sitter", "Is it okay if I come five minutes early? Practice ends sooner that day."],
      ["family", "That works. There's a math quiz on Friday, so a little practice would be great."],
    ],
  },
];

/** People still waiting for a neighbor to approve them. */
export const WAITING = {
  neighborhood: "Virginia-Highland",
  family: { name: ["Tessa", "Morgan"], street: "61 Todd Rd NE" },
  sitter: { name: ["Ben", "Alder"], street: "143 Maiden Ln NE", age: 14, bio: "I look after my little sister after school and want to start sitting for neighbors." },
} as const;

export const REPORT = {
  reporter: "Nick Smith",
  post: "What do people do about tipping",
  reason: "Not a big deal, but could we keep talk about money off the feed?",
};
