-- Saffron & Flame — Seed Data for Categories & Products
-- Run AFTER supabase/schema.sql

insert into public.categories (name, slug, description, image_url, display_order) values
  ('Burgers', 'burgers', 'Hand-smashed patties, brioche buns, and house-crafted sauces.', '/images/burger-classic.jpg', 1),
  ('Pizza', 'pizza', '48-hour fermented dough baked in our 450°C stone oven.', '/images/pizza-margherita.jpg', 2),
  ('Indian Food', 'indian-food', 'Slow-simmered gravies, aromatic dum biryanis, and tandoori breads.', '/images/indian-biryani.jpg', 3),
  ('Chinese Food', 'chinese-food', 'High-flame wok-tossed noodles, fried rice, and crispy Manchurian.', '/images/chinese-hakka.jpg', 4),
  ('Snacks', 'snacks', 'Crispy golden bites, loaded fries, and artisanal street snacks.', '/images/snacks-loaded-fries.jpg', 5),
  ('Desserts', 'desserts', 'Warm molten cakes, rich Indian sweets, and Belgian chocolates.', '/images/dessert-lava-cake.jpg', 6),
  ('Beverages', 'beverages', 'Fresh-churned lassi, cold brews, and sparkling fruit coolers.', '/images/beverage-mango-lassi.jpg', 7)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  image_url = excluded.image_url,
  display_order = excluded.display_order;

insert into public.products (
  id, slug, name, short_description, description, category_id, category_name,
  price, original_price, images, is_available, is_featured, is_popular, is_latest,
  rating, review_count, prep_time_mins, is_veg, spice_levels, sizes, addons
)
select
  p.id::uuid,
  p.slug,
  p.name,
  p.short_description,
  p.description,
  c.id,
  p.category_name,
  p.price,
  p.original_price,
  p.images,
  true,
  p.is_featured,
  p.is_popular,
  p.is_latest,
  p.rating,
  p.review_count,
  p.prep_time_mins,
  p.is_veg,
  p.spice_levels,
  p.sizes::jsonb,
  p.addons::jsonb
