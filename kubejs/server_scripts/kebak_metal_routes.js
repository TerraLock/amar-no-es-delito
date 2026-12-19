// Amar no es delito: one way to make each metal (decided 2026-12-08).
// - Create: Metallurgy's foundry (melt -> alloy -> cast) is THE metal process; furnace/blast furnace smelting stays as the early route.
// - Steel only through TFMG (blast furnace / arc furnace vat -> TFMG casting basin).
// Kept on purpose: Create's brass mixing, Dreams & Desires seething (late-game bonus), vanilla netherite and
// Caverns & Chasms necromium crafting, TFMG magnetic alloy mixing (no Metallurgy recipe for it), TFMG cast iron and aluminum.
// Metallurgy can still melt and recast steel you already have; it just can't make new steel.
ServerEvents.recipes(event => {
  const removed = [
    // steel that skips TFMG
    'cgs:mixing/steel_ingot',                          // iron + charcoal dust in a mixer
    'createmetallurgy:alloying/steel',                 // molten iron + coal coke in the foundry
    'createmetallurgy:entity_melting/wither_skeleton', // wither skeletons turn molten iron into molten steel

    // alloys the foundry makes: mixer / charging versions removed
    'createbigcannons:mixing/alloy_bronze_tin',
    'createbigcannons:mixing/alloy_bronze_brass',
    'createbigcannons:mixing/alloy_bronze_tinless',
    'tfmg:mixing/constantan',
    'createaddition:mixing/electrum',
    'createaddition:charging/electrify_gold_ingot',
    'createaddition:charging/electrify_gold_nugget',
    'createaddition:charging/electrify_gold_block',
    'createaddition:charging/electrify_gold_rod',
    'createaddition:charging/electrify_gold_sheet',
    'createaddition:charging/electrify_gold_wire'
  ]
  removed.forEach(id => event.remove({ id: id }))
})
