// Made-up members for the neighborhoods that have nobody in `seed.ts`, put
// together from the lists below. The same list of neighborhoods always gives
// the same people, which is how `db:fill` knows them from real members.
import type { CERTIFICATIONS, SKILLS } from "@/lib/constants";
import { placeKey } from "@/lib/seed-data/neighborhoods";

const FIRST_NAMES = [
  "Aaliyah", "Adam", "Aisha", "Amelia", "Andrew", "Anna", "Arjun", "Asher", "Audrey", "Bella", "Ben", "Brianna", "Brooke", "Caroline",
  "Carter", "Charlotte", "Claire", "Cole", "Daniela", "David", "Dominic", "Eleanor", "Elijah", "Emily", "Eva", "Evan", "Fatima", "Felix",
  "Gabriel", "Gemma", "Hana", "Henry", "Hudson", "Imani", "Isabel", "Jada", "Jasmine", "Jaylen", "Joel", "Josie", "Julia", "Kayla",
  "Kiara", "Layla", "Levi", "Lily", "Logan", "Malik", "Mateo", "Max", "Micah", "Naomi", "Nathan", "Neha", "Nina", "Olivia",
  "Oscar", "Parker", "Phoebe", "Quincy", "Rachel", "Reid", "Rohan", "Ruby", "Samir", "Sean", "Stella", "Tessa", "Trevor", "Valerie",
  "Victor", "Violet", "Willa", "Xavier", "Yusuf", "Zara",
];
const FAMILY_FIRST_NAMES = [
  "Allison", "Amit", "Angela", "Anthony", "Ben", "Bianca", "Brian", "Camille", "Carlos", "Christine", "Colin", "Danielle", "Deepa", "Derek",
  "Diane", "Elena", "Eric", "Faith", "Gloria", "Hassan", "Heidi", "Ian", "Jamal", "Janelle", "Jason", "Jen", "Joanna", "Jorge",
  "Kate", "Kevin", "Lauren", "Lindsay", "Malcolm", "Maria", "Matt", "Melissa", "Michelle", "Min", "Nadine", "Natalie", "Nikhil", "Patrick",
  "Rebecca", "Robert", "Sanjay", "Sarah", "Shauna", "Stephanie", "Steve", "Tim", "Tracy", "Vanessa", "Wendy", "Zach",
];
const LAST_NAMES = [
  "Abrams", "Adeyemi", "Aguilar", "Anderson", "Banerjee", "Barnes", "Bauer", "Bishop", "Blake", "Boateng", "Brennan", "Burke", "Caldwell",
  "Carrillo", "Chandler", "Choi", "Clarke", "Collins", "Cooper", "Cruz", "Dawson", "Delgado", "Dixon", "Dorsey", "Ellis", "Farley",
  "Fields", "Fleming", "Flores", "Fong", "Garner", "Gibson", "Gomez", "Gordon", "Hale", "Hassan", "Hayes", "Henson", "Hoffman", "Huang",
  "Ingram", "Jacobs", "Joshi", "Keller", "Khan", "Lambert", "Larson", "Le", "Lopez", "Lowe", "Maddox", "Marino", "McCall", "McKenna",
  "Meyer", "Moss", "Murphy", "Myers", "Nair", "Nguyen", "Norris", "Obi", "Okafor", "Olsen", "Pace", "Parrish", "Perry", "Pham", "Pierce",
  "Porter", "Quintero", "Ramsey", "Reddy", "Rhodes", "Rivera", "Rowe", "Russo", "Salazar", "Sanders", "Schultz", "Sharma", "Shaw", "Singh",
  "Stanton", "Stein", "Stokes", "Sutton", "Tate", "Torres", "Tucker", "Vance", "Vargas", "Wagner", "Watts", "Weaver", "Webb", "Wong",
  "Woods", "Yates", "Zimmerman",
];
const STREETS = [
  "Oak Hollow Ln", "Maple Ridge Dr", "Fox Run Ct", "Willow Bend Way", "Stonebrook Dr", "Laurel Hill Ct", "Birch Creek Ln", "Dogwood Trl",
  "Magnolia Way", "Summit View Dr", "Brookside Ct", "Hickory Pass", "Cedar Glen Way", "Meadowlark Ln", "Garden Gate Ct", "Autumn Ridge Trl",
];

type SitterKind = {
  headline: string;
  bio: string;
  skills: (typeof SKILLS)[number][];
  certifications?: (typeof CERTIFICATIONS)[number][];
  ages: number[];
  minKidAge: number;
  pets?: boolean;
};

