import bcrypt from "bcryptjs";
import dayjs from "dayjs";
import {
  User,
  State,
  Neighborhood,
  Customer,
  Provider,
  Availability,
  Booking,
  InfoRequest,
  Message,
  Notification,
  Post,
  Report,
  Review,
  type IBooking,
  type ICustomer,
  type IProvider,
} from "@/models";
import { hasEnded } from "@/lib/booking-rules";
import { SERVICE_TYPES } from "@/lib/constants";
import { localNow, today } from "@/lib/time";
import { FAMILIES, MESSAGES, POSTS, REPORT, REVIEWS, SITTERS, WAITING } from "@/lib/seed-data/extras";
import { makeCrowd } from "@/lib/seed-data/crowd";
import { NEIGHBORHOODS, placeKey } from "@/lib/seed-data/neighborhoods";
import qaStates from "@/lib/seed-data/qa-states.json";

const DEMO_PASSWORD = "Neighbor1!";

// Every date below is relative to the day the seed runs. Fixed dates left the
// demo with no openings and no upcoming bookings once they had passed.
const iso = today;

/** The given weekday (0 = Sunday), `weeks` away: 0 is the next one after today, -1 the one before that. */
function onWeekday(weekday: number, weeks: number): string {
  const daysAhead = ((weekday - dayjs(today()).day() + 6) % 7) + 1;
  return iso(daysAhead + weeks * 7);
}

const emailFor = (name: string) => `${name.replace(" ", ".")}@email.com`.toLowerCase();

const birthdayFor = (age: number, monthsPast: number) =>
  dayjs(today()).subtract(age, "year").subtract(monthsPast, "month").format("YYYY-MM-DD");

type Hours = [weekday: number, startTime: string, endTime: string, repeats?: "weekly" | "biweekly"];

interface SitterSeed {
  name: [first: string, last: string];
  street: string;
  age: number;
  years: number; // babysitting experience
  bio: string;
  rates: [kid1: number, kids2: number, pet1?: number, pets2?: number];
  hours: Hours[];
}

interface NeighborhoodSeed {
  name: string;
  families: [first: string, last: string, street: string][];
  sitters: SitterSeed[];
}

