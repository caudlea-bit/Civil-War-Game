// ─── Trail Landmarks ──────────────────────────────────────────────────────────
const LANDMARKS = [
  {
    name: "Independence, Missouri",
    miles: 0,
    type: "start",
    hasFort: true,
    description: "The starting point of the Oregon Trail. Stock up on all the supplies you'll need for the long journey ahead.",
  },
  {
    name: "Alcove Spring",
    miles: 102,
    type: "landmark",
    hasFort: false,
    description: "A beautiful spring beside a small waterfall. A popular camping spot for wagon trains. Fresh water is plentiful here.",
  },
  {
    name: "Fort Kearney",
    miles: 316,
    type: "fort",
    hasFort: true,
    description: "An important U.S. Army post established to protect travelers. Supplies are available at inflated trail prices.",
  },
  {
    name: "Chimney Rock",
    miles: 554,
    type: "landmark",
    hasFort: false,
    description: "A remarkable rock formation rising 500 feet above the prairie. Every emigrant writes of this famous landmark in their diary.",
  },
  {
    name: "Fort Laramie",
    miles: 640,
    type: "fort",
    hasFort: true,
    description: "A major trading post and military garrison. One of the most important stops on the trail — you can resupply and rest here.",
  },
  {
    name: "Independence Rock",
    miles: 855,
    type: "landmark",
    hasFort: false,
    description: "A massive granite dome where travelers carve their names. Reaching it by July 4th means you're on pace to beat the mountain snows.",
  },
  {
    name: "South Pass",
    miles: 932,
    type: "landmark",
    hasFort: false,
    description: "The Continental Divide crossing through the Rocky Mountains. The grade is so gentle most travelers don't realize they've crossed it.",
  },
  {
    name: "Fort Bridger",
    miles: 1070,
    type: "fort",
    hasFort: true,
    description: "Jim Bridger's trading post in the high desert. Last reliable resupply before the long push through Idaho Territory.",
  },
  {
    name: "Soda Springs",
    miles: 1295,
    type: "landmark",
    hasFort: false,
    description: "Natural carbonated springs bubble from the earth. The fizzy water is drinkable and a welcome novelty for tired travelers.",
  },
  {
    name: "Fort Hall",
    miles: 1395,
    type: "fort",
    hasFort: true,
    description: "A Hudson's Bay Company post near the Snake River. Some emigrants split off here for the California Trail.",
  },
  {
    name: "Snake River Crossing",
    miles: 1614,
    type: "river",
    hasFort: false,
    riverName: "Snake River",
    description: "The treacherous Snake River must be crossed here. The current is swift and the water is cold. Choose your crossing method carefully.",
  },
  {
    name: "Fort Boise",
    miles: 1708,
    type: "fort",
    hasFort: true,
    description: "A small trading post after the brutal Snake River desert. Welcome supplies for exhausted travelers.",
  },
  {
    name: "Blue Mountains",
    miles: 1845,
    type: "landmark",
    hasFort: false,
    description: "The last major mountain range before the Willamette Valley. The descent through pine forests is beautiful but steep.",
  },
  {
    name: "The Dalles",
    miles: 2000,
    type: "river",
    hasFort: false,
    riverName: "Columbia River",
    description: "The end of the overland trail. From here, travelers must navigate the Columbia River by raft or brave the Barlow Road over Mount Hood.",
  },
  {
    name: "Oregon City",
    miles: 2170,
    type: "end",
    hasFort: false,
    description: "You have reached Oregon City — the end of the Oregon Trail! A new life in the fertile Willamette Valley awaits.",
  },
];

// ─── Player Occupations ───────────────────────────────────────────────────────
const OCCUPATIONS = {
  banker: {
    name: "Banker from Boston",
    description: "You have ample savings to equip your party well, but pay standard prices for everything.",
    startingMoney: 1600,
    bonuses: [],
  },
  carpenter: {
    name: "Carpenter from Ohio",
    description: "You can repair broken wagon parts for half the usual cost and have a head start in money.",
    startingMoney: 800,
    bonuses: ["cheap_repairs"],
  },
  farmer: {
    name: "Farmer from Illinois",
    description: "You're a crack shot and know the land — hunting yields more food, but you start with less money.",
    startingMoney: 400,
    bonuses: ["hunting"],
  },
};