const SITTER_KINDS: SitterKind[] = [
  { headline: "Soccer in the yard, then homework", bio: "I play midfield for my school and help coach the under-8s. I like to get kids outside before we sit down to homework.", skills: ["Sports", "Homework help"], ages: [15, 16, 17], minKidAge: 4 },
  { headline: "Picture books and early bedtimes", bio: "I volunteer at story hour at the library. I'm used to little ones who want the same book five times.", skills: ["Reading", "Bedtime", "Toddlers"], ages: [15, 16, 17], minKidAge: 2 },
  { headline: "Took the babysitting course, ready to start", bio: "I finished a babysitting course this summer and I look after my cousins a lot. I live a short walk from most of the neighborhood.", skills: ["Arts and crafts", "Reading"], certifications: ["Babysitting course"], ages: [14, 15], minKidAge: 4 },
  { headline: "I cook dinner and do the dishes", bio: "Pasta, quesadillas and scrambled eggs are my regulars. The kitchen will be clean when you get back.", skills: ["Cooking", "Bedtime"], ages: [16, 17], minKidAge: 3 },
  { headline: "Lifeguard, comfortable around pools", bio: "I lifeguard at a neighborhood pool every summer. I'm careful near water and I don't look at my phone.", skills: ["Swimming", "Sports"], certifications: ["Lifeguard", "CPR"], ages: [16, 17], minKidAge: 3 },
  { headline: "Math help that doesn't end in tears", bio: "I'm on the math team and I tutor two middle schoolers. I can explain fractions at least four ways.", skills: ["Homework help"], ages: [15, 16, 17], minKidAge: 6 },
  { headline: "Paint, glue and a drop cloth", bio: "I take art at school and bring my own supplies. I also bring the drop cloth.", skills: ["Arts and crafts"], ages: [14, 15, 16], minKidAge: 3 },
  { headline: "Dogs, cats and one very old rabbit", bio: "We've always had animals at home. I'm fine with big dogs, shy cats and giving pills.", skills: ["Dogs", "Cats"], ages: [14, 15, 16, 17], minKidAge: 5, pets: true },
  { headline: "Oldest of three", bio: "I've been putting my brother and sister to bed for years. Meltdowns don't scare me.", skills: ["Toddlers", "Bedtime", "Cooking"], ages: [16, 17], minKidAge: 1 },
  { headline: "Guitar, piano and a lot of patience", bio: "I play guitar and piano and can sit with kids while they practice. I know when to call it a day, too.", skills: ["Music", "Homework help"], ages: [15, 16, 17], minKidAge: 5 },
  { headline: "Se habla español", bio: "I speak Spanish at home and English at school. I can do bedtime stories in either one.", skills: ["Spanish", "Reading", "Bedtime"], ages: [15, 16, 17], minKidAge: 2 },
  { headline: "Mandarin practice, or just Uno", bio: "I speak Mandarin with my grandparents and can practice with your kids. We can also just play Uno.", skills: ["Mandarin", "Homework help"], ages: [15, 16, 17], minKidAge: 4 },
  { headline: "Board games over screens", bio: "I bring two or three games in my backpack. I've lost to plenty of six-year-olds and I'm fine with it.", skills: ["Reading", "Arts and crafts"], ages: [14, 15, 16], minKidAge: 5 },
  { headline: "CPR certified and calm", bio: "I took a CPR class because I sit for a baby cousin. I'll text you when the kids are asleep.", skills: ["Toddlers", "Bedtime"], certifications: ["CPR", "First aid"], ages: [16, 17], minKidAge: 1 },
  { headline: "I walk dogs before dinner", bio: "I walk three dogs on my street already. I can feed them, give them water and send you a photo.", skills: ["Dogs", "Sports"], ages: [14, 15, 16], minKidAge: 6, pets: true },
  { headline: "Baker with a small mess", bio: "Cookies, muffins and pancakes with the kids doing the stirring. I clean up as we go, mostly.", skills: ["Cooking", "Arts and crafts"], ages: [15, 16, 17], minKidAge: 4 },
  { headline: "Runs cross-country, chases toddlers", bio: "I run cross-country, so I can keep up. A trip to the playground is always on the list.", skills: ["Sports", "Toddlers"], ages: [15, 16, 17], minKidAge: 2 },
  { headline: "Forts, tents and flashlight stories", bio: "I'm in scouts and I like building things. Give me couch cushions and a blanket and we're set.", skills: ["Arts and crafts", "Reading"], certifications: ["First aid"], ages: [14, 15, 16], minKidAge: 4 },
  { headline: "Reads aloud, does the voices", bio: "I'm in the school play every year. Bedtime stories take a little longer with me because of the voices.", skills: ["Reading", "Music", "Bedtime"], ages: [15, 16, 17], minKidAge: 3 },
  { headline: "Science projects at the kitchen table", bio: "Volcanoes, slime and paper bridges. I check with you first about anything that stains.", skills: ["Homework help", "Arts and crafts"], ages: [15, 16, 17], minKidAge: 5 },
  { headline: "Late nights are fine", bio: "I live close by and my parents can pick me up, so a late dinner isn't a problem. I'll have the kids in bed on time.", skills: ["Bedtime", "Cooking"], ages: [16, 17], minKidAge: 3 },
  { headline: "Basketball in the driveway", bio: "I play on the school team and help at the summer camp. I'm best with kids who don't like sitting still.", skills: ["Sports"], ages: [15, 16, 17], minKidAge: 6 },
  { headline: "Good with shy kids", bio: "I was a shy kid, so I don't rush anyone. We'll start with Legos and go from there.", skills: ["Arts and crafts", "Toddlers"], ages: [14, 15, 16], minKidAge: 3 },
  { headline: "Spelling words and card tricks", bio: "I'll go through the spelling list and then teach your kid a card trick. Reading together works, too.", skills: ["Homework help", "Reading"], ages: [14, 15, 16], minKidAge: 6 },
  { headline: "Pet sitter for our street", bio: "I look after cats and dogs when neighbors go away. I keep a note of meals and walks so you can check.", skills: ["Cats", "Dogs"], ages: [15, 16, 17], minKidAge: 5, pets: true },
  { headline: "Swim lessons in summer, sitting all year", bio: "I help teach the beginner swim class. Kids who are nervous about new things usually do okay with me.", skills: ["Swimming", "Toddlers"], certifications: ["CPR"], ages: [16, 17], minKidAge: 2 },
];

