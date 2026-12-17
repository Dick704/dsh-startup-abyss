// Official loaders, isolated test profiles. Optional local macOS check uses the installed Electron runtime.
const assert = require('node:assert/strict')
const {createRequire}=require('node:module')
const path=require('node:path')
const fs=require('node:fs')
const [build, action]=process.argv.slice(2)
const profile=path.resolve(process.env.DSH_HOME,'profiles','desktop')
assert(path.basename(process.env.DSH_HOME)==='隔离 测试')
const local=build==='desktop'
const base=local?path.join(process.env.ABYSS_APP_ASAR,'dsh'):path.join(__dirname, build)
const anchor=path.join(base,'package.json')
const host=createRequire(anchor)
const api=host('@deepseek-ai/dsh-app-boot')
const version=host('@deepseek-ai/dsh-app-boot/package.json').version
assert.equal(version,build==='host4'?'0.3.0-rc.4':'0.3.0-rc.2')
const plugin='dsh-startup-abyss'
let defaults=[]
if(local) {
  const src=fs.readFileSync(path.join(process.env.ABYSS_APP_ASAR,'lib/main.js'),'utf8')
  defaults=[...JSON.parse(src.match(/web: \{ bundles: (\[[^\]]+\])/)[1]),src.match(/const DESKTOP_HOST_PACKAGE = "([^"]+)"/)[1]]
}
if(action==='init')api.initProfile(profile,defaults)
const p=api.loadProfileDirectory('dsh',profile,anchor)
assert.deepEqual(p.skippedBundles,[])
const enabled=action==='on'
assert.deepEqual(p.layers.map(l=>l.packageName),enabled?[...defaults,plugin]:defaults)
const warnings=[]
const all=api.composeEntries([...p.layers.map(l=>l.patches),p.patches],w=>warnings.push(w))
assert.deepEqual(warnings,[])
assert.equal(all.filter(e=>e.name===plugin).length,enabled?1:0)
if(enabled){
  const pluginRequire=createRequire(path.join(profile,'package.json'))
  assert.equal(typeof pluginRequire(plugin).apply,'function')
  assert.equal(pluginRequire.resolve(plugin+'/client'),path.join(profile,'node_modules',plugin,'lib','client.js'))
}
console.log('PASS',build,version,action,'entries',all.length,'ABYSS',Number(enabled))