const CAST: NeighborhoodSeed[] = [
  {
    name: "Virginia-Highland",
    families: [
      ["Alex", "Xu", "742 Virginia Ave NE"],
      ["Maya", "Rodriguez", "120 St. Charles Ave NE"],
      ["Lucy", "Park", "455 Amsterdam Ave NE"],
      ["Nick", "Smith", "89 Greenwood Ave NE"],
      ["Ethan", "King", "310 Barnett St NE"],
      ["Ava", "Miller", "17 Rosedale Rd NE"],
      ["Leo", "Tran", "260 Ponce de Leon Pl NE"],
    ],
    sitters: [
      {
        name: ["Jake", "Thompson"], street: "335 Drewry St NE", age: 16, years: 2,
        bio: "Hi neighbors! I'm a junior at Midtown High School and I've been babysitting for families on our street for two years. CPR certified, happy to help with homework, and great with pets too.",
        rates: [15, 18, 8, 12],
        hours: [[2, "15:30", "18:00"], [4, "16:00", "19:00"], [6, "10:00", "13:00"], [6, "17:00", "22:00"]],
      },
      {
        name: ["Sofia", "Martinez"], street: "128 Los Angeles Ave NE", age: 16, years: 2,
        bio: "Sophomore at Midtown High, weekend and evening sitter. I love arts and crafts and can help with Spanish homework.",
        rates: [15, 18],
        hours: [[1, "16:00", "19:00"], [3, "16:00", "19:00"], [6, "17:00", "22:30"]],
      },
      {
        name: ["Ava", "Chen"], street: "214 N Highland Ave NE", age: 15, years: 1,
        bio: "Freshman who loves board games and baking with kids. Weekend afternoons are my specialty.",
        rates: [14, 17],
        hours: [[6, "09:00", "14:00"], [0, "13:00", "17:00"]],
      },
      {
        name: ["Liam", "Walker"], street: "88 Lanier Blvd NE", age: 16, years: 2,
        bio: "Soccer coach's assistant and experienced with energetic kids. Happy to walk to any home in the neighborhood.",
        rates: [16, 19, 9],
        hours: [[3, "17:00", "20:00"], [5, "17:00", "22:00"]],
      },
      {
        name: ["Mia", "Patel"], street: "512 Brookridge Dr NE", age: 15, years: 1,
        bio: "Piano player and patient homework helper. Fridays after school work great for me.",
        rates: [14, 16],
        hours: [[5, "15:00", "19:00"], [6, "10:00", "14:00"]],
      },
      {
        name: ["Noah", "Kim"], street: "77 Arcadia Ave NE", age: 17, years: 4,
        bio: "Senior with three younger siblings, so I've been on kid duty my whole life. First aid certified.",
        rates: [17, 20, 10, 14],
        hours: [[0, "12:00", "18:00"], [1, "16:00", "18:30"], [5, "18:00", "23:00"]],
      },
      {
        name: ["Emma", "Davis"], street: "402 Hudson Dr NE", age: 16, years: 2,
        bio: "Thursday evening sitter. I bring my own craft kit and leave the kitchen cleaner than I found it.",
        rates: [15, 18],
        hours: [[4, "16:00", "20:00"]],
      },
    ],
  },
  {
    name: "Inman Park",
    families: [
      ["Priya", "Shah", "884 Edgewood Ave NE"],
      ["Tom", "Becker", "71 Spruce St NE"],
      ["Dana", "Whitfield", "190 Elizabeth St NE"],
      ["Marcus", "Hill", "46 Druid Cir NE"],
    ],
    sitters: [
      {
        name: ["Chloe", "Bennett"], street: "203 Hurt St NE", age: 17, years: 3,
        bio: "I run the craft table at the spring festival every year. Good with toddlers and bedtime.",
        rates: [17, 20],
        hours: [[2, "16:00", "19:00"], [5, "18:00", "22:30"], [6, "17:00", "22:00"]],
      },
      {
        name: ["Owen", "Grant"], street: "57 Waverly Way NE", age: 15, years: 1,
        bio: "I walk three dogs on my block already and can help with math homework.",
        rates: [14, 17, 9, 13],
        hours: [[1, "15:30", "18:00"], [3, "15:30", "18:00"], [0, "10:00", "15:00"]],
      },
      {
        name: ["Zoe", "Alvarez"], street: "118 Austin Ave NE", age: 16, years: 2,
        bio: "Swim team, lifeguard certified. I like getting kids outside.",
        rates: [16, 19],
        hours: [[4, "16:00", "19:30"], [6, "09:00", "13:00"]],
      },
    ],
  },
  {
    name: "Grant Park",
    families: [
      ["Renee", "Coleman", "512 Cherokee Ave SE"],
      ["Will", "Novak", "655 Ormond St SE"],
      ["Anita", "Desai", "408 Oakland Ave SE"],
    ],
    sitters: [
      {
        name: ["Isaiah", "Brooks"], street: "340 Grant St SE", age: 17, years: 3,
        bio: "Oldest of four. I cook a solid mac and cheese and know every trail in the park.",
        rates: [16, 20, 10],
        hours: [[3, "16:00", "20:00"], [5, "17:30", "22:30"], [0, "13:00", "18:00"]],
      },
      {
        name: ["Lena", "Fischer"], street: "729 Hill St SE", age: 14, years: 1,
        bio: "Red Cross babysitting course last summer. I'm best with kids 4 and up.",
        rates: [12, 15],
        hours: [[2, "15:30", "18:00"], [4, "15:30", "18:00"]],
      },
      {
        name: ["Nadia", "Rahman"], street: "281 Sydney St SE", age: 16, years: 2,
        bio: "I tutor reading at the library and always bring a stack of picture books.",
        rates: [15, 18],
        hours: [[1, "16:00", "19:00"], [6, "16:00", "21:30"]],
      },
    ],
  },
  {
    name: "Kirkwood",
    families: [
      ["Jess", "Moreno", "1840 Hosea L Williams Dr SE"],
      ["Paul", "Everett", "92 Howard St NE"],
      ["Keisha", "Lawson", "215 Murray Hill Ave NE"],
    ],
    sitters: [
      {
        name: ["Caleb", "Wright"], street: "134 Warren St NE", age: 16, years: 2,
        bio: "Drummer and patient teacher. I have two little cousins I watch most Sundays.",
        rates: [14, 17],
        hours: [[2, "16:00", "19:00"], [5, "17:00", "21:30"]],
      },
      {
        name: ["Harper", "Quinn"], street: "61 Clay St SE", age: 15, years: 1,
        bio: "Cat person who also likes dogs. Free most weekend mornings.",
        rates: [13, 16, 8, 11],
        hours: [[6, "08:30", "13:00"], [0, "09:00", "13:00"]],
      },
    ],
  },
  {
    name: "Candler Park",
    families: [
      ["Sam", "Osborne", "1452 McLendon Ave NE"],
      ["Grace", "Liu", "377 Oakdale Rd NE"],
    ],
    sitters: [
      {
        name: ["Theo", "Marsh"], street: "508 Clifton Rd NE", age: 17, years: 4,
        bio: "Eagle Scout and first aid certified. I can do school pickup on foot.",
        rates: [17, 21],
        hours: [[1, "14:45", "18:00"], [3, "14:45", "18:00"], [6, "17:30", "22:30"]],
      },
      {
        name: ["Ivy", "Nolan"], street: "266 Mell Ave NE", age: 15, years: 1,
        bio: "I love puzzles, chalk drawing and making up scavenger hunts.",
        rates: [13, 16],
        hours: [[4, "15:30", "18:30"], [0, "12:00", "17:00", "biweekly"]],
      },
    ],
  },
  {
    name: "Morningside/Lenox Park",
    families: [
      ["Hannah", "Weiss", "1201 E Rock Springs Rd NE"],
      ["Andre", "Fulton", "844 Wildwood Rd NE"],
      ["Mei", "Tanaka", "1033 Cumberland Rd NE"],
    ],
    sitters: [
      {
        name: ["Eli", "Rosen"], street: "967 Plymouth Rd NE", age: 16, years: 2,
        bio: "Chess club and flag football. Good with brothers who need to burn off energy.",
        rates: [16, 20],
        hours: [[2, "16:00", "19:00"], [5, "18:00", "22:00"]],
      },
      {
        name: ["Nora", "Castillo"], street: "1318 Lanier Pl NE", age: 17, years: 3,
        bio: "Bilingual in Spanish and English. Three years of regular Wednesday sits.",
        rates: [17, 20, 10],
        hours: [[3, "15:30", "19:00"], [6, "11:00", "16:00"]],
      },
    ],
  },
  {
    name: "Midtown",
    families: [
      ["Chris", "Dalton", "77 12th St NE"],
      ["Yara", "Haddad", "905 Juniper St NE"],
    ],
    sitters: [
      {
        name: ["Simone", "Price"], street: "250 8th St NE", age: 17, years: 3,
        bio: "Theater kid. I do every voice when I read out loud.",
        rates: [18, 22],
        hours: [[4, "16:30", "20:00"], [5, "18:00", "23:00"]],
      },
      {
        name: ["Diego", "Ramos"], street: "811 Argonne Ave NE", age: 16, years: 1,
        bio: "I dog-sit for half my building and I'm saving up for a camera.",
        rates: [15, 18, 9, 13],
        hours: [[1, "16:00", "19:00"], [0, "10:00", "16:00"]],
      },
    ],
  },
  // Neighborhoods from the old QA site
  {
    name: "Dunmoor",
    families: [["Erin", "Holloway", "115 Dunmoor Ct"], ["Raj", "Mehta", "240 Dunmoor Way"], ["Claire", "Donnelly", "318 Dunmoor Way"], ["Peter", "Yoon", "52 Dunmoor Ct"], ["Tasha", "Greene", "406 Dunmoor Way"]],
    sitters: [
      {
        name: ["Megan", "Foster"], street: "133 Dunmoor Ct", age: 17, years: 4,
        bio: "I've babysat on this street since middle school. CPR certified, and I don't mind a late night.",
        rates: [16, 19, 9],
        hours: [[2, "15:30", "18:30"], [5, "17:30", "23:00"], [6, "16:00", "22:30"]],
      },
      {
        name: ["Lucas", "Bae"], street: "271 Dunmoor Way", age: 15, years: 1,
        bio: "Violin, Legos and backyard soccer. I can help with math through algebra.",
        rates: [13, 16],
        hours: [[1, "16:00", "18:30"], [3, "16:00", "18:30"], [0, "13:00", "17:00"]],
      },
      {
        name: ["Abby", "Sinclair"], street: "350 Dunmoor Way", age: 16, years: 2,
        bio: "I taught swim lessons at the neighborhood pool last summer and I love toddlers.",
        rates: [15, 18],
        hours: [[4, "15:30", "19:00"], [6, "09:00", "14:00"]],
      },
      {
        name: ["Kofi", "Mensah"], street: "88 Dunmoor Ct", age: 14, years: 1,
        bio: "I walk dogs before dinner most days and I'm good at remembering medicine and meals.",
        rates: [12, 14, 8, 11],
        hours: [[1, "16:30", "18:30"], [2, "16:30", "18:30"], [4, "16:30", "18:30"]],
      },
    ],
  },
  {
    name: "Hampton Hall",
    families: [["Molly", "Pruitt", "410 Hampton Hall Way"], ["Vikram", "Iyer", "95 Hampton Hall Ct"]],
    sitters: [
      {
        name: ["Grace", "Kowalski"], street: "221 Hampton Hall Way", age: 16, years: 2,
        bio: "Middle of five kids. I'm calm at bedtime and I always text updates.",
        rates: [15, 19],
        hours: [[3, "16:00", "19:30"], [5, "18:00", "22:30"]],
      },
      {
        name: ["Anish", "Rao"], street: "64 Hampton Hall Ct", age: 15, years: 1,
        bio: "Robotics club. I can keep a seven-year-old busy with cardboard and tape for hours.",
        rates: [13, 16],
        hours: [[6, "10:00", "15:00"], [0, "12:00", "16:00"]],
      },
    ],
  },
  {
    name: "Oxford Mill",
    families: [["Laura", "Jennings", "505 Oxford Mill Way"], ["Daniel", "Cho", "77 Oxford Mill Ct"], ["Monique", "Baptiste", "612 Oxford Mill Way"]],
    sitters: [
      {
        name: ["Hailey", "Brandt"], street: "148 Oxford Mill Ct", age: 17, years: 3,
        bio: "Varsity tennis and a lot of patience. I drive, so I can stay late without a ride.",
        rates: [17, 21],
        hours: [[5, "17:00", "23:00"], [6, "17:00", "23:00"]],
      },
      {
        name: ["Ryan", "Osei"], street: "530 Oxford Mill Way", age: 16, years: 2,
        bio: "I coach rec basketball for second graders and like helping with reading.",
        rates: [15, 18, 9],
        hours: [[2, "16:00", "19:00"], [4, "16:00", "19:00"], [0, "13:00", "18:00"]],
      },
      {
        name: ["Leah", "Goldstein"], street: "39 Oxford Mill Ct", age: 14, years: 1,
        bio: "I finished the Red Cross babysitting class in June. Afternoons work best for me.",
        rates: [12, 15],
        hours: [[1, "15:30", "18:00"], [3, "15:30", "18:00"]],
      },
    ],
  },
  {
    name: "Crooked Creek",
    families: [["Heather", "Lund", "1420 Crooked Creek Dr"], ["Omar", "Siddiqui", "233 Creekside Bend"]],
    sitters: [
      {
        name: ["Tyler", "Nash"], street: "1388 Crooked Creek Dr", age: 17, years: 3,
        bio: "Golf team, two younger sisters, and I make good grilled cheese.",
        rates: [16, 19, 10],
        hours: [[3, "16:00", "19:00"], [6, "16:30", "22:00"]],
      },
      {
        name: ["Maddie", "Ortega"], street: "210 Creekside Bend", age: 15, years: 1,
        bio: "Dance twice a week, free the rest. I love baking with kids.",
        rates: [14, 17],
        hours: [[2, "15:30", "18:30"], [5, "16:00", "20:00"]],
      },
    ],
  },
  {
    name: "Medlock Bridge",
    families: [["Susan", "Park", "9100 Medlock Bridge Pkwy"], ["Greg", "Tillman", "315 Bridge Hollow Ct"]],
    sitters: [
      {
        name: ["Ella", "Zhang"], street: "302 Bridge Hollow Ct", age: 16, years: 2,
        bio: "Bilingual in Mandarin and English. I like science kits and long walks to the playground.",
        rates: [16, 20],
        hours: [[1, "16:00", "19:00"], [6, "10:00", "15:00"]],
      },
      {
        name: ["Jonah", "Reese"], street: "9164 Medlock Bridge Pkwy", age: 16, years: 2,
        bio: "I've looked after our neighbors' two labs every vacation for three years.",
        rates: [14, 17, 9, 12],
        hours: [[4, "16:00", "20:00"], [5, "17:30", "22:30"]],
      },
    ],
  },
  {
    name: "Windermere",
    families: [["Kim", "Ashford", "3700 Windermere Pkwy"], ["Luis", "Ferrer", "2815 Laurel Green Ct"], ["Beth", "Nakamura", "455 Oak Vista Ln"]],
    sitters: [
      {
        name: ["Paige", "Whitaker"], street: "3522 Windermere Pkwy", age: 17, years: 4,
        bio: "I watch the same two boys every Tuesday and still look forward to it.",
        rates: [17, 20],
        hours: [[4, "15:30", "19:00"], [5, "18:00", "23:00"], [6, "18:00", "23:00"]],
      },
      {
        name: ["Dev", "Kapoor"], street: "2790 Laurel Green Ct", age: 15, years: 1,
        bio: "Chess, cricket and card tricks. Weekends are wide open.",
        rates: [13, 16, 8],
        hours: [[6, "09:00", "14:00"], [0, "10:00", "17:00"]],
      },
    ],
  },
  {
    name: "Horseshoe Bend",
    families: [["Karen", "Boyd", "880 Horseshoe Bend Rd"], ["Miles", "Everhart", "120 River Bluff Ct"]],
    sitters: [
      {
        name: ["Sadie", "Lang"], street: "845 Horseshoe Bend Rd", age: 16, years: 2,
        bio: "Art kid. I bring watercolors and clean up after.",
        rates: [15, 18],
        hours: [[2, "16:00", "19:00"], [6, "17:00", "22:00"]],
      },
      {
        name: ["Marcus", "Bell"], street: "96 River Bluff Ct", age: 17, years: 3,
        bio: "Lifeguard at the club pool. CPR and first aid certified.",
        rates: [16, 20],
        hours: [[3, "16:00", "20:00"], [0, "12:00", "18:00"]],
      },
    ],
  },
  {
    name: "BridgeMill",
    families: [["Tara", "Mullins", "600 BridgeMill Ave"], ["Scott", "Avery", "2010 Fairway Crossing"]],
    sitters: [
      {
        name: ["Jenna", "Cole"], street: "644 BridgeMill Ave", age: 16, years: 2,
        bio: "Softball catcher, big sister, early riser. Saturday mornings are great.",
        rates: [13, 16, 8, 11],
        hours: [[6, "08:00", "13:00"], [3, "16:00", "19:00"]],
      },
      {
        name: ["Wes", "Harmon"], street: "2042 Fairway Crossing", age: 15, years: 1,
        bio: "I like building forts and I'm learning guitar. Good with kids five and up.",
        rates: [12, 15],
        hours: [[5, "17:00", "21:30"], [0, "13:00", "17:00"]],
      },
    ],
  },
];

