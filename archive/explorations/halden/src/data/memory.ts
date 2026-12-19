// Everything the OS remembers. In a real system this is a local store of typed objects with
// links, sources and an embedding for search by meaning. Here it is a fixed list.

export type Kind = 'recipe' | 'video' | 'chart' | 'image' | 'model' | 'app' | 'doc' | 'list' | 'song';

export interface Step { text: string; minutes?: number; cue?: string }
export interface Item {
  id: string;
  kind: Kind;
  title: string;
  sub: string;            // one line: where it came from, when
  tags: string[];         // used by the mock "search by meaning"
  thumb: string;          // css background for the card
  source?: { label: string; at?: string };
  ingredients?: { name: string; qty: string; have?: boolean }[];
  steps?: Step[];
  serves?: number;
  points?: number[];      // chart
  bullets?: string[];     // list, doc
}

export const KIND_LABEL: Record<Kind, string> = {
  recipe: 'Recipe', video: 'Video', chart: 'Chart', image: 'Photo', model: '3D model', app: 'App', doc: 'Document', list: 'List', song: 'Music',
};

export const FRESH_PASTA: Item = {
  id: 'fresh-pasta', kind: 'recipe', title: 'Fresh pasta dough', sub: 'From "Pasta from scratch", Nonna\'s Kitchen · saved today',
  tags: ['pasta', 'cook', 'dough', 'italian', 'recipe', 'eggs'], thumb: 'radial-gradient(circle at 50% 55%, #f3e3b5 0 28%, #e6c97f 29% 40%, #fbfaf6 41% 62%, #2a1d14 63%)',
  source: { label: 'Pasta from scratch · Nonna\'s Kitchen', at: '03:12 to 07:40' }, serves: 4,
  ingredients: [{ name: 'Type 00 flour', qty: '400 g' }, { name: 'Eggs, room temperature', qty: '4' }, { name: 'Salt', qty: '1 pinch' }],
  steps: [{ text: 'Make a well in the flour, crack the eggs into it' }, { text: 'Knead until smooth', minutes: 10 }, { text: 'Rest under a bowl', minutes: 30 }, { text: 'Roll to setting 6 and cut while dry' }],
};