// ─── Store Items ──────────────────────────────────────────────────────────────
const STORE_ITEMS = [
  { id: "food",     name: "Food",              unit: "pounds",  price: 0.20,  fortMultiplier: 1.5 },
  { id: "ammo",     name: "Ammunition",        unit: "boxes",   price: 2.00,  fortMultiplier: 1.5 },
  { id: "clothing", name: "Clothing",          unit: "sets",    price: 10.00, fortMultiplier: 1.5 },
  { id: "wheel",    name: "Spare Wagon Wheel", unit: "wheels",  price: 10.00, fortMultiplier: 2.0 },
  { id: "axle",     name: "Spare Wagon Axle",  unit: "axles",   price: 10.00, fortMultiplier: 2.0 },
  { id: "tongue",   name: "Spare Wagon Tongue",unit: "tongues", price: 10.00, fortMultiplier: 2.0 },
];

// ─── Pace Settings ────────────────────────────────────────────────────────────
const PACE_SETTINGS = {
  grueling:   { name: "Grueling",   milesPerDay: 40, foodMult: 1.4, healthDelta: -0.4, wearMult: 2.2 },
  strenuous:  { name: "Strenuous",  milesPerDay: 30, foodMult: 1.2, healthDelta: -0.15, wearMult: 1.5 },
  steady:     { name: "Steady",     milesPerDay: 20, foodMult: 1.0, healthDelta:  0.0, wearMult: 1.0 },
  easy:       { name: "Easy",       milesPerDay: 14, foodMult: 0.9, healthDelta:  0.1, wearMult: 0.7 },
  leisurely:  { name: "Leisurely",  milesPerDay: 9,  foodMult: 0.8, healthDelta:  0.2, wearMult: 0.4 },
};

// ─── Ration Settings ──────────────────────────────────────────────────────────
const RATION_SETTINGS = {
  filling:    { name: "Filling",    lbsPerPersonDay: 3.0, healthDelta:  0.05 },
  meager:     { name: "Meager",     lbsPerPersonDay: 1.5, healthDelta: -0.1  },
  "bare bones":{ name: "Bare Bones", lbsPerPersonDay: 0.5, healthDelta: -0.3  },
};

// ─── Weather ──────────────────────────────────────────────────────────────────
const WEATHER_TABLE = {
  // [month 1-12]: weights for [clear, cloudy, rainy, foggy, stormy, snowy]
  1:  [0.10, 0.20, 0.15, 0.10, 0.10, 0.35],
  2:  [0.15, 0.20, 0.20, 0.10, 0.10, 0.25],
  3:  [0.25, 0.25, 0.25, 0.10, 0.10, 0.05],
  4:  [0.35, 0.25, 0.25, 0.08, 0.07, 0.00],
  5:  [0.45, 0.25, 0.20, 0.05, 0.05, 0.00],
  6:  [0.55, 0.25, 0.12, 0.04, 0.04, 0.00],
  7:  [0.60, 0.22, 0.10, 0.04, 0.04, 0.00],
  8:  [0.55, 0.22, 0.12, 0.05, 0.06, 0.00],
  9:  [0.45, 0.25, 0.18, 0.07, 0.05, 0.00],
  10: [0.30, 0.25, 0.20, 0.08, 0.07, 0.10],
  11: [0.15, 0.20, 0.20, 0.10, 0.10, 0.25],
  12: [0.10, 0.18, 0.15, 0.10, 0.12, 0.35],
};

const WEATHER_TYPES = [
  { name: "Clear",   icon: "☀️",  modifier: 1.00 },
  { name: "Cloudy",  icon: "⛅",  modifier: 0.95 },
  { name: "Rainy",   icon: "🌧️",  modifier: 0.80 },
  { name: "Foggy",   icon: "🌫️",  modifier: 0.75 },
  { name: "Stormy",  icon: "⛈️",  modifier: 0.60 },
  { name: "Snowy",   icon: "❄️",  modifier: 0.50 },
];