const castNames = [
  ...CAST.flatMap((g) => [...g.families.map(([first, last]) => `${first} ${last}`), ...g.sitters.map((s) => s.name.join(" "))]),
  ...[WAITING.family, WAITING.sitter].map((w) => w.name.join(" ")),
];
const CAST_EMAILS = castNames.map(emailFor);

/** Members for every neighborhood the cast doesn't live in. */
export const CROWD = makeCrowd(NEIGHBORHOODS.filter((n) => !CAST.some((g) => g.name === n.name)), castNames);

/** Emails of every made-up member, so scripts can tell them from real ones. */
export const SEED_EMAILS = new Set([
  "admin@btphub.com",
  ...CAST_EMAILS,
  ...CROWD.flatMap((g) => [...g.families, ...g.sitters]).map((m) => emailFor(m.name.join(" "))),
]);

/** Seed demo data on first run against an empty database. */
export async function seedIfEmpty(): Promise<void> {
  if (await User.exists({})) return;
  await seedDemoData();
}

export async function seedDemoData(): Promise<void> {
  const hash = bcrypt.hashSync(DEMO_PASSWORD, 10);

  // Newer minimum wages than the QA site's list, which is from 2022.
  const wages = [
    { code: "GA", name: "Georgia", minHourlyWage: 7.25 },
    { code: "CA", name: "California", minHourlyWage: 16.5 },
    { code: "NY", name: "New York", minHourlyWage: 16.0 },
    { code: "TX", name: "Texas", minHourlyWage: 7.25 },
    { code: "WA", name: "Washington", minHourlyWage: 16.28 },
    { code: "MA", name: "Massachusetts", minHourlyWage: 15.0 },
    { code: "CO", name: "Colorado", minHourlyWage: 14.81 },
  ];
  await State.insertMany([...wages, ...qaStates.filter((q) => !wages.some((w) => w.code === q.code))]);

  const nbhs = await Neighborhood.insertMany(NEIGHBORHOODS);
  const nbhByName = new Map(nbhs.map((n) => [n.name, n]));

  await User.create({
    email: "admin@btphub.com",
    passwordHash: hash,
    firstName: "Admin",
    lastName: "User",
    role: "admin",
    emailConfirmed: true,
    demo: true,
  });

  const mkUser = (first: string, last: string, role: "customer" | "provider") =>
    User.create({
      email: emailFor(`${first} ${last}`),
      passwordHash: hash,
      firstName: first,
      lastName: last,
      role,
      emailConfirmed: true,
      demo: true,
    });

  // Keyed by full name so the bookings below read like a list.
  const families = new Map<string, ICustomer>();
  const sitters = new Map<string, IProvider>();

  await Promise.all(CAST.map(async (group) => {
    const nbh = nbhByName.get(group.name)!;
    const home = { neighborhood: nbh._id, city: nbh.city, zip: nbh.zip, status: "active" as const };

    for (const [first, last, street] of group.families) {
      const user = await mkUser(first, last, "customer");
      families.set(`${first} ${last}`, await Customer.create({ ...home, user: user._id, streetAddress: street }));
    }

    for (const [i, s] of group.sitters.entries()) {
      const user = await mkUser(s.name[0], s.name[1], "provider");
      const provider = await Provider.create({
        ...home,
        user: user._id,
        streetAddress: s.street,
        birthday: birthdayFor(s.age, (i % 9) + 1),
        bio: s.bio,
        phone: "(404) 555-0142",
        startDate: dayjs(today()).subtract(s.years, "year").subtract(3, "month").format("YYYY-MM-DD"),
        rates: s.rates.map((rate, j) => ({ serviceType: SERVICE_TYPES[j], rate })),
      });
      sitters.set(s.name.join(" "), provider);

      // Hours start 10 weeks back so the past bookings fall inside them too.
      await Availability.insertMany(
        s.hours.map(([weekday, startTime, endTime, repeats = "weekly"]) => ({
          provider: provider._id,
          kind: "recurring",
          weekday,
          repeats,
          startDate: iso(-70),
          endDate: iso(365),
          startTime,
          endTime,
        })),
      );
    }
  }));

  const jake = sitters.get("Jake Thompson")!;
  await Availability.insertMany([
    { provider: jake._id, kind: "oneTime", date: onWeekday(3, 1), startTime: "17:00", endTime: "20:00" },
    { provider: jake._id, kind: "exclusion", date: onWeekday(2, 3), startTime: "15:30", endTime: "18:00" },
  ]);

  const booking = (
    family: string,
    sitter: string,
    date: string,
    startTime: string,
    endTime: string,
    status: IBooking["status"] = "accepted",
    serviceCategory = "1 Kid",
  ) => {
    const customer = families.get(family)!;
    return {
      customer: customer._id,
      provider: sitters.get(sitter)!._id,
      neighborhood: customer.neighborhood,
      date,
      startTime,
      endTime,
      status,
      serviceCategory,
    };
  };

  await Booking.insertMany([
    // Alex (family demo login)
    booking("Alex Xu", "Sofia Martinez", onWeekday(3, 0), "16:00", "18:00"),
    booking("Alex Xu", "Mia Patel", onWeekday(6, 0), "11:00", "14:00", "accepted", "2 Kids"),
    booking("Alex Xu", "Jake Thompson", onWeekday(6, 1), "17:30", "21:30"),
    booking("Alex Xu", "Noah Kim", onWeekday(1, 2), "16:00", "18:30"),
    booking("Alex Xu", "Ava Chen", onWeekday(0, 3), "14:00", "17:00", "accepted", "2 Kids"),
    booking("Alex Xu", "Liam Walker", onWeekday(5, 1), "18:00", "21:00", "pending"),
    booking("Alex Xu", "Emma Davis", onWeekday(4, 2), "17:00", "20:00", "pending", "2 Kids"),
    booking("Alex Xu", "Noah Kim", onWeekday(5, 2), "18:30", "22:00", "denied"),
    booking("Alex Xu", "Sofia Martinez", onWeekday(6, -2), "18:00", "22:00"),
    booking("Alex Xu", "Jake Thompson", onWeekday(2, -3), "15:30", "18:00"),
    booking("Alex Xu", "Mia Patel", onWeekday(5, -4), "15:30", "18:30"),
    booking("Alex Xu", "Ava Chen", onWeekday(6, -6), "09:30", "12:30", "accepted", "2 Kids"),
    booking("Alex Xu", "Noah Kim", onWeekday(0, -7), "12:00", "15:00"),
    booking("Alex Xu", "Liam Walker", onWeekday(3, -5), "17:00", "19:30", "cancelled"),
    // Jake (sitter demo login)
    booking("Maya Rodriguez", "Jake Thompson", onWeekday(2, 0), "15:30", "18:00"),
    booking("Nick Smith", "Jake Thompson", onWeekday(4, 0), "16:00", "18:30"),
    booking("Ava Miller", "Jake Thompson", onWeekday(6, 0), "10:00", "13:00", "accepted", "2 Kids"),
    booking("Leo Tran", "Jake Thompson", onWeekday(2, 2), "15:30", "18:00", "accepted", "1 Pet"),
    booking("Ethan King", "Jake Thompson", onWeekday(6, 0), "17:00", "21:00", "pending"),
    booking("Maya Rodriguez", "Jake Thompson", onWeekday(4, 1), "16:00", "19:00", "pending"),
    booking("Lucy Park", "Jake Thompson", onWeekday(6, 2), "10:00", "13:00", "pending", "2 Kids"),
    booking("Nick Smith", "Jake Thompson", onWeekday(6, -2), "10:00", "13:00"),
    booking("Maya Rodriguez", "Jake Thompson", onWeekday(4, -3), "16:00", "19:00"),
    booking("Leo Tran", "Jake Thompson", onWeekday(2, -5), "15:30", "17:30", "accepted", "1 Pet"),
    booking("Ava Miller", "Jake Thompson", onWeekday(6, -7), "17:00", "21:30", "accepted", "2 Kids"),
    booking("Lucy Park", "Jake Thompson", onWeekday(6, -4), "10:00", "12:00", "cancelled"),
    // Other neighborhoods
    booking("Priya Shah", "Chloe Bennett", onWeekday(5, 0), "18:30", "22:00", "accepted", "2 Kids"),
    booking("Tom Becker", "Owen Grant", onWeekday(3, -2), "15:30", "17:30", "accepted", "1 Pet"),
    booking("Dana Whitfield", "Zoe Alvarez", onWeekday(6, -3), "09:00", "12:00"),
    booking("Marcus Hill", "Chloe Bennett", onWeekday(6, -5), "17:30", "21:30"),
    booking("Renee Coleman", "Isaiah Brooks", onWeekday(5, -2), "18:00", "22:00", "accepted", "2 Kids"),
    booking("Will Novak", "Nadia Rahman", onWeekday(1, -4), "16:00", "18:30"),
    booking("Anita Desai", "Lena Fischer", onWeekday(4, 0), "15:30", "17:30"),
    booking("Jess Moreno", "Caleb Wright", onWeekday(5, -3), "17:30", "21:00"),
    booking("Paul Everett", "Harper Quinn", onWeekday(0, -2), "09:00", "12:00", "accepted", "2 Pets"),
    booking("Sam Osborne", "Theo Marsh", onWeekday(1, -2), "14:45", "17:30", "accepted", "2 Kids"),
    booking("Grace Liu", "Theo Marsh", onWeekday(6, 1), "18:00", "22:00"),
    booking("Hannah Weiss", "Nora Castillo", onWeekday(3, -3), "15:30", "18:30"),
    booking("Mei Tanaka", "Eli Rosen", onWeekday(5, -6), "18:00", "21:30", "accepted", "2 Kids"),
    booking("Yara Haddad", "Simone Price", onWeekday(4, -2), "17:00", "20:00"),
    booking("Erin Holloway", "Megan Foster", onWeekday(5, 0), "18:00", "22:30", "accepted", "2 Kids"),
    booking("Raj Mehta", "Lucas Bae", onWeekday(3, 0), "16:00", "18:00"),
    booking("Claire Donnelly", "Abby Sinclair", onWeekday(6, 1), "09:30", "13:00", "pending"),
    booking("Peter Yoon", "Megan Foster", onWeekday(6, -2), "17:00", "22:00"),
    booking("Tasha Greene", "Kofi Mensah", onWeekday(1, -3), "16:30", "18:30", "accepted", "1 Pet"),
    booking("Erin Holloway", "Abby Sinclair", onWeekday(4, -4), "15:30", "18:30", "accepted", "2 Kids"),
    booking("Molly Pruitt", "Grace Kowalski", onWeekday(5, -2), "18:30", "22:00", "accepted", "2 Kids"),
    booking("Vikram Iyer", "Anish Rao", onWeekday(6, 0), "10:00", "13:00"),
    booking("Laura Jennings", "Hailey Brandt", onWeekday(6, -1), "17:30", "22:30", "accepted", "2 Kids"),
    booking("Daniel Cho", "Ryan Osei", onWeekday(2, -2), "16:00", "18:30"),
    booking("Monique Baptiste", "Leah Goldstein", onWeekday(1, 1), "15:30", "17:30"),
    booking("Heather Lund", "Tyler Nash", onWeekday(6, -4), "17:00", "21:30"),
    booking("Susan Park", "Ella Zhang", onWeekday(1, -2), "16:00", "18:30"),
    booking("Greg Tillman", "Jonah Reese", onWeekday(4, 0), "16:30", "19:00", "accepted", "2 Pets"),
    booking("Kim Ashford", "Paige Whitaker", onWeekday(5, -3), "18:30", "22:30", "accepted", "2 Kids"),
    booking("Beth Nakamura", "Dev Kapoor", onWeekday(0, -5), "11:00", "15:00"),
    booking("Karen Boyd", "Marcus Bell", onWeekday(3, -2), "16:30", "19:30"),
    booking("Tara Mullins", "Jenna Cole", onWeekday(6, -3), "08:30", "12:00", "accepted", "2 Kids"),
  ]);

  await InfoRequest.insertMany([
    { email: "sarah.lin@email.com", neighborhoodName: "Oakhurst", city: "Decatur", stateCode: "GA", zip: "30030", comments: "Lots of young families here, would love to join!" },
    { email: "d.okafor@email.com", neighborhoodName: "Winnona Park", city: "Decatur", stateCode: "GA", zip: "30030", comments: "Requested by our HOA board." },
    { email: "m.gupta@email.com", neighborhoodName: "Druid Hills", city: "Atlanta", stateCode: "GA", zip: "30307", comments: "Several families near the high school are interested." },
    { email: "j.nguyen@email.com", neighborhoodName: "Oak Grove", city: "East Point", stateCode: "GA", zip: "30344", comments: "Referred by a Virginia-Highland member." },
  ]);

  await seedExtras();
  await seedCrowd();

  console.log(
    `[seed] demo data created — log in as alex.xu@email.com / jake.thompson@email.com / admin@btphub.com (password: ${DEMO_PASSWORD})`,
  );
}

