// Amar no es delito: drop tag entries that point at items no mod registers.
// One missing entry makes Minecraft discard the WHOLE tag, so these tags were empty pack-wide.
// Found on the test server 2026-11-30 ("Couldn't load tag ... missing following references" in the log).
ServerEvents.tags('item', event => {
  // Kaleidoscope Nether 1.1.4 adds these to shared tags but doesn't register them
  event.remove('c:cooked_meats', 'kaleidoscope_cookery:cooked_donkey_meat')
  event.remove('c:foods/meat', ['#c:foods/meat/raw', '#c:foods/meat/cooked'])
  event.remove('kaleidoscope_nether:mod_items', [
    'kaleidoscope_nether:glowing_soup',
    'kaleidoscope_nether:glowing_pudding',
    'kaleidoscope_nether:glowing_kabob',
    'kaleidoscope_nether:glowing_salad'
  ])
})

ServerEvents.tags('minecraft:trim_material', event => {
  // Unusual End lists armor-trim materials in Blueprint's tag that it doesn't define
  event.remove('blueprint:generates_overrides', [
    'unusualend:prismalite_gem',
    'unusualend:shiny_crystal',
    'unusualend:citrine_chunk',
    'unusualend:pearlescent_ingot'
  ])
})
