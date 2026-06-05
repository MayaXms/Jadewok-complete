export type Ingredient = {
  id: string;
  name: string;
  removable: boolean;
};

export type Drink = {
  id: string;
  name: string;
  price: number;
};

export type Dish = {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  desc: string;
  ingredients: Ingredient[];
};

export const CATEGORIES = [
  { id: 'all', name: 'Todo', emoji: '🍽️' },
  { id: 'entradas', name: 'Entradas', emoji: '🥟' },
  { id: 'sopas', name: 'Sopas', emoji: '🍜' },
  { id: 'fuertes', name: 'Platos Fuertes', emoji: '🍛' },
  { id: 'arroz', name: 'Arroz', emoji: '🍚' },
  { id: 'dimsum', name: 'Dim Sum', emoji: '🥢' },
  { id: 'ninos', name: 'Menú Niños', emoji: '🐼' },
  { id: 'postres', name: 'Postres', emoji: '🍮' },
];

export const DRINKS: Drink[] = [
  { id: 'none', name: 'Sin bebida', price: 0 },
  { id: 'water', name: 'Agua', price: 0 },
  { id: 'jasmine', name: 'Té de Jazmín', price: 1.5 },
  { id: 'soda', name: 'Refresco', price: 2.0 },
  { id: 'orange', name: 'Jugo de Naranja', price: 2.5 },
  { id: 'lychee', name: 'Jugo de Lychee', price: 3.0 },
];