export const MEMORY: Item[] = [
  {
    id: 'science-spaghetti', kind: 'recipe', title: 'Spaghetti al pomodoro, the science way', sub: 'From "Why your pasta sauce splits", Kitchen Lab · watched Sunday',
    tags: ['pasta', 'spaghetti', 'cook', 'tomato', 'science', 'sciency', 'italian', 'recipe', 'dinner'], thumb: 'radial-gradient(circle at 50% 55%, #e0553a 0 22%, #f0c77a 23% 38%, #fbfaf6 39% 62%, #1f1612 63%)',
    source: { label: 'Why your pasta sauce splits · Kitchen Lab', at: '04:30 to 11:05' }, serves: 2,
    ingredients: [
      { name: 'Spaghetti', qty: '200 g' }, { name: 'Onion', qty: '1 small' }, { name: 'Olive oil', qty: '3 tbsp' },
      { name: 'Passata', qty: '400 g' }, { name: 'Butter', qty: '20 g' }, { name: 'Parmesan', qty: '30 g' }, { name: 'Salt', qty: '1% of the water' },
    ],
    steps: [
      { text: 'Bring 2 litres of water to the boil and salt it to 1%', minutes: 8, cue: 'Water should taste like mild seawater.' },
      { text: 'Sauté the onion in olive oil on medium heat', minutes: 5, cue: 'Soft and clear, not brown.' },
      { text: 'Add the passata and simmer', minutes: 12, cue: 'It is ready when the oil separates at the edges.' },
      { text: 'Cook the spaghetti 2 minutes less than the packet says', minutes: 7 },
      { text: 'Finish the pasta in the sauce with a ladle of pasta water and the butter', minutes: 2, cue: 'The starch is what makes it creamy. That is the science part.' },
    ],
  },
  {
    id: 'dal', kind: 'recipe', title: 'Weeknight dal', sub: 'Typed by you · cooked twice in November', tags: ['cook', 'lentils', 'dinner', 'recipe', 'indian', 'quick'],
    thumb: 'radial-gradient(circle at 50% 55%, #e8a93a 0 34%, #fbfaf6 35% 60%, #2a1d14 61%)', serves: 3,
    ingredients: [{ name: 'Red lentils', qty: '250 g' }, { name: 'Onion', qty: '1' }, { name: 'Garlic', qty: '3 cloves' }, { name: 'Cumin', qty: '1 tsp' }],
    steps: [{ text: 'Rinse the lentils' }, { text: 'Cook with turmeric', minutes: 20 }, { text: 'Temper the spices in oil and pour over' }],
  },
  {
    id: 'lemon-cake', kind: 'recipe', title: 'Sara\'s lemon cake', sub: 'From Sara · shared in October', tags: ['bake', 'cake', 'lemon', 'recipe', 'dessert', 'sara'],
    thumb: 'radial-gradient(circle at 50% 55%, #f6dd6a 0 36%, #fbfaf6 37% 60%, #2a2214 61%)', serves: 8,
    ingredients: [{ name: 'Flour', qty: '200 g' }, { name: 'Sugar', qty: '150 g' }, { name: 'Lemons', qty: '2' }], steps: [{ text: 'Bake at 175°C', minutes: 40 }],
  },
  { id: 'v-lab', kind: 'video', title: 'Why your pasta sauce splits', sub: 'Kitchen Lab · watched Sunday, 18 of 22 min', tags: ['pasta', 'science', 'sciency', 'cook', 'video', 'spaghetti'], thumb: 'linear-gradient(135deg, #3a1c14, #a13a26 55%, #f0b35a)' },
  { id: 'v-nonna', kind: 'video', title: 'Pasta from scratch', sub: 'Nonna\'s Kitchen · watching now', tags: ['pasta', 'cook', 'video', 'dough'], thumb: 'linear-gradient(135deg, #2a1d14, #7a5a3a 55%, #f3e3b5)' },
  { id: 'shop', kind: 'list', title: 'Shopping list', sub: 'Updated by you and Halden · Saturday', tags: ['shopping', 'groceries', 'cook', 'list'], thumb: 'linear-gradient(135deg, #1d2a22, #2f6b4a)', bullets: ['Eggs, 10', 'Passata, 2', 'Lemons', 'Coffee beans'] },
  { id: 'power', kind: 'chart', title: 'Electricity use, November', sub: 'From the smart meter · made by Halden', tags: ['energy', 'chart', 'home', 'power'], thumb: 'linear-gradient(135deg, #14202e, #2a4b74)', points: [9, 11, 8, 12, 14, 10, 7, 9, 13, 15, 12, 10, 8, 11] },
  { id: 'lisbon', kind: 'image', title: 'Lisbon, Alfama at sunset', sub: 'Photo · your trip in October', tags: ['photo', 'travel', 'lisbon', 'trip'], thumb: 'linear-gradient(180deg, #f6b26b 0%, #e2775a 35%, #7a3b6e 70%, #2b1d4f)' },
  { id: 'trip-app', kind: 'app', title: 'Trip cost splitter', sub: 'App · made by Halden from your description · Friday', tags: ['app', 'trip', 'lisbon', 'money', 'split'], thumb: 'linear-gradient(135deg, #1b1b3a, #4b4dc8)' },
  { id: 'box', kind: 'model', title: 'Packaging, variant C', sub: '3D model · Packaging sizes job', tags: ['3d', 'box', 'packaging', 'work'], thumb: 'linear-gradient(135deg, #3a2a1a, #c09461)' },
  { id: 'q4', kind: 'doc', title: 'Q4 supplier review', sub: 'Document · made by Halden · draft 3', tags: ['work', 'suppliers', 'report', 'q4'], thumb: 'linear-gradient(135deg, #e9e7e1, #c9c6bd)', bullets: ['7 of 9 suppliers on time', 'Nordwerk: 38 late days', 'Hold the Nordwerk renewal'] },
  { id: 'song', kind: 'song', title: 'Field Recordings', sub: 'Lowlight · on repeat this week', tags: ['music', 'album', 'focus'], thumb: 'linear-gradient(135deg, #e8a35c, #a2477a 60%, #3b2a6b)' },
];
