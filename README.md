# Amar no es delito

A NeoForge 1.21.1 modpack built around Create Aeronautics: airships, submarines, cars and cannons, in a
deep custom world (bedrock at y −192), with a lot of cooking, building and exploration mods on top.

This repository is the pack itself, in [packwiz](https://packwiz.infra.link/) format. The game installs and
updates it for you; you never need to download anything from here by hand.

## How to play

1. Install **[Prism Launcher](https://prismlauncher.org/)** and log in with your Microsoft account
   (Prism's *Accounts* button, top right).
2. Get the file **`Amar no es delito.zip`** from TerraLock.
3. In Prism: **Add Instance → Import → Browse**, pick the zip, then **OK**.
4. Select **Amar no es delito** and press **Launch**.

The first launch downloads the whole pack (about 750 MB), so it takes a few minutes. After that, every
launch quickly checks for updates and installs only what changed, then starts the game.

### Laptop edition

Playing on a weak Linux laptop? Ask TerraLock for **`Amar no es delito (laptop).zip`** instead. It is the same
pack with the same mods (it joins the same servers), with lighter defaults: fewer rain particles, cheaper
sound and entity culling settings, a shorter simulation distance in singleplayer, no Streams Reflowing in new
singleplayer worlds, and 7 GB of memory (meant for 16 GB laptops). It installs from `laptop/pack.toml`.

### Memory

The instance is set to **6 GB**. Your PC should have at least 8 GB of RAM. To change it:
*Edit → Settings → Java → Maximum memory allocation.* Don't go above about half of your PC's RAM.

### If something goes wrong

- **The update window shows an error:** check your internet connection and launch again. Your saves and
  settings are safe.
- **The game crashes:** send TerraLock the crash screen or the newest file in the instance's
  `minecraft/crash-reports` folder (*Edit → Folder* in Prism).
- Your own settings (video options, keybinds, minimap layout, voice chat) are never overwritten by updates.

## For the maintainer

Patches are published from the Prism instances with
`~/aero-test-server/tools/pack/publish.sh "what changed"`: the normal edition (repo root) from
"Amar no es delito", the laptop edition (`laptop/`) from "Amar no es delito (laptop)". Both must have the
same mods; only client-only mods may differ.
