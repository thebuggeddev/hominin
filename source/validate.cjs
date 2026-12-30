// Fast checks for a fresh ZIP download, using only Node's built-in modules.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { root, publicFiles } = require('./stage.cjs')
const read = name => fs.readFileSync(path.join(root, name))
const files = new Set(publicFiles)
for (const name of files) {
  assert(fs.statSync(path.join(root, name)).size > 0, name)
  if (name.endsWith('.js')) new vm.Script(read(name).toString(), { filename: name })
}
const html = read('index.html').toString()
const tripo = 'https://studio.tripo3d.ai/?via=thebuggeddev&amp;invite_code=XBT2C4'
assert(html.includes('href="' + tripo + '" target="_blank" rel="noopener noreferrer sponsored"'))
for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (ref === tripo) continue
  assert(files.has(ref), 'Unknown HTML asset ' + ref)
}
for (const name of publicFiles.filter(f => f.endsWith('.css'))) {
  for (const [, ref] of read(name).toString().matchAll(/url\(['"]?([^)'"]+)/g)) {
    assert(files.has(ref), 'Unknown CSS asset ' + ref)
  }
}

const scripts = ['data.js', 'studies.js', 'models/catalog.js'].map(name => read(name).toString())
const { catalog, models, fossilStudy } = vm.runInNewContext(
  scripts.join('\n;') + '\n;({catalog, models: window.skullModels, fossilStudy})',
  { window: {} }
)
assert.equal(catalog.length, 8)
assert.equal(new Set(catalog.map(s => s.id)).size, 8)
assert.equal(Object.keys(models).length, catalog.length)
for (const { id, name, slug, reconstruction, brainNote, profileNote } of catalog) {
  assert(reconstruction && brainNote && profileNote && fossilStudy[id]?.reference, name)
  for (const view of ['skull', 'front', 'right', 'back', 'left', 'section', 'study', 'profile']) {
    const asset = 'art/' + id + '-' + view + '.webp'
    assert(files.has(asset), asset)
    assert.equal(read(asset).toString('ascii', 8, 12), 'WEBP', asset)
  }
  const { file, anchors } = models[id]
  assert.equal(file, 'web/' + slug + '.glb')
  assert.equal(anchors.length, 11)
  assert(anchors.every(xyz => xyz.length === 3 && xyz.every(Number.isFinite)), name)
  assert(files.has('models/' + file), file)
  const glb = read('models/' + file)
  assert.equal(glb.toString('ascii', 0, 4), 'glTF', name)
  assert.equal(glb.readUInt32LE(4), 2)
  assert.equal(glb.readUInt32LE(8), glb.length)
  assert.equal(glb.toString('ascii', 16, 20), 'JSON')
  const meta = JSON.parse(glb.toString('utf8', 20, 20 + glb.readUInt32LE(12)))
  assert.equal(meta.nodes[0].name, name)
  assert(meta.meshes[0].primitives.length, name)
}
console.log('Verified ' + files.size + ' site files, 8 species, 8 GLBs and 88 landmark coordinates.')