export const DISHES: Dish[] = [
  {
    id: '1',
    name: 'Rollitos Primavera',
    price: 8.50,
    category: 'entradas',
    image: 'https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=400&q=80',
    desc: 'Crujientes rollitos rellenos de verduras y cerdo, acompañados de salsa agridulce',
    ingredients: [
      { id: 'col', name: 'Col', removable: true },
      { id: 'cerdo', name: 'Cerdo', removable: true },
      { id: 'zanahoria', name: 'Zanahoria', removable: true },
      { id: 'cebollin', name: 'Cebollín', removable: true },
      { id: 'masa', name: 'Masa de arroz', removable: false },
    ],
  },
  {
    id: '2',
    name: 'Sopa Wonton',
    price: 9.00,
    category: 'sopas',
    image: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=400&q=80',
    desc: 'Caldo de pollo con wontons rellenos de cerdo y camarón, con cebollín fresco',
    ingredients: [
      { id: 'wonton', name: 'Wonton de cerdo', removable: true },
      { id: 'camaron', name: 'Camarón', removable: true },
      { id: 'cebollin', name: 'Cebollín', removable: true },
      { id: 'caldo', name: 'Caldo de pollo', removable: false },
      { id: 'jengibre', name: 'Jengibre', removable: true },
    ],
  },
  {
    id: '3',
    name: 'Pato Pekinés',
    price: 24.00,
    category: 'fuertes',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=400&q=80',
    desc: 'Pato asado crujiente con piel dorada, acompañado de salsa hoisin y pan de vapor',
    ingredients: [
      { id: 'pato', name: 'Pato', removable: false },
      { id: 'hoisin', name: 'Salsa Hoisin', removable: true },
      { id: 'pepino', name: 'Pepino', removable: true },
      { id: 'cebollin', name: 'Cebollín', removable: true },
      { id: 'pan', name: 'Pan de vapor', removable: true },
    ],
  },
  {
    id: '4',
    name: 'Arroz Frito Especial',
    price: 11.00,
    category: 'arroz',
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=400&q=80',
    desc: 'Arroz frito al wok con camarón, pollo, huevo y verduras salteadas',
    ingredients: [
      { id: 'arroz', name: 'Arroz', removable: false },
      { id: 'camaron', name: 'Camarón', removable: true },
      { id: 'pollo', name: 'Pollo', removable: true },
      { id: 'huevo', name: 'Huevo', removable: true },
      { id: 'chicharo', name: 'Chícharo', removable: true },
      { id: 'zanahoria', name: 'Zanahoria', removable: true },
    ],
  },
  {
    id: '5',
    name: 'Dim Sum Mixto',
    price: 13.50,
    category: 'dimsum',
    image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=400&q=80',
    desc: 'Selección de 6 piezas al vapor: har gow, siu mai y char siu bao',
    ingredients: [
      { id: 'hargao', name: 'Har Gow (camarón)', removable: false },
      { id: 'siumai', name: 'Siu Mai (cerdo)', removable: false },
      { id: 'charsiu', name: 'Char Siu Bao', removable: false },
    ],
  },
  {
    id: '6',
    name: 'Pollo Kung Pao',
    price: 15.00,
    category: 'fuertes',
    image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=400&q=80',
    desc: 'Pollo salteado con cacahuetes, chile seco y vegetales en salsa especiada',
    ingredients: [
      { id: 'pollo', name: 'Pollo', removable: false },
      { id: 'cacahuete', name: 'Cacahuetes', removable: true },
      { id: 'chile', name: 'Chile seco', removable: true },
      { id: 'pimiento', name: 'Pimiento', removable: true },
      { id: 'cebolla', name: 'Cebolla', removable: true },
    ],
  },
  {
    id: '7',
    name: 'Sopa de Mariscos',
    price: 12.00,
    category: 'sopas',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=400&q=80',
    desc: 'Caldo especial con camarón, callo de hacha, surimi y vegetales',
    ingredients: [
      { id: 'camaron', name: 'Camarón', removable: true },
      { id: 'callo', name: 'Callo de hacha', removable: true },
      { id: 'surimi', name: 'Surimi', removable: true },
      { id: 'tofu', name: 'Tofu', removable: true },
      { id: 'caldo', name: 'Caldo especial', removable: false },
    ],
  },
  {
    id: '8',
    name: 'Arroz Cantones',
    price: 9.50,
    category: 'arroz',
    image: 'https://images.unsplash.com/photo-1536304993881-ff86e0c9b15b?auto=format&fit=crop&w=400&q=80',
    desc: 'Clásico arroz salteado con huevo, cebollín y salsa de soya',
    ingredients: [
      { id: 'arroz', name: 'Arroz', removable: false },
      { id: 'huevo', name: 'Huevo', removable: true },
      { id: 'cebollin', name: 'Cebollín', removable: true },
      { id: 'soya', name: 'Salsa de soya', removable: true },
    ],
  },
  {
    id: '9',
    name: 'Gyozas al Vapor',
    price: 10.00,
    category: 'entradas',
    image: 'https://images.unsplash.com/photo-1562802378-063ec186a863?auto=format&fit=crop&w=400&q=80',
    desc: 'Dumplings rellenos de cerdo y col, servidos con salsa ponzu',
    ingredients: [
      { id: 'cerdo', name: 'Cerdo', removable: true },
      { id: 'col', name: 'Col', removable: true },
      { id: 'jengibre', name: 'Jengibre', removable: true },
      { id: 'masa', name: 'Masa', removable: false },
    ],
  },
  {
    id: '10',
    name: 'Flan de Coco',
    price: 5.50,
    category: 'postres',
    image: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?auto=format&fit=crop&w=400&q=80',
    desc: 'Suave flan de leche de coco con caramelo dorado',
    ingredients: [
      { id: 'coco', name: 'Leche de coco', removable: false },
      { id: 'caramelo', name: 'Caramelo', removable: true },
      { id: 'huevo', name: 'Huevo', removable: false },
    ],
  },
  {
    id: '11',
    name: 'Arroz con Pollito',
    price: 6.50,
    category: 'ninos',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=400&q=80',
    desc: 'Arroz blanco con trocitos de pollo suave, perfecto para los más pequeños',
    ingredients: [
      { id: 'arroz', name: 'Arroz blanco', removable: false },
      { id: 'pollo', name: 'Pollo', removable: false },
      { id: 'zanahoria', name: 'Zanahoria cocida', removable: true },
    ],
  },
  {
    id: '12',
    name: 'Fideos con Mantequilla',
    price: 5.00,
    category: 'ninos',
    image: 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=400&q=80',
    desc: 'Fideos chinos suaves con mantequilla y una pizca de soya',
    ingredients: [
      { id: 'fideos', name: 'Fideos chinos', removable: false },
      { id: 'mantequilla', name: 'Mantequilla', removable: true },
      { id: 'soya', name: 'Salsa de soya', removable: true },
    ],
  },
  {
    id: '13',
    name: 'Nuggets de Pollo',
    price: 7.00,
    category: 'ninos',
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=400&q=80',
    desc: 'Nuggets crujientes de pollo con salsa de miel y mostaza',
    ingredients: [
      { id: 'pollo', name: 'Pollo', removable: false },
      { id: 'pan', name: 'Empanizado', removable: false },
      { id: 'miel', name: 'Salsa de miel', removable: true },
    ],
  },
];