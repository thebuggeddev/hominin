// The public file list is shared by the local server, static export and tests.
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const publicFiles = [
  'index.html', 'app.js', 'interaction.js', 'study.js', 'studies.js',
  'data.js', 'atlas.css', 'study.css', 'responsive.css', 'models/catalog.js',
  'assets/viewer.js', 'assets/icons.js', 'assets/mark.svg', 'assets/grain.svg',
  'assets/hominin-atlas.jpg'
]
for (const [folder, pattern] of [
  ['art', /^[a-z-]+\.webp$/],
  ['assets', /^[a-z0-9-]+-LICENSE\.txt$/],
  ['fonts', /^[a-z0-9-]+(?:\.woff2|-LICENSE\.txt)$/],
  ['models/web', /^[a-z-]+\.glb$/]
]) {
  const entries = fs.readdirSync(path.join(root, folder), { withFileTypes: true })
  for (const file of entries) {
    if (file.isFile() && pattern.test(file.name)) publicFiles.push(folder + '/' + file.name)
  }
}

if (require.main === module) {
  for (const file of publicFiles) {
    const target = path.join(root, 'dist', file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.copyFileSync(path.join(root, file), target)
  }
  console.log('Static website ready in dist/ (' + publicFiles.length + ' files).')
}
module.exports = { root, publicFiles }
