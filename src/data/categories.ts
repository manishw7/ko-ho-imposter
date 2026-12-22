import type { Category, RawWord, WordEntry } from '../engine/types'
import { CATEGORY_NE, WORDS_NE } from './nepali'

/**
 * The built-in word library.
 *
 * Add words by dropping a string into a category's word list. Mark a word as
 * slightly less common with N('word') so the Easy difficulty stays friendly.
 * Nepali labels live in `nepali.ts`; missing ones fall back to English.
 * Duplicate words within one category are rejected by the data tests.
 */

const N = (word: string): WordEntry => ({ word, level: 'normal' })

const cat = (
  id: string,
  name: string,
  group: string,
  emoji: string,
  words: RawWord[],
): Category => {
  const meta = CATEGORY_NE[id]
  return {
    id,
    name,
    group,
    emoji,
    nameNe: meta?.name,
    groupNe: meta?.group,
    words: words.map((w) => {
      const base: WordEntry = typeof w === 'string' ? { word: w, level: 'easy' } : w
      return { ...base, ne: WORDS_NE[id]?.[base.word] }
    }),
  }
}

export const BUILT_IN_CATEGORIES: Category[] = [
  // ─── Everyday Life ────────────────────────────────────────────────────────
  cat('household-items', 'Household Items', 'Everyday Life', '🏠', [
    'Bucket', 'Broom', 'Mop', 'Dustpan', 'Mirror', 'Clock', 'Pillow', 'Blanket',
    'Curtain', 'Lamp', 'Key', 'Lock', 'Umbrella', 'Wallet', 'Basket', 'Trash Can',
    'Candle', 'Matchbox', 'Iron', 'Hanger', 'Towel', 'Soap', 'Scissors', 'Tape',
    'Needle', N('Detergent'), N('Clothesline'), N('Doormat'),
  ]),
  cat('kitchen-items', 'Kitchen Items', 'Everyday Life', '🍳', [
    'Spoon', 'Fork', 'Knife', 'Plate', 'Bowl', 'Cup', 'Glass', 'Kettle', 'Frying Pan',
    'Pot', 'Spatula', 'Ladle', 'Grater', 'Peeler', 'Whisk', 'Strainer',
    'Cutting Board', 'Refrigerator', 'Stove', 'Microwave', 'Toaster', 'Blender',
    'Rolling Pin', 'Tray', 'Jug', 'Apron', N('Thermos'), N('Pressure Cooker'),
  ]),
  cat('furniture', 'Furniture', 'Everyday Life', '🪑', [
    'Chair', 'Table', 'Bed', 'Sofa', 'Bookshelf', 'Wardrobe', 'Desk', 'Stool',
    'Bench', 'Cupboard', 'Drawer', 'Dresser', 'Rocking Chair', 'Hammock',
    'Bean Bag', 'Coffee Table', 'Recliner', 'Bunk Bed', 'Cabinet', 'Coat Rack',
    'Side Table', 'Swivel Chair', 'Mattress', 'Shoe Rack', 'Dining Table',
  ]),
  cat('school-supplies', 'School Supplies', 'Everyday Life', '🎒', [
    'Notebook', 'Pencil', 'Eraser', 'Sharpener', 'Ruler', 'Backpack', 'Crayon',
    'Marker', 'Chalk', 'Blackboard', 'Glue Stick', 'Geometry Box', 'Lunch Box',
    'Textbook', 'Report Card', 'Stapler', 'Calculator', 'Paintbrush',
    'Watercolor Set', 'Compass', 'Pencil Case', 'Highlighter', 'Sticky Notes',
    'Globe', 'Paper Clip', N('Whiteboard'),
  ]),
  cat('clothing', 'Clothing', 'Everyday Life', '👕', [
    'T-Shirt', 'Shirt', 'Jeans', 'Trousers', 'Skirt', 'Dress', 'Sari', 'Jacket',
    'Sweater', 'Hoodie', 'Shorts', 'Socks', 'Shoes', 'Sandals', 'Slippers',
    'Boots', 'Cap', 'Beanie', 'Scarf', 'Gloves', 'Belt', 'Tie', 'Kurta',
    'Pajamas', 'Raincoat', N('Dhoti'),
  ]),
  cat('electronics', 'Electronics', 'Everyday Life', '🔌', [
    'Phone', 'Laptop', 'Television', 'Headphones', 'Charger', 'Mouse', 'Keyboard',
    'Speaker', 'Camera', 'Tablet', 'Smartwatch', 'Printer', 'Router',
    'Remote Control', 'Power Bank', 'Game Console', 'Microphone', 'Flashlight',
    'Drone', 'Earbuds', 'Projector', 'Hard Drive', 'USB Cable',
    N('Extension Cord'), N('Smart Bulb'), N('Digital Clock'),
  ]),

  // ─── Food & Drinks ────────────────────────────────────────────────────────
  cat('fruits', 'Fruits', 'Food & Drinks', '🍎', [
    'Apple', 'Banana', 'Mango', 'Orange', 'Grapes', 'Watermelon', 'Pineapple',
    'Strawberry', 'Papaya', 'Guava', 'Lemon', 'Coconut', 'Kiwi', 'Peach', 'Pear',
    'Plum', 'Cherry', 'Blueberry', 'Avocado', 'Lychee', 'Jackfruit', 'Muskmelon',
    N('Pomegranate'), N('Raspberry'), N('Custard Apple'), N('Dragon Fruit'),
  ]),
  cat('vegetables', 'Vegetables', 'Food & Drinks', '🥕', [
    'Potato', 'Tomato', 'Onion', 'Carrot', 'Cauliflower', 'Cabbage', 'Spinach',
    'Eggplant', 'Pumpkin', 'Cucumber', 'Radish', 'Peas', 'Corn', 'Broccoli',
    'Bell Pepper', 'Green Beans', 'Bitter Gourd', 'Okra', 'Beetroot', 'Turnip',
    'Ginger', 'Garlic', 'Green Chili', 'Mushroom', 'Sweet Potato', N('Spring Onion'),
  ]),
  cat('fast-food', 'Fast Food', 'Food & Drinks', '🍔', [
    'Pizza', 'Burger', 'French Fries', 'Hot Dog', 'Sandwich', 'Nachos',
    'Fried Chicken', 'Wrap', 'Donut', 'Onion Rings', 'Chicken Nuggets', 'Corn Dog',
    'Taco', 'Burrito', 'Chicken Lollipop', 'Chicken Wings', 'Garlic Bread',
    'Mozzarella Sticks', 'Pasta', 'Ramen', 'Spring Roll', 'Chowmein', 'Sausage',
    'Mac and Cheese', N('Chili Cheese Fries'),
  ]),
  cat('nepali-food', 'Nepali Food', 'Food & Drinks', '🥟', [
    'Momo', 'Dal Bhat', 'Sel Roti', 'Gundruk', 'Dhindo', 'Aloo Tama', 'Chukauni',
    'Chatamari', 'Yomari', 'Thukpa', 'Samay Baji', 'Sekuwa', 'Kheer', 'Saag',
    'Kwati', 'Chiura', 'Bhatmas', 'Tarkari', 'Aloo Paratha', 'Juju Dhau', 'Chatpate',
    'Puri', N('Malpuwa'), N('Sukuti'), N('Chhurpi'), N('Thakali Set'),
  ]),
  cat('desserts', 'Desserts', 'Food & Drinks', '🍰', [
    'Cake', 'Ice Cream', 'Chocolate', 'Cookie', 'Brownie', 'Cupcake', 'Pudding',
    'Jelly', 'Pie', 'Cheesecake', 'Gulab Jamun', 'Rasgulla', 'Halwa', 'Jalebi',
    'Waffle', 'Pancake', 'Barfi', 'Custard', 'Muffin', 'Lollipop', 'Fudge',
    'Caramel', 'Marshmallow', 'Banana Split', 'Chocolate Bar', N('Whipped Cream'),
  ]),
  cat('drinks', 'Drinks', 'Food & Drinks', '🥤', [
    'Water', 'Tea', 'Coffee', 'Milk', 'Orange Juice', 'Soda', 'Lemonade',
    'Milkshake', 'Smoothie', 'Hot Chocolate', 'Lassi', 'Buttermilk', 'Coconut Water',
    'Green Tea', 'Cold Coffee', 'Mango Shake', 'Cola', 'Mocktail', 'Sugarcane Juice',
    'Iced Tea', 'Energy Drink', 'Sparkling Water', 'Tomato Juice', 'Fruit Punch',
    N('Cocoa'), N('Masala Tea'),
  ]),

  // ─── Animals & Nature ────────────────────────────────────────────────────
  cat('animals', 'Animals', 'Animals & Nature', '🐘', [
    'Dog', 'Cat', 'Cow', 'Buffalo', 'Goat', 'Sheep', 'Horse', 'Pig', 'Rabbit',
    'Elephant', 'Tiger', 'Lion', 'Monkey', 'Bear', 'Deer', 'Wolf', 'Fox', 'Giraffe',
    'Zebra', 'Hippo', 'Rhino', 'Kangaroo', 'Panda', 'Camel', 'Donkey', 'Squirrel',
    N('Leopard'), N('Yak'),
  ]),
  cat('birds', 'Birds', 'Animals & Nature', '🦜', [
    'Crow', 'Sparrow', 'Parrot', 'Pigeon', 'Peacock', 'Eagle', 'Owl', 'Duck',
    'Chicken', 'Swan', 'Flamingo', 'Penguin', 'Ostrich', 'Woodpecker', 'Cuckoo',
    'Myna', 'Dove', 'Vulture', 'Hawk', 'Rooster', 'Quail', 'Kingfisher', 'Turkey',
    'Goose', N('Hummingbird'),
  ]),
  cat('sea-animals', 'Sea Animals', 'Animals & Nature', '🐬', [
    'Fish', 'Shark', 'Dolphin', 'Whale', 'Octopus', 'Squid', 'Crab', 'Lobster',
    'Jellyfish', 'Starfish', 'Seahorse', 'Turtle', 'Stingray', 'Clownfish',
    'Salmon', 'Eel', 'Oyster', 'Clam', 'Shrimp', 'Walrus', 'Seal', 'Sea Lion',
    'Angelfish', 'Pufferfish', N('Swordfish'),
  ]),
  cat('insects', 'Insects & Crawlies', 'Animals & Nature', '🐝', [
    'Butterfly', 'Bee', 'Ant', 'Mosquito', 'Housefly', 'Spider', 'Ladybug',
    'Dragonfly', 'Grasshopper', 'Cricket', 'Beetle', 'Caterpillar', 'Moth',
    'Termite', 'Wasp', 'Cockroach', 'Firefly', 'Centipede', 'Snail', 'Scorpion',
    'Earthworm', 'Stick Insect', N('Leech'), N('Cicada'), N('Bumblebee'),
  ]),
  cat('flowers-plants', 'Flowers & Plants', 'Animals & Nature', '🌸', [
    'Rose', 'Sunflower', 'Tulip', 'Lily', 'Orchid', 'Marigold', 'Jasmine', 'Lotus',
    'Daisy', 'Hibiscus', 'Rhododendron', 'Poinsettia', 'Peony', 'Daffodil', 'Cactus',
    'Bamboo', 'Fern', 'Mint', 'Basil', 'Aloe Vera', 'Money Plant', 'Snake Plant',
    N('Bougainvillea'), N('Magnolia'), N('Chrysanthemum'),
  ]),
  cat('weather-nature', 'Weather & Nature', 'Animals & Nature', '🌦️', [
    'Rain', 'Sun', 'Moon', 'Star', 'Cloud', 'Rainbow', 'Thunder', 'Lightning',
    'Snow', 'Fog', 'Wind', 'Storm', 'Hail', 'Earthquake', 'Volcano', 'River',
    'Mountain', 'Ocean', 'Waterfall', 'Forest', 'Desert', 'Beach', 'Island',
    N('Glacier'), N('Tornado'),
  ]),

  // ─── Entertainment ───────────────────────────────────────────────────────
  cat('movies', 'Movies', 'Entertainment', '🎬', [
    'Titanic', 'Frozen', 'The Lion King', 'Toy Story', 'Finding Nemo',
    'Harry Potter', 'Spider-Man', 'Batman', 'Superman', 'Avatar', 'Jurassic Park',
    'Cinderella', 'Aladdin', 'Shrek', 'Kung Fu Panda', 'Moana', 'Cars', 'Up',
    'Inside Out', 'Star Wars', 'The Avengers', 'Jumanji', 'Home Alone',
    N('Encanto'), N('Ratatouille'),
  ]),
  cat('cartoons', 'Cartoons & Characters', 'Entertainment', '🎨', [
    'Mickey Mouse', 'Tom and Jerry', 'Scooby-Doo', 'Popeye', 'Bugs Bunny',
    'SpongeBob', 'Doraemon', 'Shinchan', 'Pikachu', 'Peppa Pig', 'Ben 10',
    'Powerpuff Girls', 'Phineas and Ferb', 'Motu Patlu', 'Chhota Bheem',
    'Ninja Hattori', 'Oggy', 'Dexter', 'Johnny Bravo', 'Donald Duck',
    'Winnie the Pooh', 'Elsa', 'Buzz Lightyear', 'Woody', N('Pink Panther'),
  ]),
  cat('games', 'Games', 'Entertainment', '🎮', [
    'Ludo', 'Chess', 'Carrom', 'Monopoly', 'Uno', 'Hide and Seek', 'Tag',
    'Musical Chairs', 'Snakes and Ladders', 'Scrabble', 'Jenga', 'Pictionary',
    'Charades', 'Antakshari', 'Minecraft', 'Among Us', 'Candy Crush',
    'Subway Surfers', 'Temple Run', 'Mario Kart', 'Roblox', 'Angry Birds',
    'Fruit Ninja', 'Pac-Man', 'Tetris',
  ]),
  cat('sports', 'Sports', 'Entertainment', '⚽', [
    'Cricket', 'Football', 'Basketball', 'Tennis', 'Badminton', 'Volleyball',
    'Hockey', 'Golf', 'Boxing', 'Wrestling', 'Swimming', 'Running', 'Cycling',
    'Table Tennis', 'Baseball', 'Rugby', 'Kabaddi', 'Archery', 'Skating',
    'Gymnastics', 'Skiing', 'Surfing', 'Horse Riding', 'Dodgeball', N('Long Jump'),
  ]),
  cat('instruments', 'Musical Instruments', 'Entertainment', '🎸', [
    'Guitar', 'Piano', 'Violin', 'Drum', 'Flute', 'Trumpet', 'Saxophone', 'Tabla',
    'Madal', 'Sarangi', 'Harmonium', 'Ukulele', 'Cello', 'Clarinet', 'Xylophone',
    'Banjo', 'Harp', 'Accordion', 'Dhol', 'Cymbals', 'Bongo', 'Trombone',
    N('Tambourine'), N('Bass Guitar'), N('Electric Guitar'),
  ]),

  // ─── Places & Travel ─────────────────────────────────────────────────────
  cat('countries', 'Countries', 'Places & Travel', '🌍', [
    'Nepal', 'India', 'China', 'Japan', 'United States', 'United Kingdom',
    'France', 'Germany', 'Italy', 'Spain', 'Brazil', 'Canada', 'Australia',
    'Russia', 'Egypt', 'Thailand', 'South Korea', 'Mexico', 'Kenya', 'Argentina',
    'Turkey', 'Greece', 'Portugal', 'Vietnam', 'Indonesia', 'South Africa',
  ]),
  cat('famous-places', 'Famous Places', 'Places & Travel', '🗺️', [
    'Eiffel Tower', 'Taj Mahal', 'Great Wall of China', 'Pyramids of Egypt',
    'Statue of Liberty', 'Machu Picchu', 'Colosseum', 'Big Ben',
    'Sydney Opera House', 'Christ the Redeemer', 'Mount Everest', 'Niagara Falls',
    'Times Square', 'Disneyland', 'Louvre Museum', 'Golden Gate Bridge',
    'Sahara Desert', 'Amazon Rainforest', 'Venice Canals', 'Santorini', 'Petra',
    'Stonehenge', 'Burj Khalifa', 'Grand Canyon', N('Angkor Wat'),
  ]),
  cat('transport', 'Modes of Transport', 'Places & Travel', '🚗', [
    'Car', 'Bus', 'Bicycle', 'Motorcycle', 'Train', 'Airplane', 'Boat', 'Ship',
    'Helicopter', 'Auto Rickshaw', 'Truck', 'Taxi', 'Subway', 'Tram', 'Scooter',
    'Skateboard', 'Roller Skates', 'Horse Cart', 'Ferry', 'Rocket', 'Ambulance',
    'Fire Truck', 'Tractor', 'Cable Car', N('Hot Air Balloon'),
  ]),
  cat('places-around-us', 'Places Around Us', 'Places & Travel', '🏥', [
    'School', 'Hospital', 'Park', 'Market', 'Restaurant', 'Bank', 'Library',
    'Cinema', 'Temple', 'Mosque', 'Church', 'Gym', 'Playground', 'Zoo', 'Museum',
    'Bakery', 'Pharmacy', 'Police Station', 'Fire Station', 'Bus Stop', 'Airport',
    'Hotel', 'Mall', 'Post Office', 'Swimming Pool',
  ]),

  // ─── People & Activities ────────────────────────────────────────────────
  cat('professions', 'Professions', 'People & Activities', '👩‍⚕️', [
    'Doctor', 'Teacher', 'Engineer', 'Farmer', 'Chef', 'Police Officer',
    'Firefighter', 'Pilot', 'Driver', 'Singer', 'Dancer', 'Actor', 'Artist',
    'Writer', 'Lawyer', 'Nurse', 'Electrician', 'Plumber', 'Tailor', 'Barber',
    'Shopkeeper', 'Soldier', 'Scientist', 'Astronaut', 'Photographer', 'Gardener',
    N('Postman'), N('Carpenter'),
  ]),
  cat('hobbies', 'Hobbies', 'People & Activities', '🎯', [
    'Reading', 'Painting', 'Singing', 'Dancing', 'Cooking', 'Gardening',
    'Photography', 'Gaming', 'Hiking', 'Fishing', 'Knitting', 'Sketching',
    'Pottery', 'Origami', 'Camping', 'Birdwatching', 'Baking', 'Blogging',
    'Collecting Stamps', 'Playing Guitar', 'Swimming', 'Yoga', 'Woodworking',
    N('Star Gazing'), 'Kite Flying',
  ]),
  cat('body-parts', 'Body Parts', 'People & Activities', '🧠', [
    'Head', 'Hair', 'Eye', 'Ear', 'Nose', 'Mouth', 'Tooth', 'Tongue', 'Neck',
    'Shoulder', 'Arm', 'Elbow', 'Hand', 'Finger', 'Thumb', 'Chest', 'Back',
    'Stomach', 'Leg', 'Knee', 'Foot', 'Toe', 'Heart', 'Brain', 'Skin',
  ]),
  cat('family', 'Family Relationships', 'People & Activities', '👨‍👩‍👧', [
    'Mother', 'Father', 'Sister', 'Brother', 'Grandmother', 'Grandfather', 'Aunt',
    'Uncle', 'Cousin', 'Nephew', 'Niece', 'Son', 'Daughter', 'Wife', 'Husband',
    'Baby', 'Grandson', 'Granddaughter', 'Mother-in-law', 'Father-in-law', 'Twin',
    'Sibling', 'Parents', 'Children', N('Stepbrother'),
  ]),

  // ─── Nepal & Culture ────────────────────────────────────────────────────
  cat('nepali-festivals', 'Nepali Festivals', 'Nepal & Culture', '🪔', [
    'Dashain', 'Tihar', 'Holi', 'Chhath', 'Losar', 'Buddha Jayanti',
    'Janai Purnima', 'Teej', 'Maghe Sankranti', 'Indra Jatra', 'Bisket Jatra',
    'Gai Jatra', 'Nag Panchami', 'Krishna Janmashtami', 'Shivaratri',
    'Ghode Jatra', 'Kushe Aunsi', 'Rato Machhindranath Jatra', 'Yomari Punhi',
    'Udhauli', 'Ubhauli', 'Eid', 'Christmas', 'Saraswati Puja', 'Bhai Tika',
  ]),
  cat('nepal-places', 'Famous Places in Nepal', 'Nepal & Culture', '🏔️', [
    'Everest Base Camp', 'Kathmandu Durbar Square', 'Patan Durbar Square',
    'Bhaktapur Durbar Square', 'Swayambhunath', 'Boudhanath', 'Pashupatinath',
    'Pokhara', 'Phewa Lake', 'Annapurna', 'Lumbini', 'Chitwan National Park',
    'Nagarkot', 'Manakamana', 'Rara Lake', 'Janakpur', 'Muktinath',
    'Tilicho Lake', 'Gosainkunda', 'Dharan', 'Namche Bazaar', 'Ilam',
    'Bandipur', 'Tansen', 'Kanyam',
  ]),
  cat('nepali-traditions', 'Nepali Traditions', 'Nepal & Culture', '🎎', [
    'Namaste', 'Tika', 'Jamara', 'Sagun', 'Deusi', 'Bhailo', 'Dohori', 'Jatra',
    'Kumari', 'Ghatasthapana', 'Bhai Tika', 'Bhajan', 'Kirtan', 'Ropai',
    'Dhan Nach', 'Mha Puja', 'Lakhey Dance', 'Wedding Ceremony',
    'Welcome Garland', 'Temple Puja', 'Alms Giving', 'Haldi Ceremony',
    'Rice Feeding Ceremony', N('Bratabandha'), N('Ihi'),
  ]),
  cat('nepali-objects', 'Nepali Objects', 'Nepal & Culture', '🏺', [
    'Khukuri', 'Dhaka Topi', 'Doko', 'Nanglo', 'Gundri', 'Karuwa', 'Amkhora',
    'Chulo', 'Pote', 'Tilhari', 'Bakhu', 'Gunyu Cholo', 'Khada', 'Gagri',
    'Tapari', 'Duna', 'Janto', 'Silauto', 'Hasiya', 'Kodalo', 'Madal', 'Sarangi',
    'Dhol', N('Hukka'), N('Chauri'), N('Damaru'),
  ]),
]

export const CATEGORY_GROUPS: string[] = Array.from(
  new Set(BUILT_IN_CATEGORIES.map((c) => c.group)),
)

/** Flat helper: all words in the library, used for stats and tests. */
export const TOTAL_BUILT_IN_WORDS = BUILT_IN_CATEGORIES.reduce(
  (sum, c) => sum + c.words.length,
  0,
)
