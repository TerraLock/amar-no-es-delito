// Shops without Create: the player stall (Numismatics vendor) from everyday items,
// and /seedshop (ops only): three boxes of ready-priced creative vendors for the server's plant shop.
ServerEvents.recipes(event => {
  event.remove({ id: 'numismatics:crafting/vendor' })
  event.shaped('numismatics:vendor', ['G', 'C', 'I'], { G: '#c:glass_blocks', C: '#c:chests/wooden', I: '#c:ingots/iron' }).id('amar:vendor')
})

// price in spurs and items per purchase. Everything costs exactly 1 bevel (8 spurs) on purpose: a card pays any price,
// but loose coins only work when they are the exact coin type of the price
var SEEDSHOP = [
  { box: 'minecraft:lime_shulker_box', name: 'Saplings', price: 8, count: 1, items: ['minecraft:oak_sapling', 'minecraft:spruce_sapling', 'minecraft:birch_sapling', 'minecraft:jungle_sapling', 'minecraft:acacia_sapling', 'minecraft:dark_oak_sapling', 'minecraft:cherry_sapling', 'minecraft:mangrove_propagule', 'minecraft:pale_oak_sapling', 'minecraft:poplar_sapling', 'minecraft:azalea', 'minecraft:flowering_azalea', 'quark:blue_blossom_sapling', 'quark:lavender_blossom_sapling', 'quark:orange_blossom_sapling', 'quark:red_blossom_sapling', 'quark:yellow_blossom_sapling', 'extradelight:apple_sapling', 'extradelight:cinnamon_sapling', 'extradelight:grapefruit_sapling', 'extradelight:hazelnut_sapling', 'extradelight:lemon_sapling', 'extradelight:lime_sapling', 'extradelight:orange_sapling', 'culturaldelights:avocado_sapling', 'minecraft:bamboo', 'minecraft:sugar_cane'] },
  { box: 'minecraft:pink_shulker_box', name: 'Flowers', price: 8, count: 8, items: ['minecraft:dandelion', 'minecraft:poppy', 'minecraft:blue_orchid', 'minecraft:allium', 'minecraft:azure_bluet', 'minecraft:red_tulip', 'minecraft:orange_tulip', 'minecraft:white_tulip', 'minecraft:pink_tulip', 'minecraft:oxeye_daisy', 'minecraft:cornflower', 'minecraft:lily_of_the_valley', 'minecraft:pink_petals', 'minecraft:wildflowers', 'minecraft:closed_eyeblossom', 'minecraft:cactus_flower', 'minecraft:sunflower', 'minecraft:lilac', 'minecraft:rose_bush', 'minecraft:peony', 'ribbits:swamp_daisy', 'caverns_and_chasms:moschatel', 'minecraft:lily_pad', 'minecraft:vine', 'minecraft:fern', 'minecraft:moss_block', 'minecraft:cactus'] },
  { box: 'minecraft:yellow_shulker_box', name: 'Seeds', price: 8, count: 4, items: ['minecraft:wheat_seeds', 'minecraft:beetroot_seeds', 'minecraft:melon_seeds', 'minecraft:pumpkin_seeds', 'minecraft:carrot', 'minecraft:potato', 'farmersdelight:cabbage_seeds', 'farmersdelight:tomato_seeds', 'farmersdelight:onion', 'farmersdelight:rice', 'culturaldelights:corn_kernels', 'culturaldelights:cucumber_seeds', 'culturaldelights:eggplant_seeds', 'extradelight:chili_seeds', 'extradelight:peanuts', 'extradelight:soybeans', 'extradelight:garlic_clove', 'extradelight:ginger_cutting', 'extradelight:mallow_root', 'kaleidoscope_cookery:chili_seed', 'kaleidoscope_cookery:lettuce_seed', 'kaleidoscope_cookery:rice', 'kaleidoscope_cookery:tea_seed', 'kaleidoscope_cookery:tomato_seed', 'kaleidoscope_dim_wine:hop_seed', 'supplementaries:flax_seeds', 'minecraft:cocoa_beans'] }
]

function seedShopStall(id, count, price) { return 'numismatics:creative_vendor[block_entity_data={id:"numismatics:vendor",Mode:0,Filter:{id:"' + id + '",count:' + count + '},Prices:{spur:' + (price % 8) + ',bevel:' + Math.floor(price / 8) + ',sprocket:0,cog:0,crown:0,sun:0}},custom_name=\'{"text":"' + count + 'x ","italic":false,"extra":[{"translate":"' + Item.of(id).getDescriptionId() + '"}]}\']' }
function seedShopBox(shelf) {
  var slots = [], n = 0
  shelf.items.forEach(id => {
    if (!Item.exists(id)) { console.warn('seedshop: no item ' + id); return }
    var s = String(seedShopStall(id, shelf.count, shelf.price)), cut = s.indexOf('[')
    var body = s.substring(cut + 1, s.length - 1).replace('block_entity_data=', '"minecraft:block_entity_data":').replace(',custom_name=', ',"minecraft:custom_name":')
    slots.push('{slot:' + n + ',item:{id:"numismatics:creative_vendor",count:1,components:{' + body + '}}}'); n++
  })
  return shelf.box + '[container=[' + slots.join(',') + '],custom_name=\'"' + shelf.name + '"\']'
}
ServerEvents.commandRegistry(event => {
  event.register(event.commands.literal('seedshop').requires(s => s.hasPermission(2)).executes(ctx => {
    var p = ctx.source.player
    if (!p) return 0
    SEEDSHOP.forEach(shelf => p.give(Item.of(seedShopBox(shelf))))
    p.tell('Three boxes of ready-priced shop stalls. Place the stalls in creative mode so they keep their price.')
    return 1
  }))
})
