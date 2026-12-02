export type MenuCategory =
  | 'All'
  | 'Sandwiches & Toasts'
  | 'Grilled Specials'
  | 'Street Bites'
  | 'Sweet & Classic';

export type VariantOption = 'regular' | 'cheese';

export type SvgArtType =
  | 'veg-sandwich'
  | 'veg-toast'
  | 'masala-tandoori'
  | 'mini-veg-grill'
  | 'masala-grill'
  | 'mini-masala-grill'
  | 'bread-butter'
  | 'bread-butter-toast'
  | 'jam-slice'
  | 'jam-slice-toast'
  | 'nutella-slice';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  description: string;
  regularPrice: number;
  cheesePrice: number | null;
  regularLabel: string;
  image?: string;
  svgArt?: SvgArtType;
  featuredTag?: string;
}

export const MENU_CATEGORIES: MenuCategory[] = [
  'All',
  'Sandwiches & Toasts',
  'Grilled Specials',
  'Street Bites',
  'Sweet & Classic',
];

export const HERO_IMAGE = './src/assets/images/hero_delicious_bites_1796138629943.jpg';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'dabeli',
    name: 'Dabeli',
    category: 'Street Bites',
    description:
      'Authentic Kutchi spiced potato masala in soft buttered pav with roasted peanuts, pomegranate, sweet tamarind chutney, and fine sev.',
    regularPrice: 30,
    cheesePrice: null,
    regularLabel: 'Regular Only',
    image: './src/assets/images/dish_dabeli_1796138630992.jpg',
    featuredTag: 'House Addition',
  },
  {
    id: 'veg-sandwich',
    name: 'Veg Sandwich',
    category: 'Sandwiches & Toasts',
    description:
      'Freshly sliced cucumber, tomato, potato, and crisp onion layered with house mint-coriander chutney and sandwich masala.',
    regularPrice: 50,
    cheesePrice: 80,
    regularLabel: 'Regular',
    image: './assets/shreerang/food2.jpeg',
  },
  {
    id: 'veg-toast-sandwich',
    name: 'Veg Toast Sandwich',
    category: 'Sandwiches & Toasts',
    description:
      'Classic vegetable and mint chutney sandwich toasted in golden butter until crisp on the outside.',
    regularPrice: 60,
    cheesePrice: 90,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_masala_toast_1796138631672.jpg',
  },
  {
    id: 'masala-toast',
    name: 'Masala Toast',
    category: 'Sandwiches & Toasts',
    description:
      'Mumbai-style spiced potato bhaji, diced onions, capsicum, and green chutney pressed golden in a buttered toaster.',
    regularPrice: 60,
    cheesePrice: 90,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_masala_toast_1796138631672.jpg',
    featuredTag: 'Popular',
  },
  {
    id: 'masala-tandoori-toast',
    name: 'Masala Tandoori Toast',
    category: 'Sandwiches & Toasts',
    description:
      'Spiced aloo masala paired with smoky tandoori mayo, crunchy peppers, and herb-buttered toasted bread.',
    regularPrice: 70,
    cheesePrice: 100,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_masala_toast_1796138631672.jpg',
  },
  {
    id: 'cheese-chilli-toast',
    name: 'Cheese Chilli Toast',
    category: 'Sandwiches & Toasts',
    description:
      'Generous melted cheese blended with finely chopped green chillies, capsicum, and oregano on crisp toasted slices.',
    regularPrice: 100,
    cheesePrice: null,
    regularLabel: 'Classic Cheese',
    image: './src/assets/images/dish_masala_toast_1796138631672.jpg',
  },
  {
    id: 'veg-grill-sandwich',
    name: 'Veg Grill Sandwich',
    category: 'Grilled Specials',
    description:
      'Three-layer jumbo club grill packed with spiced potato, crisp veggies, fresh green chutney, and toasted grill marks.',
    regularPrice: 120,
    cheesePrice: 150,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_veg_grill_sandwich_1796138631170.jpg',
    featuredTag: 'Bestseller',
  },
  {
    id: 'mini-veg-grill-sandwich',
    name: 'Mini Veg Grill Sandwich',
    category: 'Grilled Specials',
    description:
      'Compact two-slice grilled vegetable sandwich with house mint chutney and chaat masala.',
    regularPrice: 80,
    cheesePrice: 110,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_veg_grill_sandwich_1796138631170.jpg',
  },
  {
    id: 'masala-grill-sandwich',
    name: 'Masala Grill Sandwich',
    category: 'Grilled Specials',
    description:
      'Hearty three-layer grilled sandwich loaded with tempered potato masala, tomatoes, capsicum, and signature chutney.',
    regularPrice: 120,
    cheesePrice: 150,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_veg_grill_sandwich_1796138631170.jpg',
  },
  {
    id: 'mini-masala-grill-sandwich',
    name: 'Mini Masala Grill Sandwich',
    category: 'Grilled Specials',
    description:
      'Crisp mini grill stuffed with spiced Bombay masala potato and fresh coriander chutney.',
    regularPrice: 80,
    cheesePrice: 110,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_masala_toast_1796138631672.jpg',
  },
  {
    id: 'paneer-grill-sandwich',
    name: 'Paneer Grill Sandwich',
    category: 'Grilled Specials',
    description:
      'Char-grilled jumbo sandwich filled with marinated paneer cubes, crunchy bell peppers, and aromatic spices.',
    regularPrice: 200,
    cheesePrice: 230,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_paneer_grill_1796138632501.jpg',
    featuredTag: 'Chef Special',
  },
  {
    id: 'garlic-bread',
    name: 'Garlic Bread',
    category: 'Street Bites',
    description:
      'Four warm slices brushed with roasted garlic herb butter and toasted until fragrant and golden.',
    regularPrice: 100,
    cheesePrice: null,
    regularLabel: '4 Pieces',
    image: './src/assets/images/dish_garlic_nutella_1796138633033.jpg',
  },
  {
    id: 'bread-butter',
    name: 'Bread Butter',
    category: 'Sweet & Classic',
    description:
      'Soft white bread generously spread with creamy salted Amul butter.',
    regularPrice: 30,
    cheesePrice: 60,
    regularLabel: 'Regular',
    svgArt: 'bread-butter',
  },
  {
    id: 'bread-butter-toast',
    name: 'Bread Butter Toast',
    category: 'Sweet & Classic',
    description:
      'Crisp golden toasted bread layered with rich melted butter.',
    regularPrice: 40,
    cheesePrice: 70,
    regularLabel: 'Regular',
    svgArt: 'bread-butter-toast',
  },
  {
    id: 'jam-slice',
    name: 'Jam Slice',
    category: 'Sweet & Classic',
    description:
      'Soft fresh bread paired with smooth butter and sweet mixed-fruit jam.',
    regularPrice: 40,
    cheesePrice: 70,
    regularLabel: 'Regular',
    svgArt: 'jam-slice',
  },
  {
    id: 'jam-slice-toast',
    name: 'Jam Slice Toast',
    category: 'Sweet & Classic',
    description:
      'Warm butter-toasted slices finished with fruity mixed-berry jam.',
    regularPrice: 50,
    cheesePrice: 80,
    regularLabel: 'Regular',
    svgArt: 'jam-slice-toast',
  },
  {
    id: 'nutella-slice',
    name: 'Nutella Slice',
    category: 'Sweet & Classic',
    description:
      'Fresh bread generously slathered with velvety Nutella hazelnut cocoa spread.',
    regularPrice: 60,
    cheesePrice: 90,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_garlic_nutella_1796138633033.jpg',
  },
  {
    id: 'nutella-slice-toast',
    name: 'Nutella Slice Toast',
    category: 'Sweet & Classic',
    description:
      'Crisp warm toast layered with rich melted Nutella hazelnut spread.',
    regularPrice: 70,
    cheesePrice: 100,
    regularLabel: 'Regular',
    image: './src/assets/images/dish_garlic_nutella_1796138633033.jpg',
  },
];
