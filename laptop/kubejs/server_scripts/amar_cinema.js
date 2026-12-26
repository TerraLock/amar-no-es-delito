// Outdoor cinema: while a movie is on, whoever sits on a slab or stair inside the area stays seated.
//   /cinema set <radius>      the area is this many blocks around where you stand (ops)
//   /cinema start [minutes]   nobody seated can get up; ends by itself (default 90 minutes); whoever starts it stays free
//   /cinema stop              everybody can get up again
// The hold is an attribute modifier (amar:cinema): speed and jump become 0, and amar_fixes keeps the sitting pose.
var CIN_FRESH = true, CIN_END = 0, CIN_HOST = '', CIN_HELD = {}

function cinRun(server, c) { server.runCommandSilent(c) }
function cinRelease(server, name) {
  cinRun(server, 'attribute ' + name + ' minecraft:generic.movement_speed modifier remove amar:cinema')
  cinRun(server, 'attribute ' + name + ' minecraft:generic.jump_strength modifier remove amar:cinema')
  delete CIN_HELD[name]
}
function cinHold(server, name) {
  cinRun(server, 'attribute ' + name + ' minecraft:generic.movement_speed modifier add amar:cinema -1 add_multiplied_total')
  cinRun(server, 'attribute ' + name + ' minecraft:generic.jump_strength modifier add amar:cinema -1 add_multiplied_total')
  CIN_HELD[name] = true
}
function cinStop(server) {
  CIN_END = 0
  server.players.forEach(p => { cinRelease(server, p.username); p.displayClientMessage('The movie is over, you can get up.', true) })
}
function cinNear(v, t) { return Math.abs(v - t) < 0.003 }
// Take a Seat puts you exactly on the middle of the block, or 0.4 towards its front edge: that is how the server sees who sits
function cinSeated(p) {
  var b = p.block, fx = p.x - Math.floor(p.x), fz = p.z - Math.floor(p.z)
  if (!b.hasTag('minecraft:slabs') && !b.hasTag('minecraft:stairs')) return false
  var ex = cinNear(fx, 0.1) || cinNear(fx, 0.9) || cinNear(fx, 0.5), ez = cinNear(fz, 0.1) || cinNear(fz, 0.9) || cinNear(fz, 0.5)
  return cinNear(p.y - Math.floor(p.y), 0.5) && ex && ez && (cinNear(fx, 0.5) || cinNear(fz, 0.5))
}

ServerEvents.tick(event => {
  // /reload starts this script over and ends the movie: let go of whoever it was holding
  if (CIN_FRESH) { CIN_FRESH = false; event.server.players.forEach(p => cinRelease(event.server, p.username)) }
  if (CIN_END == 0) return
  var server = event.server
  if (server.getTickCount() % 10 != 0) return
  if (server.getTickCount() >= CIN_END) { cinStop(server); return }
  var d = server.persistentData, r = d.getInt('cinR')
  server.players.forEach(p => {
    var inside = String(p.level.dimension) == d.getString('cinDim') && Math.abs(p.x - d.getInt('cinX')) <= r && Math.abs(p.z - d.getInt('cinZ')) <= r && Math.abs(p.y - d.getInt('cinY')) <= 24
    if (inside && p.username != CIN_HOST && cinSeated(p)) {
      if (!CIN_HELD[p.username]) { cinHold(server, p.username); p.displayClientMessage('Enjoy the movie! You can get up when it ends.', true) }
      cinRun(server, 'effect give ' + p.username + ' minecraft:resistance 3 4 true') // nothing can hurt somebody who cannot move
    } else {
      if (CIN_HELD[p.username]) cinRelease(server, p.username)
      if (inside && p.username != CIN_HOST) p.displayClientMessage('Movie time: right-click a slab or stair with an empty hand to sit.', true)
    }
  })
})

// somebody who left during a movie must not stay frozen
PlayerEvents.loggedIn(event => cinRelease(event.server, event.player.username))
PlayerEvents.respawned(event => cinRelease(event.server, event.player.username))

ServerEvents.commandRegistry(event => {
  var C = event.commands, INT = Java.loadClass('com.mojang.brigadier.arguments.IntegerArgumentType')
  function start(ctx, minutes) {
    var s = ctx.source.server
    if (s.persistentData.getInt('cinR') < 1) { ctx.source.sendFailure('First stand in the middle of the cinema and type /cinema set 20'); return 0 }
    CIN_HOST = ctx.source.player ? ctx.source.player.username : ''
    CIN_END = s.getTickCount() + minutes * 1200
    ctx.source.sendSuccess('Movie on for up to ' + minutes + ' minutes. /cinema stop ends it.', true)
    return 1
  }
  event.register(C.literal('cinema').requires(x => x.hasPermission(2))
    .then(C.literal('set').then(C.argument('radius', INT.integer(2, 100)).executes(ctx => {
      var p = ctx.source.player, d = ctx.source.server.persistentData
      if (!p) return 0
      d.putInt('cinX', Math.floor(p.x)); d.putInt('cinY', Math.floor(p.y)); d.putInt('cinZ', Math.floor(p.z)); d.putInt('cinR', INT.getInteger(ctx, 'radius')); d.putString('cinDim', String(p.level.dimension))
      ctx.source.sendSuccess('Cinema set: ' + INT.getInteger(ctx, 'radius') + ' blocks around you.', false)
      return 1
    })))
    .then(C.literal('start').executes(ctx => start(ctx, 90)).then(C.argument('minutes', INT.integer(1, 300)).executes(ctx => start(ctx, INT.getInteger(ctx, 'minutes')))))
    .then(C.literal('stop').executes(ctx => { cinStop(ctx.source.server); ctx.source.sendSuccess('Movie off.', true); return 1 })))
})