from (values
  (
    '11111111-1111-4111-8111-111111111101',
    'smoky-double-smash-burger',
    'Smoky Double Smash Burger',
    'Double seared patties, aged cheddar, caramelized onions & smoky chipotle aioli.',
    'Two crusted smash patties seared to order on a blazing flat-top, layered with double aged cheddar, sweet caramelized onions, dill pickles, crisp iceberg lettuce, and our house-smoked chipotle aioli inside a toasted butter brioche bun.',
    'Burgers', 299.00, 349.00,
    array['/images/burger-classic.jpg', '/images/hero-feast.jpg', '/images/snacks-loaded-fries.jpg'],
    true, true, false, 4.9, 214, 18, false,
    array['Mild', 'Medium', 'Hot'],
    '[{"label":"Single Patty","extraPrice":0},{"label":"Double Patty","extraPrice":70},{"label":"Combo (+Fries & Coke)","extraPrice":120}]',
    '[{"name":"Extra Aged Cheddar","price":45},{"name":"Crispy Onion Rings","price":55},{"name":"Truffle Mayo Dip","price":35}]'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'crispy-paneer-tikka-burger',
    'Crispy Paneer Tikka Burger',
    'Herb-crusted cottage cheese, tandoori mayo, pickled slaw & toasted brioche.',
    'Thick slab of fresh malai paneer marinated in Kashmiri chili and roasted cumin, panko-crusted till golden, topped with crunchy cabbage slaw, mint-coriander drizzle, and smoky tandoori mayo.',
    'Burgers', 249.00, 289.00,
    array['/images/burger-classic.jpg', '/images/snacks-loaded-fries.jpg', '/images/hero-feast.jpg'],
    false, true, true, 4.7, 142, 16, true,
    array['Mild', 'Medium', 'Hot'],
    '[{"label":"Regular","extraPrice":0},{"label":"Large (Double Paneer)","extraPrice":65}]',
    '[{"name":"Extra Cheese Slice","price":40},{"name":"Jalapenos & Olives","price":30}]'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'wood-fired-margherita-classico',
    'Wood-Fired Margherita Classico',
    'San Marzano tomato base, fresh buffalo mozzarella, sweet basil & olive oil.',
    'Hand-stretched 48-hour sourdough baked at 450°C for a blistered airy cornicione, topped with crushed San Marzano tomatoes, creamy buffalo mozzarella, fresh sweet basil leaves, and extra-virgin olive oil.',
    'Pizza', 399.00, 449.00,
    array['/images/pizza-margherita.jpg', '/images/hero-feast.jpg', '/images/snacks-loaded-fries.jpg'],
    true, true, false, 4.9, 308, 22, true,
    array['Mild', 'Medium', 'Hot'],
    '[{"label":"Small (8\")","extraPrice":0},{"label":"Medium (10\")","extraPrice":120},{"label":"Large (12\")","extraPrice":220}]',
    '[{"name":"Extra Mozzarella Burst","price":85},{"name":"Roasted Garlic & Chili Oil","price":35},{"name":"Black Olives & Sun-Dried Tomato","price":60}]'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'peri-peri-pepperoni-farmhouse',
    'Spicy Peri-Peri & Charred Pepper Pizza',
    'Fire-roasted bell peppers, smoked paprika sauce, mozzarella & jalapenos.',
    'Our stone-baked thin crust topped with house peri-peri tomato passata, charred tri-color bell peppers, sweet red onions, pickled jalapenos, and bubbling mozzarella.',
    'Pizza', 459.00, null,
    array['/images/pizza-margherita.jpg', '/images/hero-feast.jpg', '/images/burger-classic.jpg'],
    false, false, true, 4.6, 97, 24, true,
    array['Medium', 'Hot', 'Extra Hot'],
    '[{"label":"Small (8\")","extraPrice":0},{"label":"Medium (10\")","extraPrice":130},{"label":"Large (12\")","extraPrice":240}]',
    '[{"name":"Extra Cheese","price":80},{"name":"Grilled Mushrooms","price":55}]'
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'hyderabadi-saffron-dum-biryani',
    'Hyderabadi Saffron Dum Biryani',
    'Aged basmati rice slow-cooked on dum with saffron, mint & spiced chicken.',
    'Long-grain aged basmati steamed on sealed dum with tender herb-marinated chicken, caramelized golden birista onions, Kashmiri saffron milk, fresh mint, and whole aromatic spices. Served with cooling cucumber raita.',
    'Indian Food', 369.00, 419.00,
    array['/images/indian-biryani.jpg', '/images/indian-butter-chicken.jpg', '/images/snacks-loaded-fries.jpg'],
    true, true, false, 4.9, 412, 25, false,
    array['Mild', 'Medium', 'Authentic Hyderabadi Hot'],
    '[{"label":"Regular (Serves 1)","extraPrice":0},{"label":"Handi (Serves 2)","extraPrice":260},{"label":"Family Bucket (Serves 4)","extraPrice":580}]',
    '[{"name":"Extra Boiled Egg & Mirchi Salan","price":45},{"name":"Extra Cucumber Raita","price":35},{"name":"Roasted Cashew Garnish","price":50}]'
  ),
  (
    '11111111-1111-4111-8111-111111111106',
    'old-delhi-butter-chicken-naan',
    'Old Delhi Butter Chicken & Garlic Naan',
    'Char-grilled tikka simmered in velvety tomato-fenugreek makhani gravy.',
    'Smoky tandoor-roasted chicken tikka simmered slowly in vine-ripened tomato puree, white butter, cream, and toasted kasuri methi. Paired with two blistered butter garlic naans.',
    'Indian Food', 389.00, 439.00,
    array['/images/indian-butter-chicken.jpg', '/images/indian-biryani.jpg', '/images/snacks-loaded-fries.jpg'],
    true, true, false, 4.8, 276, 22, false,
    array['Mild', 'Medium', 'Hot'],
    '[{"label":"Single Bowl + 2 Naan","extraPrice":0},{"label":"Full Portion + 3 Naan","extraPrice":170}]',
    '[{"name":"Extra Butter Garlic Naan","price":55},{"name":"Jeera Basmati Rice","price":95},{"name":"Sirka Pyaz & Green Chutney","price":25}]'
  ),
  (
    '11111111-1111-4111-8111-111111111107',
    'chili-garlic-hakka-noodles-combo',
    'Chili Garlic Hakka Noodles & Manchurian',
    'High-flame wok noodles tossed with crisp veggies & gravy Manchurian.',
    'Springy artisan noodles tossed over high wok flame with burnt garlic, crushed red chilies, julienned bell peppers, spring onions, and dark soy, paired with golden vegetable Manchurian dumplings.',
    'Chinese Food', 279.00, 319.00,
    array['/images/chinese-hakka.jpg', '/images/snacks-loaded-fries.jpg', '/images/indian-biryani.jpg'],
    false, true, true, 4.7, 189, 18, true,
    array['Mild', 'Medium', 'Schezwan Hot'],
    '[{"label":"Regular Bowl","extraPrice":0},{"label":"Large Combo Bowl","extraPrice":90}]',
    '[{"name":"Extra Crispy Manchurian (4 pcs)","price":75},{"name":"House Schezwan Chili Oil","price":30}]'
  ),
  (
    '11111111-1111-4111-8111-111111111108',
    'schezwan-crispy-chili-paneer',
    'Schezwan Crispy Chili Paneer Bowl',
    'Wok-glazed cottage cheese tossed in fiery Sichuan pepper & honey glaze.',
    'Velvety paneer cubes flash-fried to a light crunch and glazed in house-fermented Schezwan sauce with diced capsicum, scallions, and toasted white sesame seeds.',
    'Chinese Food', 295.00, null,
    array['/images/chinese-hakka.jpg', '/images/indian-butter-chicken.jpg', '/images/snacks-loaded-fries.jpg'],
    false, false, true, 4.6, 112, 17, true,
    array['Medium', 'Hot', 'Extra Hot'],
    '[{"label":"Starter Portion","extraPrice":0},{"label":"With Burnt Garlic Fried Rice","extraPrice":110}]',
    '[{"name":"Spring Rolls (2 pcs)","price":70},{"name":"Toasted Cashews","price":45}]'
  ),
  (
    '11111111-1111-4111-8111-111111111109',
    'peri-peri-fries-samosa-platter',
    'Peri-Peri Fries & Artisan Samosa Platter',
    'Crispy masala skin-on fries, flaky Punjabi samosas & dual house dips.',
    'Double-cooked golden fries dusted with smoky peri-peri spice paired with flaky hand-folded potato-pea samosas, fresh mint-coriander chutney, and creamy roasted garlic dip.',
    'Snacks', 189.00, 229.00,
    array['/images/snacks-loaded-fries.jpg', '/images/burger-classic.jpg', '/images/chinese-hakka.jpg'],
    false, true, false, 4.8, 230, 12, true,
    array['Mild', 'Medium', 'Tangy Hot'],
    '[{"label":"Regular Platter","extraPrice":0},{"label":"Party Share Box","extraPrice":110}]',
    '[{"name":"Melted Cheddar Cheese Sauce","price":50},{"name":"Extra Mint & Tamarind Chutneys","price":25}]'
  ),
  (
    '11111111-1111-4111-8111-111111111110',
    'truffle-parmesan-loaded-wedges',
    'Truffle Herb Potato Wedges',
    'Crisp rosemary potato wedges drizzled with truffle oil & parmesan.',
    'Hand-cut baby potato wedges roasted till golden brown, tossed in sea salt, rosemary, aged parmesan shavings, and aromatic white truffle oil.',
    'Snacks', 169.00, null,
    array['/images/snacks-loaded-fries.jpg', '/images/pizza-margherita.jpg', '/images/burger-classic.jpg'],
    false, false, true, 4.5, 84, 14, true,
    array['Mild', 'Herb Pepper'],
    '[{"label":"Regular","extraPrice":0},{"label":"Large","extraPrice":60}]',
    '[{"name":"Jalapeno Cheese Dip","price":45}]'
  ),
  (
    '11111111-1111-4111-8111-111111111111',
    'belgian-dark-chocolate-lava-cake',
    'Belgian Chocolate Molten Lava Cake',
    'Warm 70% dark chocolate ganache center with vanilla bean gelato.',
    'Baked to order using 70% single-origin Belgian dark chocolate for a delicate sponge crust and warm flowing ganache core, accompanied by Madagascar vanilla bean gelato and fresh berries.',
    'Desserts', 219.00, 259.00,
    array['/images/dessert-lava-cake.jpg', '/images/beverage-mango-lassi.jpg', '/images/snacks-loaded-fries.jpg'],
    false, true, true, 4.9, 345, 14, true,
    array['Sweet'],
    '[{"label":"Single Lava Cake","extraPrice":0},{"label":"With Gelato Scoop","extraPrice":60}]',
    '[{"name":"Roasted Hazelnut Crunch","price":40},{"name":"Hot Dark Chocolate Fudge","price":35}]'
  ),
  (
    '11111111-1111-4111-8111-111111111112',
    'saffron-pistachio-rasmalai-tiramisu',
    'Saffron Pistachio Rasmalai Tres Leches',
    'Cardamom sponge soaked in saffron pistachio milk with rose petals.',
    'Fusion dessert combining airy cardamom sponge soaked in chilled saffron-infused three-milk reduction, topped with whipped mascarpone and roasted Iranian pistachios.',
    'Desserts', 239.00, null,
    array['/images/dessert-lava-cake.jpg', '/images/indian-biryani.jpg', '/images/beverage-mango-lassi.jpg'],
    false, false, true, 4.8, 128, 10, true,
    array['Sweet'],
    '[{"label":"Single Jar","extraPrice":0},{"label":"Twin Share Pack","extraPrice":190}]',
    '[{"name":"Extra Pistachio & Saffron","price":45}]'
  ),
  (
    '11111111-1111-4111-8111-111111111113',
    'alphonso-saffron-mango-lassi',
    'Alphonso Saffron Mango Lassi',
    'Ratnagiri Alphonso mango churned with velvety curd, saffron & pistachios.',
    'Thick, silky probiotic yogurt blended with sweet Ratnagiri Alphonso mango puree, freshly ground green cardamom, Kashmiri saffron strands, and crushed pistachios.',
    'Beverages', 149.00, 179.00,
    array['/images/beverage-mango-lassi.jpg', '/images/dessert-lava-cake.jpg', '/images/indian-biryani.jpg'],
    false, true, false, 4.9, 267, 7, true,
    array['Chilled Classic'],
    '[{"label":"Regular (300 ml)","extraPrice":0},{"label":"Large (450 ml)","extraPrice":50}]',
    '[{"name":"Chia & Basil Seeds","price":25},{"name":"Extra Roasted Pistachios","price":30}]'
  ),
  (
    '11111111-1111-4111-8111-111111111114',
    'sparkling-berry-mint-mojito',
    'Sparkling Berry & Mint Cooler',
    'Crushed wild berries, garden mint, fresh lime & sparkling soda.',
    'Refreshing zero-proof cooler muddled with sweet strawberries, blueberries, crushed garden mint leaves, fresh Gondhoraj lime juice, and chilled sparkling water.',
    'Beverages', 139.00, null,
    array['/images/beverage-mango-lassi.jpg', '/images/snacks-loaded-fries.jpg', '/images/pizza-margherita.jpg'],
    false, false, true, 4.7, 151, 6, true,
    array['Chilled Less Sugar', 'Classic Sweet'],
    '[{"label":"Regular (300 ml)","extraPrice":0},{"label":"Large (450 ml)","extraPrice":45}]',
    '[{"name":"Extra Mint & Lime","price":15}]'
  )
) as p(
  id, slug, name, short_description, description, category_name,
  price, original_price, images, is_featured, is_popular, is_latest,
  rating, review_count, prep_time_mins, is_veg, spice_levels, sizes, addons
)
join public.categories c on c.name = p.category_name
on conflict (slug) do update set
  name = excluded.name,
  price = excluded.price,
  images = excluded.images,
  sizes = excluded.sizes,
  addons = excluded.addons;

