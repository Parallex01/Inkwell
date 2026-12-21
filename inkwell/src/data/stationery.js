export const stationeryCategories = [
  { id: 'all', label: 'All' },
  { id: 'pens', label: 'Pens' },
  { id: 'notebooks', label: 'Notebooks' },
  { id: 'desk', label: 'Desk' },
]

export const stationery = [
  {
    id: 1,
    name: 'Scribe Fountain Pen',
    category: 'pens',
    price: 28,
    description: 'Smooth steel nib, weighted barrel, refillable with any standard cartridge.',
    colors: [
      { name: 'Midnight', hex: '#1f2a44' },
      { name: 'Oxblood', hex: '#6e1f2a' },
      { name: 'Forest', hex: '#2f4f3a' },
      { name: 'Brass', hex: '#b08d3c' },
    ],
  },
  {
    id: 2,
    name: 'Ledger Notebook',
    category: 'notebooks',
    price: 12,
    description: 'Lay-flat stitched binding, 192 cream pages, ribbon marker.',
    colors: [
      { name: 'Tan', hex: '#b98b5e' },
      { name: 'Ink', hex: '#222222' },
      { name: 'Moss', hex: '#4f6b4a' },
      { name: 'Brick', hex: '#a2432e' },
    ],
  },
  {
    id: 3,
    name: 'Graphite Pencil Tin',
    category: 'desk',
    price: 9,
    description: 'Twelve pencils in a hinged tin, from soft 6B to crisp 2H.',
    colors: [
      { name: 'Silver', hex: '#a8a8a8' },
      { name: 'Copper', hex: '#b87333' },
    ],
  },
  {
    id: 4,
    name: 'Washi Tape Collection',
    category: 'desk',
    price: 6,
    description: 'Six rolls of paper tape for journals, parcels and plans.',
    colors: [
      { name: 'Sunset', hex: '#e08a4b' },
      { name: 'Sage', hex: '#9db08f' },
      { name: 'Dusk', hex: '#7a6fa3' },
    ],
  },
  {
    id: 5,
    name: 'Brush Pen Duo',
    category: 'pens',
    price: 8,
    description: 'Two flexible brush tips for lettering, sketching and bold notes.',
    colors: [
      { name: 'Black', hex: '#1c1917' },
      { name: 'Sepia', hex: '#6b4a2f' },
      { name: 'Navy', hex: '#24365e' },
    ],
  },
  {
    id: 6,
    name: 'Wax Seal Kit',
    category: 'desk',
    price: 18,
    description: 'Brass stamp, melting spoon and three sticks of wax.',
    colors: [
      { name: 'Crimson', hex: '#9b1c2e' },
      { name: 'Gold', hex: '#c8963e' },
      { name: 'Ink', hex: '#1f2a44' },
    ],
  },
  {
    id: 7,
    name: 'Leather Journal',
    category: 'notebooks',
    price: 34,
    description: 'Full-grain leather cover that ages beautifully, with refillable pages.',
    colors: [
      { name: 'Saddle', hex: '#8a5a33' },
      { name: 'Espresso', hex: '#3b2417' },
      { name: 'Olive', hex: '#5b5f3a' },
    ],
  },
  {
    id: 8,
    name: 'Sticky Note Cubes',
    category: 'desk',
    price: 4,
    description: 'A chunky cube of 400 pastel notes, tear-friendly and repositionable.',
    colors: [
      { name: 'Butter', hex: '#f3e2a0' },
      { name: 'Blush', hex: '#f0c4bd' },
      { name: 'Mint', hex: '#bfe0cf' },
    ],
  },
]

export function getStationeryByCategory(categoryId) {
  if (categoryId === 'all') return stationery
  return stationery.filter((item) => item.category === categoryId)
}