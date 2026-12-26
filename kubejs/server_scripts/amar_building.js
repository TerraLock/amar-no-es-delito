// Building levels for Effortless Structure. You start at level 0 and craft and use upgrade 1, 2 and 3 in that order.
// The level is saved with the world under the player's UUID, so dying cannot touch it.
//   /buildinglevel <player> [0-3]   show or set a level (ops)
var BUILD_LEVELS = [ // reach in blocks (0 = the normal reach), most blocks in one go, copy and paste. Reach of Effortless Building 3.11, blocks doubled by the user
  { reach: 0, blocks: 128, paste: false },
  { reach: 8, blocks: 320, paste: false },
  { reach: 16, blocks: 640, paste: false },
  { reach: 32, blocks: 1280, paste: true }
]
var BUILD_BREAK = 1 // most blocks broken in one go; 1 = not a mining tool. Replacing blocks while building is not limited by this
var ES = Java.loadClass('dev.huskuraft.effortless.Effortless'), ESLimits = Java.loadClass('dev.huskuraft.effortless.session.config.ConstraintConfig')
var ESPacket = Java.loadClass('dev.huskuraft.effortless.networking.packets.session.SessionConfigPacket'), ESPlayer = Java.loadClass('dev.huskuraft.effortless.neoforge.core.MinecraftPlayer')

function buildLevel(player) { return player.server.persistentData.getCompound('amar_building').getInt(String(player.uuid)) }
function buildApply(player) {
  var l = BUILD_LEVELS[buildLevel(player)], store = ES.getInstance().getSessionConfigStorage(), g = store.get().globalConfig()
  // null or g = whatever config/effortless.toml says for everybody (the scripts cannot pass null for a list)
  store.set(store.get().withPlayerConfig(player.uuid, new ESLimits(null, null, null, null, null, l.paste, null, l.reach, BUILD_BREAK, l.blocks, l.blocks, l.blocks, g.whitelistedItems(), g.blacklistedItems(), null, null, l.reach == 0, g.whitelistedTags(), g.blacklistedTags(), null, null)))
  // to everybody: an op who saves the settings screen sends all limits back, so an old copy would undo upgrades
  player.server.players.forEach(p => ES.getInstance().getChannel().sendPacket(new ESPacket(store.get()), ESPlayer.ofNullable(p)))
}
function buildSet(player, level) {
  var data = player.server.persistentData, levels = data.getCompound('amar_building')
  levels.putInt(String(player.uuid), level)
  data.put('amar_building', levels)
  buildApply(player)
}

PlayerEvents.loggedIn(event => buildApply(event.player))
// Effortless Structure keeps the undo history of somebody who relogs or dies, but still tied to their old
// inventory: a redo then placed blocks for free. It can only forget everybody's history at once.
PlayerEvents.loggedOut(event => ES.getInstance().getStructureBuilder().resetAll())
PlayerEvents.respawned(event => ES.getInstance().getStructureBuilder().resetAll())

;[1, 2, 3].forEach(n => ItemEvents.rightClicked('amar:building_upgrade_' + n, event => {
  var p = event.player, have = buildLevel(p)
  if (have != n - 1) { p.displayClientMessage(have >= n ? 'You already have building level ' + have + '.' : 'Use Building Upgrade ' + (have + 1) + ' first.', true); return }
  buildSet(p, n)
  event.item.consume(1, p)
  p.playNotifySound('minecraft:entity.player.levelup', 'players', 1, 1)
  var l = BUILD_LEVELS[n]
  p.displayClientMessage('Building level ' + n + ': reach ' + l.reach + ', up to ' + l.blocks + ' blocks at once' + (l.paste ? ', copy and paste' : '') + '.', true)
}))

ServerEvents.recipes(event => {
  event.shaped('amar:building_upgrade_1', [' S ', 'SPS', ' S '], { S: 'minecraft:slime_ball', P: 'minecraft:ender_pearl' }).id('amar:building_upgrade_1')
  event.shaped('amar:building_upgrade_2', [' B ', 'BPB', ' B '], { B: 'minecraft:blaze_powder', P: 'minecraft:ender_pearl' }).id('amar:building_upgrade_2')
  event.shaped('amar:building_upgrade_3', ['GCG', 'CEC', 'GCG'], { G: 'minecraft:ghast_tear', C: 'minecraft:chorus_fruit', E: 'minecraft:end_crystal' }).id('amar:building_upgrade_3')
})

ServerEvents.commandRegistry(event => {
  var A = event.arguments, C = event.commands
  event.register(C.literal('buildinglevel').requires(s => s.hasPermission(2)).then(C.argument('player', A.PLAYER.create(event))
    .executes(ctx => { var p = A.PLAYER.getResult(ctx, 'player'); ctx.source.sendSystemMessage(p.username + ' has building level ' + buildLevel(p) + '.'); return 1 })
    .then(C.argument('level', A.INTEGER.create(event)).executes(ctx => {
      var p = A.PLAYER.getResult(ctx, 'player'), n = Math.max(0, Math.min(3, A.INTEGER.getResult(ctx, 'level')))
      buildSet(p, n); ctx.source.sendSystemMessage(p.username + ' now has building level ' + n + '.'); return 1
    }))))
})
