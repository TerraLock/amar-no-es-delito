// Amar no es delito: mob ragdolls off, player ragdolls on (decided 2026-12-09).
// Sable Ragdolls turns every mob that dies into a physics ragdoll (its built-in whitelist has allow_all = true and
// lives inside the jar). Those ragdolls were behind a crash on autosave ("Body has been removed" in Sable's sub-level saving).
// Before ragdolling a mob, the mod checks a per-dimension blacklist (saved in the world); player ragdolls never check it.
// This puts the namespace of every registered entity type on that blacklist in every dimension, at server start and
// after /reload, so mobs from mods added later are covered too.
// Undo in a world (per dimension): /sable_player_ragdoll mob_blacklist clear
var MobRagdollBlacklist = Java.loadClass('dev.leo.sableplayerragdoll.mob.MobRagdollBlacklistSavedData')
var BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
var mobRagdollsOffDone = false

ServerEvents.tick(event => {
  if (mobRagdollsOffDone) return
  mobRagdollsOffDone = true
  var namespaces = {}
  BuiltInRegistries.ENTITY_TYPE.keySet().forEach(id => { namespaces[String(id.getNamespace())] = true })
  var names = Object.keys(namespaces)
  var added = 0
  var levels = 0
  event.server.getAllLevels().forEach(level => {
    var data = MobRagdollBlacklist.get(level)
    levels++
    names.forEach(ns => { if (data.addNamespace(ns)) added++ })
  })
  console.info('Mob ragdolls off: ' + names.length + ' entity namespaces blacklisted in ' + levels + ' dimensions (' + added + ' new entries)')
})