type Hours = [weekday: number, startTime: string, endTime: string];
const AFTERNOONS: Hours[][] = [
  [[1, "15:30", "18:30"], [3, "15:30", "18:30"]],
  [[2, "16:00", "19:00"], [4, "16:00", "19:00"]],
  [[1, "16:00", "18:30"], [4, "15:30", "18:30"]],
  [[3, "15:30", "19:00"]],
  [[2, "15:30", "18:00"], [5, "15:30", "17:30"]],
];
const WEEKENDS: Hours[][] = [
  [[5, "18:00", "22:30"]],
  [[6, "17:00", "22:00"]],
  [[5, "17:30", "22:00"], [6, "17:30", "22:30"]],
  [[6, "09:00", "13:00"]],
  [[0, "12:00", "17:00"]],
  [[6, "10:00", "15:00"], [0, "13:00", "17:00"]],
];

type FamilyKind = { kidsAges: number[]; pets?: string; houseNotes?: string };
const FAMILY_KINDS: FamilyKind[] = [
  { kidsAges: [4], houseNotes: "Bedtime is 7:30, with one book." },
  { kidsAges: [6, 9], houseNotes: "Homework before screens." },
  { kidsAges: [2, 5], houseNotes: "The little one naps at 1." },
  { kidsAges: [7] },
  { kidsAges: [3, 7], pets: "A friendly old lab", houseNotes: "Please keep the back gate shut." },
  { kidsAges: [8, 10], houseNotes: "They can bike as far as the stop sign." },
  { kidsAges: [5], pets: "Two cats", houseNotes: "The cats stay inside, whatever they tell you." },
  { kidsAges: [1], houseNotes: "Bottles are on the top shelf of the fridge." },
  { kidsAges: [9] },
  { kidsAges: [6], houseNotes: "Allergic to tree nuts. The list is on the fridge." },
  { kidsAges: [4, 6], houseNotes: "Shoes off at the door, please." },
  { kidsAges: [10], pets: "A terrier who barks at the mail", houseNotes: "One show after dinner is fine." },
  { kidsAges: [3], houseNotes: "The hallway light stays on at night." },
  { kidsAges: [7, 11] },
  { kidsAges: [8], houseNotes: "Snacks are in the drawer next to the stove." },
];

