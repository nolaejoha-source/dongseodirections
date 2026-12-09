import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const androidRoot = resolve(process.cwd(), 'android')
const wrapperPath = resolve(androidRoot, 'gradle/wrapper/gradle-wrapper.properties')
const propertiesPath = resolve(androidRoot, 'gradle.properties')
const androidPublicDir = resolve(androidRoot, 'app/src/main/assets/public')

const wrapper = readFileSync(wrapperPath, 'utf8')
const distributionUrl = 'distributionUrl=https\\://services.gradle.org/distributions/gradle-8.13-bin.zip'
if (!/^distributionUrl=.*$/m.test(wrapper)) {
  throw new Error(`Gradle distribution URL was not found in ${wrapperPath}`)
}
writeFileSync(wrapperPath, wrapper.replace(/^distributionUrl=.*$/m, distributionUrl))

const properties = readFileSync(propertiesPath, 'utf8')
if (!/^android\.overridePathCheck=true$/m.test(properties)) {
  writeFileSync(propertiesPath, `${properties.trimEnd()}\nandroid.overridePathCheck=true\n`)
}

// Live app loads 3D scene & updates directly from Render; prune self-bundled APK & duplicate 48MB GLB
rmSync(resolve(androidPublicDir, 'dongseo-campus-map.apk'), { force: true })
rmSync(resolve(androidPublicDir, 'campus_scene.glb'), { force: true })

