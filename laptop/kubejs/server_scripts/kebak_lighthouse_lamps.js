// Amar no es delito: start the spinning light of Unnamed Sea's lighthouses (added 2026-12-22).
// The lighthouse's lamp ring is driven by two loops of observers. The structure file is a snapshot of the
// running machine: a few observers are saved mid-pulse (powered). A structure can't schedule block ticks
// while it generates, so those observers never switch off and the lamps stay frozen.
// Every 5 seconds this looks for lighthouses near players (loaded chunks only) and, once per lighthouse and
// server run, gives each powered observer the tick it was waiting for. After that the loops run by
// themselves, and the pending ticks are saved with the chunk like any redstone clock.
var KebakLH = {
  Registries: Java.loadClass('net.minecraft.core.registries.Registries'),
  ResourceLocation: Java.loadClass('net.minecraft.resources.ResourceLocation'),
  ChunkPos: Java.loadClass('net.minecraft.world.level.ChunkPos'),
  SectionPos: Java.loadClass('net.minecraft.core.SectionPos'),
  BlockPos: Java.loadClass('net.minecraft.core.BlockPos'),
  Blocks: Java.loadClass('net.minecraft.world.level.block.Blocks'),
  ObserverBlock: Java.loadClass('net.minecraft.world.level.block.ObserverBlock'),
  RADIUS: 4,        // chunks around each player
  ticks: 0,
  structure: undefined,
  done: {}
}

KebakLH.find = function (server) {
  if (KebakLH.structure === undefined) {
    var reg = server.registryAccess().registryOrThrow(KebakLH.Registries.STRUCTURE)
    KebakLH.structure = reg.get(KebakLH.ResourceLocation.fromNamespaceAndPath('u_sea', 'lighthouse'))
  }
  return KebakLH.structure
}

// Schedule the missing tick of every powered observer inside the structure. Returns how many.
KebakLH.kick = function (level, start) {
  var observer = KebakLH.Blocks.OBSERVER
  var powered = KebakLH.ObserverBlock.POWERED
  var ticks = level.getBlockTicks()
  var kicked = 0
  start.getPieces().forEach(piece => {
    var b = piece.getBoundingBox()
    var pos = new KebakLH.BlockPos.MutableBlockPos()
    for (var y = b.minY(); y <= b.maxY(); y++)
      for (var x = b.minX(); x <= b.maxX(); x++)
        for (var z = b.minZ(); z <= b.maxZ(); z++) {
          pos.set(x, y, z)
          var state = level.getBlockState(pos)
          // getBlock() ==, not state.is(): KubeJS can't pick between is()'s overloads
          if (state.getBlock() != observer || !state.getValue(powered)) continue
          if (ticks.hasScheduledTick(pos, observer)) continue
          level.scheduleTick(pos.immutable(), observer, 2)
          kicked++
        }
  })
  return kicked
}

// Look at the loaded chunks within RADIUS of chunk (cx, cz). Returns how many observers were started.
KebakLH.scanAround = function (level, cx, cz) {
  var lighthouse = KebakLH.find(level.getServer())
  if (!lighthouse) return 0
  var source = level.getChunkSource()
  var manager = level.structureManager()
  // KubeJS gives levels a `dimension` property that hides Level.dimension()
  var dk = level.dimension
  var dim = String(typeof dk === 'function' ? level.dimension().location() : dk)
  var total = 0
  for (var dx = -KebakLH.RADIUS; dx <= KebakLH.RADIUS; dx++)
    for (var dz = -KebakLH.RADIUS; dz <= KebakLH.RADIUS; dz++) {
      var chunk = source.getChunkNow(cx + dx, cz + dz)
      if (chunk == null || chunk.getReferencesForStructure(lighthouse).isEmpty()) continue
      // the (SectionPos, Structure) lookup: KubeJS scripts can't call equals() on a Structure
      manager.startsForStructure(KebakLH.SectionPos.of(new KebakLH.ChunkPos(cx + dx, cz + dz), 0), lighthouse).forEach(start => {
        var sp = start.getChunkPos()
        var key = dim + ' ' + sp.x + ' ' + sp.z
        if (KebakLH.done[key]) return
        var b = start.getBoundingBox()
        if (!level.hasChunksAt(b.minX(), b.minZ(), b.maxX(), b.maxZ())) return
        KebakLH.done[key] = true
        var n = KebakLH.kick(level, start)
        total += n
        if (n > 0) console.info('Lighthouse at ' + b.getCenter().toShortString() + ' (' + dim + '): started its lamp ring (' + n + ' observers)')
      })
    }
  return total
}

// KubeJS gives levels a `players` property that hides ServerLevel.players(): go through the player list instead
ServerEvents.tick(event => {
  if (++KebakLH.ticks % 100 != 0) return
  event.server.getPlayerList().getPlayers().forEach(player => {
    var cp = player.chunkPosition()
    KebakLH.scanAround(player.serverLevel(), cp.x, cp.z)
  })
})