const REVIEWS: [rating: number, text: string][] = [
  [5, "On time, and the kids were happy when we got home."],
  [5, "We got a text when everyone was asleep. Will book again."],
  [5, "Our youngest asked when the next visit is."],
  [4, "Good evening overall. Bedtime ran a little late."],
  [5, "The house was tidier than when we left."],
  [5, "Listened to all our instructions and asked good questions."],
  [4, "Friendly and careful. A bit quiet at first, but that passed."],
  [5, "Easy to book and lives two streets over, which helps."],
  [5, "Phone stayed away the whole time. We noticed."],
  [4, "Good sitter. We'd have liked a bit more time outside."],
  [5, "Our kid is slow to warm up and was laughing in ten minutes."],
  [5, "Third time we've asked someone from the neighborhood, and the best one so far."],
];

type Name = [first: string, last: string];
type Family = { name: Name; street: string; kidsAges: number[]; pets: string; houseNotes: string };
type Sitter = {
  name: Name;
  street: string;
  age: number;
  monthsPast: number; // since their birthday
  years: number;
  headline: string;
  bio: string;
  skills: string[];
  certifications: string[];
  minKidAge: number;
  rates: number[]; // in the order of SERVICE_TYPES
  hours: Hours[];
};
type Sit = {
  family: Family;
  sitter: Sitter;
  weeks: number;
  hours: Hours;
  status: "accepted" | "pending";
  serviceCategory: "1 Kid" | "2 Kids";
  review?: [rating: number, text: string];
};
type Place = { name: string; zip: string };

/** Random numbers that come out the same for the same text (FNV-1a into mulberry32). */
function randomFrom(text: string) {
  let seed = 2166136261;
  for (const c of text) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 2 to 5 sitters and 2 to 6 families for each place, with a few bookings between them. */
export function makeCrowd<P extends Place>(places: P[], takenNames: string[]) {
  const taken = new Set(takenNames);

  return places.map((neighborhood) => {
    const random = randomFrom(placeKey(neighborhood));
    const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
    const pick = <T>(list: readonly T[]) => list[int(0, list.length - 1)];
    const pickSome = <T>(list: readonly T[], n: number) => {
      const left = [...list];
      return Array.from({ length: n }, () => left.splice(int(0, left.length - 1), 1)[0]);
    };
    const nameFor = (first: string): Name => {
      for (;;) {
        const last = pick(LAST_NAMES);
        if (taken.has(`${first} ${last}`)) continue;
        taken.add(`${first} ${last}`);
        return [first, last];
      }
    };
    const street = () => `${int(1, 98) * 5 + 100} ${pick(STREETS)}`;

    const sitterCount = pick([2, 2, 3, 3, 3, 4, 4, 5]);
    const firstNames = pickSome(FIRST_NAMES, sitterCount);
    const sitters = pickSome(SITTER_KINDS, sitterCount).map((kind, i): Sitter => {
      const { headline, bio, skills, certifications = [], minKidAge, pets } = kind;
      const age = pick(kind.ages);
      const rate = age - 2 + int(0, 2);
      return {
        name: nameFor(firstNames[i]), street: street(), age, monthsPast: int(1, 10), years: age < 16 ? 1 : age - 14,
        headline, bio, skills, certifications, minKidAge,
        rates: [rate, rate + 3, ...(pets ? [rate - 6, rate - 3] : [])],
        // The first sitter has both kinds of hours, so every neighborhood has some of each.
        hours: i === 0 ? [...pick(AFTERNOONS), ...pick(WEEKENDS)] : i === 1 ? pick(WEEKENDS) : pick([...AFTERNOONS, ...WEEKENDS]),
      };
    });

    const familyCount = int(2, 6);
    const familyNames = pickSome(FAMILY_FIRST_NAMES, familyCount);
    const families = pickSome(FAMILY_KINDS, familyCount).map(
      ({ kidsAges, pets = "", houseNotes = "" }, i): Family => ({ name: nameFor(familyNames[i]), street: street(), kidsAges, pets, houseNotes }),
    );

    // At most one booking a family, each in a week of its own, so none of them overlap.
    const reviews = pickSome(REVIEWS, families.length);
    const bookings = families.flatMap((family, i): Sit[] => {
      const fits = sitters.filter((s) => s.minKidAge <= Math.min(...family.kidsAges));
      if (fits.length === 0 || random() < 0.25) return [];
      const sitter = pick(fits);
      const upcoming = i === 0;
      return [
        {
          family,
          sitter,
          weeks: upcoming ? int(0, 1) : -(i + 1),
          hours: pick(sitter.hours),
          status: upcoming && random() < 0.4 ? "pending" : "accepted",
          serviceCategory: family.kidsAges.length > 1 ? "2 Kids" : "1 Kid",
          review: upcoming || random() < 0.2 ? undefined : reviews[i],
        },
      ];
    });

    return { neighborhood, families, sitters, bookings };
  });
}