/** The year a bio mentions, or the usual one for the sitter's age. */
function schoolYearFor(bio: string, age: number): string {
  const said = ["Freshman", "Sophomore", "Junior", "Senior"].find((y) => new RegExp(`\\b${y}\\b`, "i").test(bio));
  return said ?? (age >= 17 ? "Senior" : age === 16 ? "Junior" : age === 15 ? "Sophomore" : "Freshman");
}

/**
 * Profile details, reviews, posts and messages for the cast. Safe to
 * run on a database that already has them: it fills blanks and never replaces.
 */
export async function seedExtras(): Promise<void> {
  const users = await User.find({ email: { $in: [...CAST_EMAILS, "admin@btphub.com"] } });
  const userByEmail = new Map(users.map((u) => [u.email, u]));
  const userOf = (name: string) => userByEmail.get(emailFor(name))!;
  const nameOf = new Map(users.map((u) => [String(u._id), `${u.firstName} ${u.lastName}`]));
  const userIds = users.map((u) => u._id);

  await User.updateMany({ _id: { $in: userIds }, demo: { $ne: true } }, { $set: { demo: true } });

  const [families, sitters] = await Promise.all([
    Customer.find({ user: { $in: userIds } }),
    Provider.find({ user: { $in: userIds } }),
  ]);
  const blank = { $in: ["", null] };
  await Promise.all([
    ...families.map((f) => {
      const [kidsAges, pets = "", houseNotes = ""] = FAMILIES[nameOf.get(String(f.user))!] ?? [[]];
      return Customer.updateOne(
        { _id: f._id, "kidsAges.0": { $exists: false }, pets: blank, houseNotes: blank },
        { $set: { kidsAges, pets, houseNotes } },
      );
    }),
    ...sitters.map((s) => {
      const extra = SITTERS[nameOf.get(String(s.user))!];
      if (!extra) return null;
      const [headline, skills, certifications = [], minKidAge = 2] = extra;
      const schoolYear = schoolYearFor(s.bio, dayjs(today()).diff(s.birthday, "year"));
      return Provider.updateOne(
        { _id: s._id, headline: blank },
        { $set: { headline, skills, certifications, minKidAge, schoolYear } },
      );
    }),
  ]);

  const familyOf = new Map(families.map((f) => [nameOf.get(String(f.user)), f]));
  const sitterOf = new Map(sitters.map((s) => [nameOf.get(String(s.user)), s]));

  // Bookings from before rates and history were kept.
  const bookings = await Booking.find({ customer: { $in: families.map((f) => f._id) } }).sort({ date: 1, startTime: 1 });
  await Promise.all(
    bookings.map((b) => {
      const rate = sitters.find((s) => s._id.equals(b.provider))?.rates.find((x) => x.serviceType === b.serviceCategory)?.rate;
      const asked = b._id.getTimestamp();
      const history = [{ status: "pending", by: "customer", at: asked }];
      if (b.status !== "pending") history.push({ status: b.status, by: b.status === "cancelled" ? "customer" : "provider", at: asked });
      return Promise.all([
        rate === undefined ? null : Booking.updateOne({ _id: b._id, rate: null }, { $set: { rate } }),
        Booking.updateOne({ _id: b._id, "history.0": { $exists: false } }, { $set: { history } }),
      ]);
    }),
  );
  const now = localNow();
  const between = (family: string, sitter: string, ended: boolean) =>
    bookings.find(
      (b) =>
        b.status === "accepted" &&
        b.customer.equals(familyOf.get(family)?._id) &&
        b.provider.equals(sitterOf.get(sitter)?._id) &&
        hasEnded(b, now) === ended,
    );

  if (!(await Review.exists({}))) {
    await Review.insertMany(
      REVIEWS.flatMap(([family, sitter, rating, text]) => {
        const b = between(family, sitter, true);
        return b ? { booking: b._id, customer: b.customer, provider: b.provider, rating, text } : [];
      }),
    );
  }

  if (!(await Message.exists({}))) {
    await Message.insertMany(
      MESSAGES.flatMap(({ family, sitter, lines }) => {
        const b = between(family, sitter, false);
        if (!b) return [];
        return lines.map(([from, text], i) => ({
          booking: b._id,
          sender: userOf(from === "family" ? family : sitter)._id,
          text,
          createdAt: new Date(Date.now() - (lines.length - i) * 20 * 60_000),
        }));
      }),
    );
  }

  const nbhs = await Neighborhood.find({ name: { $in: [...POSTS.map((p) => p.neighborhood), WAITING.neighborhood] } });
  const nbhOf = new Map(nbhs.map((n) => [n.name, n]));

  if (!(await Post.exists({}))) {
    await Post.insertMany(
      POSTS.map(({ neighborhood, author, type, text, hoursAgo, weekday, startTime, endTime, replies = [] }) => {
        const postedAt = Date.now() - hoursAgo * 3_600_000;
        return {
          neighborhood: nbhOf.get(neighborhood)!._id,
          author: userOf(author)._id,
          type,
          text,
          date: weekday === undefined ? undefined : onWeekday(weekday, 0),
          startTime,
          endTime,
          createdAt: new Date(postedAt),
          replies: replies.map(([name, reply], i) => ({
            author: userOf(name)._id,
            text: reply,
            createdAt: new Date(postedAt + (i + 1) * 40 * 60_000),
          })),
        };
      }),
    );
  }

  if (!(await Report.exists({}))) {
    const post = await Post.findOne({ text: new RegExp(`^${REPORT.post}`) });
    if (post) {
      await Report.create({ reporter: userOf(REPORT.reporter)._id, target: "post", targetId: post._id, reason: REPORT.reason });
    }
  }

  // Two people waiting to join, so there is someone to approve.
  const nbh = nbhOf.get(WAITING.neighborhood)!;
  const home = { neighborhood: nbh._id, city: nbh.city, zip: nbh.zip };
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
  for (const role of ["customer", "provider"] as const) {
    const who = role === "customer" ? WAITING.family : WAITING.sitter;
    const email = emailFor(who.name.join(" "));
    if (userByEmail.has(email)) continue;
    const [firstName, lastName] = who.name;
    const user = await User.create({ email, passwordHash, firstName, lastName, role, emailConfirmed: role === "customer", demo: true });
    if (role === "customer") await Customer.create({ ...home, user: user._id, streetAddress: who.street });
    else {
      const { age, bio } = WAITING.sitter;
      await Provider.create({ ...home, user: user._id, streetAddress: who.street, birthday: birthdayFor(age, 4), startDate: today(), bio });
    }
  }

  if (!(await Notification.exists({}))) {
    await Notification.insertMany([
      { user: userOf("Alex Xu")._id, type: "join-request", text: `Tessa Morgan wants to join ${WAITING.neighborhood} as a family.`, href: "/home/customer/neighbors" },
      { user: userOf("Alex Xu")._id, type: "message", text: "Sofia sent you a message about a booking.", href: "/home/customer/bookings" },
      { user: userOf("Jake Thompson")._id, type: "review", text: "Maya left you a 5-star review.", href: "/home/provider/profile", readAt: new Date() },
      { user: userOf("Jake Thompson")._id, type: "booking", text: "Ethan asked if you can sit on Saturday.", href: "/home/provider/bookings?tab=requests" },
    ]);
  }
}