// ─── Random Events ────────────────────────────────────────────────────────────
const RANDOM_EVENTS = [
  // — Illnesses —
  { id: "cold",       chance: 0.018, msg: "{name} has come down with a bad cold.",           effect: { type: "health", who: "one",  amount: -1 } },
  { id: "fever",      chance: 0.014, msg: "{name} has a high fever.",                        effect: { type: "health", who: "one",  amount: -2 } },
  { id: "dysentery",  chance: 0.013, msg: "{name} has dysentery.",                           effect: { type: "health", who: "one",  amount: -2 } },
  { id: "cholera",    chance: 0.007, msg: "{name} has cholera!",                             effect: { type: "health", who: "one",  amount: -4 } },
  { id: "typhoid",    chance: 0.007, msg: "{name} has typhoid fever!",                       effect: { type: "health", who: "one",  amount: -3 } },
  { id: "measles",    chance: 0.008, msg: "{name} has measles.",                             effect: { type: "health", who: "one",  amount: -2 } },
  { id: "exhaustion", chance: 0.012, msg: "{name} is exhausted and needs rest.",             effect: { type: "health", who: "one",  amount: -1 } },
  // — Injuries —
  { id: "arm",        chance: 0.008, msg: "{name} broke an arm on a rough stretch of trail.",effect: { type: "health", who: "one",  amount: -2 } },
  { id: "leg",        chance: 0.007, msg: "{name} broke a leg!",                             effect: { type: "health", who: "one",  amount: -3 } },
  { id: "snakebite",  chance: 0.007, msg: "{name} was bitten by a rattlesnake!",             effect: { type: "health", who: "one",  amount: -3 } },
  { id: "gunshot",    chance: 0.005, msg: "{name} was accidentally shot!",                   effect: { type: "multi",  who: "one",  amount: -4, ammo: -5 } },
  // — Wagon Trouble —
  { id: "wheel",      chance: 0.015, msg: "A wagon wheel cracked on the rocky trail!",       effect: { type: "wagon",  part: "wheel"  } },
  { id: "axle",       chance: 0.012, msg: "A wagon axle snapped!",                           effect: { type: "wagon",  part: "axle"   } },
  { id: "tongue",     chance: 0.009, msg: "The wagon tongue broke!",                         effect: { type: "wagon",  part: "tongue" } },
  { id: "oxen_lame",  chance: 0.010, msg: "An ox went lame. Progress is slower today.",      effect: { type: "miles",  amount: -8  } },
  // — Weather Events —
  { id: "hail",       chance: 0.012, msg: "A hailstorm battered the wagon.",                 effect: { type: "multi",  health: -1, miles: -4 } },
  { id: "heavy_rain", chance: 0.018, msg: "Heavy rains turn the trail to mud.",              effect: { type: "miles",  amount: -6  } },
  { id: "flash_flood",chance: 0.007, msg: "A flash flood washed away the trail!",            effect: { type: "multi",  food: -40, miles: -10 } },
  // — Loss Events —
  { id: "thief",      chance: 0.008, msg: "Thieves raided the camp in the night!",           effect: { type: "food",   amount: -60 } },
  { id: "fire",       chance: 0.006, msg: "A grass fire scorched your supplies!",            effect: { type: "multi",  food: -80, ammo: -15 } },
  { id: "oxen_lost",  chance: 0.009, msg: "Two oxen wandered off. A day is lost searching.", effect: { type: "days",   amount: 1   } },
  { id: "clothing",   chance: 0.007, msg: "Some clothing blew away crossing a windy pass.",  effect: { type: "clothing",amount: -1 } },
  // — Good Events —
  { id: "berries",    chance: 0.018, msg: "You find wild berries and nuts along the trail.",  effect: { type: "food",   amount: 20  } },
  { id: "abandoned",  chance: 0.010, msg: "You find an abandoned wagon with useful supplies.",effect: { type: "multi",  food: 40, ammo: 10 } },
  { id: "trade",      chance: 0.010, msg: "Friendly Native Americans offer to trade with you.",effect: { type: "food",  amount: 50  } },
  { id: "clear_day",  chance: 0.025, msg: "A clear, cool day makes for excellent traveling!", effect: { type: "miles",  amount: 8   } },
  { id: "herbs",      chance: 0.012, msg: "You find medicinal herbs that help the sick.",     effect: { type: "health", who: "all",  amount: 0.5 } },
];

// ─── Months ───────────────────────────────────────────────────────────────────
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// ─── Hunting Animals ──────────────────────────────────────────────────────────
const HUNT_ANIMALS = [
  { name: "Rabbit",  food: 8,   emoji: "🐇", speed: 2.2, size: 0.7 },
  { name: "Deer",    food: 90,  emoji: "🦌", speed: 1.8, size: 1.0 },
  { name: "Elk",     food: 200, emoji: "🦣", speed: 1.5, size: 1.3 },
  { name: "Buffalo", food: 380, emoji: "🦬", speed: 1.2, size: 1.8 },
  { name: "Bear",    food: 160, emoji: "🐻", speed: 1.6, size: 1.5 },
];
