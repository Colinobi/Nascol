# Regenerating `node_modules.tar.gz`

Facilitator-only doc. Participants don't need to read this.

The scaffold ships a pre-built `node_modules.tar.gz` so workshop participants
can extract it instead of running `npm install` (eliminates registry traffic
during the workshop).

The scaffold is distributed by handing participants the entire `Main Env/`
folder (USB, zip, network share — not git). So **whatever is in the folder
when you distribute it ends up on every participant's laptop.** Keep the
folder lean: only the tarball, not the extracted `node_modules/`.

## Refreshing the tarball after a dep change

```
cd "Main Env"
rm -f node_modules.tar.gz
tar -xzf node_modules.tar.gz   # only if node_modules/ doesn't exist yet — skip if it does
                               # (use the line above only when restoring after a previous distribute-clean)
npm install                    # picks up your package.json change
tar -czf node_modules.tar.gz node_modules
```

Tarball is ~99 MB compressed (deps fluctuate; current size on disk is
authoritative).

## Before distributing the folder

Always remove the extracted `node_modules/` before zipping/copying the
scaffold to USB or sharing:

```
cd "Main Env"
rm -rf node_modules
```

If you skip this step, every participant receives ~436 MB of redundant
expanded modules on top of the 99 MB tarball — file count alone makes the
USB copy 1–3 minutes slower per participant on Windows.

## Working on the scaffold yourself

When you want to run `npm run dev` or `npm run build` against the scaffold
to test changes, restore `node_modules/` from the tarball:

```
cd "Main Env"
tar -xzf node_modules.tar.gz   # restores node_modules/ in ~15s
# ... edit, npm run dev, etc. ...
rm -rf node_modules            # before next distribution
```
