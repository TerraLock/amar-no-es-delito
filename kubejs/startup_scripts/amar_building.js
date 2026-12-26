// The three building upgrades; what they do is in server_scripts/amar_building.js.
// Icons: reach upgrades of Effortless Building 3.11 by Requios (LGPL-3.0).
StartupEvents.registry('item', event => {
  [1, 2, 3].forEach(n => {
    event.create('amar:building_upgrade_' + n).displayName('Building Upgrade ' + n).maxStackSize(1).rarity(['uncommon', 'rare', 'epic'][n - 1])
      .tooltip(Text.gray('Right-click for building level ' + n + ' (build mode on Disable).')).tooltip(Text.gray('You keep it when you die.'))
  })
})