/** Fills the neighborhoods the cast doesn't live in. Also safe to run again: each step only adds what isn't there. */
export async function seedCrowd(): Promise<void> {
  const nbhOf = new Map((await Neighborhood.find()).map((n) => [placeKey(n), n]));
  const members = CROWD.flatMap((g) => {
    const nbh = nbhOf.get(placeKey(g.neighborhood));
    if (!nbh) return []; // an admin removed it
    const home = { neighborhood: nbh._id, city: nbh.city, zip: nbh.zip, status: "active" as const };
    return [
      ...g.families.map((f) => ({ ...f, role: "customer" as const, email: emailFor(f.name.join(" ")), home })),
      ...g.sitters.map((s) => ({ ...s, role: "provider" as const, email: emailFor(s.name.join(" ")), home })),
    ];
  });

  const emails = members.map((m) => m.email);
  const known = new Set(await User.distinct("email", { email: { $in: emails } }));
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
  await User.insertMany(
    members
      .filter((m) => !known.has(m.email))
      .map(({ email, name: [firstName, lastName], role }) => ({ email, passwordHash, firstName, lastName, role, emailConfirmed: true, demo: true })),
  );
  const users = await User.find({ email: { $in: emails } }).select("email");
  const userOf = new Map(users.map((u) => [u.email, u._id]));
  const userIds = users.map((u) => u._id);

  const [oldFamilies, oldSitters] = await Promise.all([
    Customer.distinct("user", { user: { $in: userIds } }),
    Provider.distinct("user", { user: { $in: userIds } }),
  ]);
  const withProfile = new Set([...oldFamilies, ...oldSitters].map(String));
  const newcomers = members.filter((m) => !withProfile.has(String(userOf.get(m.email))));
  await Promise.all([
    Customer.insertMany(
      newcomers.flatMap((m) =>
        m.role === "customer"
          ? [{ ...m.home, user: userOf.get(m.email), streetAddress: m.street, kidsAges: m.kidsAges, pets: m.pets, houseNotes: m.houseNotes }]
          : [],
      ),
    ),
    Provider.insertMany(
      newcomers.flatMap((m) =>
        m.role === "provider"
          ? [
              {
                ...m.home,
                user: userOf.get(m.email),
                streetAddress: m.street,
                birthday: birthdayFor(m.age, m.monthsPast),
                startDate: dayjs(today()).subtract(m.years, "year").subtract(3, "month").format("YYYY-MM-DD"),
                phone: "(404) 555-0142",
                bio: m.bio,
                headline: m.headline,
                skills: m.skills,
                certifications: m.certifications,
                minKidAge: m.minKidAge,
                schoolYear: schoolYearFor(m.bio, m.age),
                rates: m.rates.map((rate, i) => ({ serviceType: SERVICE_TYPES[i], rate })),
              },
            ]
          : [],
      ),
    ),
  ]);

  const [families, sitters] = await Promise.all([
    Customer.find({ user: { $in: userIds } }),
    Provider.find({ user: { $in: userIds } }),
  ]);
  const familyOf = new Map(families.map((f) => [String(f.user), f]));
  const sitterOf = new Map(sitters.map((s) => [String(s.user), s]));

  const withHours = new Set((await Availability.distinct("provider", { provider: { $in: sitters.map((s) => s._id) } })).map(String));
  await Availability.insertMany(
    members.flatMap((m) => {
      const provider = sitterOf.get(String(userOf.get(m.email)));
      if (m.role !== "provider" || !provider || withHours.has(String(provider._id))) return [];
      return m.hours.map(([weekday, startTime, endTime]) => ({
        provider: provider._id, kind: "recurring" as const, weekday, repeats: "weekly" as const, startDate: iso(-70), endDate: iso(365), startTime, endTime,
      }));
    }),
  );

  const withBookings = new Set((await Booking.distinct("customer", { customer: { $in: families.map((f) => f._id) } })).map(String));
  const sits = CROWD.flatMap((g) =>
    g.bookings.flatMap(({ family, sitter, weeks, hours: [weekday, startTime, endTime], status, serviceCategory, review }) => {
      const customer = familyOf.get(String(userOf.get(emailFor(family.name.join(" ")))));
      const provider = sitterOf.get(String(userOf.get(emailFor(sitter.name.join(" ")))));
      if (!customer || !provider || withBookings.has(String(customer._id))) return [];
      const rate = provider.rates.find((r) => r.serviceType === serviceCategory)?.rate;
      const at = new Date();
      const history = [{ status: "pending", by: "customer", at }, ...(status === "accepted" ? [{ status, by: "provider", at }] : [])];
      const booking = {
        customer: customer._id, provider: provider._id, neighborhood: customer.neighborhood,
        date: onWeekday(weekday, weeks), startTime, endTime, status, serviceCategory, rate, history,
      };
      return [{ booking, review }];
    }),
  );
  const bookings = await Booking.insertMany(sits.map((s) => s.booking));
  await Review.insertMany(
    bookings.flatMap((b, i) => {
      const { review } = sits[i];
      return review ? [{ booking: b._id, customer: b.customer, provider: b.provider, rating: review[0], text: review[1] }] : [];
    }),
  );
}
