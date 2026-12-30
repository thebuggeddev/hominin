import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {MeshBVH} from 'three-mesh-bvh'
// A low-resolution HDR studio with overhead silk, a rear strip and floor bounce.
// PMREM integrates these soft sources for the rough bone and smoother enamel.
let studio
function studioMap(renderer){
 if(studio)return studio.texture
 const w=256,h=128,rgba=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const theta=(i/w-.5)*2*Math.PI,el=(j/h-.5)*Math.PI
  const x=Math.cos(theta)*Math.cos(el),y=Math.sin(el),z=Math.sin(theta)*Math.cos(el)
  const panel=(nx,ny,nz,spread)=>Math.exp(-spread*(1-(x*nx+y*ny+z*nz)/Math.hypot(nx,ny,nz)))
  const key=panel(-.85,1.05,.51,6)*3.25
  const back=panel(.68,.48,-1.16,12)*5.8
  const fill=panel(.86,.29,.68,5)*.78
  const floor=panel(0,-1,0,4)*.46
  rgba.set([.085+key+back+.79*fill+floor,.082+.965*key+.98*back+.9*fill+.77*floor,.08+.9*key+back+fill+.59*floor,1],4*(w*j+i))
 }
 const map=new THREE.DataTexture(rgba,w,h,THREE.RGBAFormat,THREE.FloatType)
 map.mapping=THREE.EquirectangularReflectionMapping;map.needsUpdate=true
 const gen=new THREE.PMREMGenerator(renderer)
 studio=gen.fromEquirectangular(map)
 gen.dispose();map.dispose()
 return studio.texture
}
let grain
function applyBone(material,config){
 // Continuous 3D texture coordinates keep the grain fixed across UV seams.
 if(!grain){
  const data=new Uint8Array(64**3)
  let seed=217
  for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed>>>24}
  grain=new THREE.Data3DTexture(data,64,64,64)
  grain.format=THREE.RedFormat
  grain.wrapS=grain.wrapT=grain.wrapR=THREE.RepeatWrapping
  grain.minFilter=THREE.LinearMipMapLinearFilter
  grain.magFilter=THREE.LinearFilter
  grain.generateMipmaps=true
  grain.needsUpdate=true
 }
 material.roughness=.67
 material.onBeforeCompile=shader=>{
  shader.uniforms.boneNoise={value:grain}
  shader.uniforms.biteLine={value:config.bite??.2}
  shader.vertexShader=`varying vec3 bonePos;\n`+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    bonePos=position;`)
  shader.fragmentShader=`varying vec3 bonePos;
    uniform highp sampler3D boneNoise;
    uniform float biteLine;
    float boneSample(vec3 p){return texture(boneNoise,p).r-0.5;}\n`+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float coarse=boneSample(bonePos * vec3(.47,.73,.65));
    float fiber=boneSample(bonePos * vec3(3.7,1.9,4.5));
    float fine=boneSample(bonePos * 7.5);
    float pore=smoothstep(.265,.47,-fine);
    float enamel=smoothstep(.16,.35,bonePos.z)*(1.-smoothstep(.032,.063,abs(bonePos.y-biteLine)));
    float scaleBone=1.-enamel*.69;
    diffuseColor.rgb*=1.+(coarse*.12+fiber*.115+fine*.16-pore*.19)*scaleBone;
    diffuseColor.b+=coarse*.022*diffuseColor.r;`)
   .replace('#include <opaque_fragment>',`
    // Roll highlights off across all channels together to preserve bone tone.
    float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
    float shoulder=max(0.,peak-.575);
    outgoingLight*=(min(peak,.575)+shoulder/(1.+2.55*shoulder))/max(peak,.0001);
    #include <opaque_fragment>`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+.09*coarse+.065*fiber-.24*enamel,.34,.81);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    float relief=scaleBone*(.00051*fiber+.00029*fine+.00086*coarse-.00029*pore);
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec3 a=cross(dy,normal), b=cross(normal,dx);
    float area=dot(dx,a);
    normal=normalize(max(1.e-12,abs(area))*normal-sign(area)*(a*dFdx(relief)+b*dFdy(relief)));`)
 }
}
let renderer
window.readGLB=async function(buffer,config){
 if(new DataView(buffer).getUint32(0,true)!==0x46546c67)throw Error('Expected GLB')
 const manager=new THREE.LoadingManager()
 manager.setURLModifier(url=>{
  if(!/^(blob:|data:)/i.test(url))throw Error('External assets are not supported')
  return url
 })
 const loader=new GLTFLoader(manager)
 loader.setMeshoptDecoder(MeshoptDecoder)
 const gltf=await loader.parseAsync(buffer,'')
 const item=gltf.scene
 const bounds=new THREE.Box3().setFromObject(item,true)
 const center=bounds.getCenter(new THREE.Vector3()), size=bounds.getSize(new THREE.Vector3())
 if(bounds.isEmpty()||!Number.isFinite(size.length())||size.length()<1e-8)throw Error('Missing geometry')
 const scale=2/Math.max(size.x,size.y,size.z)
 const offset=new THREE.Group()
 offset.add(item)
 offset.position.copy(center).multiplyScalar(-scale)
 offset.scale.setScalar(scale)
 const pivot=new THREE.Group()
 pivot.add(offset)
 const scene=new THREE.Scene()
 scene.add(pivot)
 const gallery=item.children.length===1&&!!config?.anchors
 item.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true
  if(gallery)applyBone(o.material,config)
 })
 const sky=new THREE.HemisphereLight(0xf7faff,0xf1d7c3,.44)
 const sun=new THREE.DirectionalLight(0xfff8f1,2.28)
 sun.position.set(-4.8,5.1,-.78)
 sun.castShadow=true
 sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-1.55,right:1.55,top:1.55,bottom:-1.55,near:2,far:12})
 sun.shadow.bias=-.00025
 sun.shadow.normalBias=.005
 sun.shadow.radius=4.7
 sun.shadow.intensity=.74
 const rim=new THREE.DirectionalLight(0xfff7ee,2.45)
 rim.position.set(3.6,2.35,-9.5)
 const bounce=new THREE.DirectionalLight(0xe0ecff,.33)
 bounce.position.set(3,.1,-1.6)
 scene.add(sky)
 function release(){
  const stash=new Set([sun.shadow])
  item.traverse(o=>{
   if(o.geometry)stash.add(o.geometry)
   for(const material of [o.material].flat().filter(Boolean)){
    stash.add(material)
    Object.values(material).filter(v=>v?.isTexture).forEach(v=>stash.add(v))
   }
  })
  stash.forEach(o=>{o.dispose();o.source?.data?.close?.()})
 }
 return {dispose:release,attach(canvas,area,yaw,stop,onFrame){
  if(!renderer){
   renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
   renderer.shadowMap.enabled=true
   renderer.shadowMap.type=THREE.PCFShadowMap
  }
  if(gallery){
   scene.environment=studioMap(renderer)
   scene.environmentIntensity=.64
  }
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,25)
  camera.position.z=5
  scene.add(camera)
  camera.add(sun,rim,bounce)
  const orbit=new OrbitControls(camera,area)
  orbit.enableZoom=false
  orbit.enablePan=false
  orbit.rotateSpeed=.72
  orbit.autoRotateSpeed=1.52
  const initial=THREE.MathUtils.degToRad(yaw)
  let frame=0,active=true,changed=false,aspect=1,last=performance.now(),preset='home'
  const measure=new THREE.Box3(),trans=new THREE.Matrix4(),p=new THREE.Vector3()
  const tree=gallery?new MeshBVH(item.children[0].geometry,{maxLeafSize:14}):null
  const probe=new THREE.Ray(),towardEye=new THREE.Vector3(),rayPoint=new THREE.Vector3()
  const localCamera=new THREE.Matrix4(),projection=new THREE.Matrix4()
  const coords=config?.anchors?.map((a,i)=>[a,config.opposite?.[i]].filter(Boolean).map(p=>new THREE.Vector3(...p)))
  function project(i){
   if(!tree||!coords?.[i])return
   for(const a of coords[i]){
    rayPoint.copy(a).applyMatrix4(projection)
    if(Math.abs(rayPoint.x)>.997||Math.abs(rayPoint.y)>.997)continue
    // Cast an orthographic ray against the actual triangles. A point on
    // the far side or inside a recessed area must never shine through bone.
    probe.direction.copy(towardEye).negate()
    probe.origin.copy(a).addScaledVector(towardEye,2)
    const hit=tree.raycastFirst(probe,THREE.DoubleSide)
    if(hit&&Math.abs(hit.distance-2)<.0019&&hit.face.normal.dot(towardEye)>.055)
     return [50+50*rayPoint.x,50-50*rayPoint.y]
   }
  }
  let anchor=0
  function draw(){
   if(!active)return
   camera.updateMatrixWorld()
   pivot.updateMatrixWorld(true)
   // Fit the projected silhouette, including long jaws, at any aspect ratio.
   measure.makeEmpty()
   item.traverse(o=>{
    if(!o.isMesh)return
    trans.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
    const pos=o.geometry.attributes.position
    for(let i=0;i<pos.count;i+=9){
     p.fromBufferAttribute(pos,i).applyMatrix4(trans)
     if(p.y<measure.min.y)anchor=p.x
     measure.expandByPoint(p)
    }
   })
   const w=measure.max.x-measure.min.x,h=measure.max.y-measure.min.y
   const half=Math.max(h,w/aspect)*.523
   const x=(measure.max.x+measure.min.x)*.5,y=(measure.max.y+measure.min.y)*.5
   camera.left=x-half*aspect;camera.right=x+half*aspect
   camera.top=y+half;camera.bottom=y-half
   // Ground the lowermost point with a soft contact shadow on the plinth.
   if(camera.zoom===1){
    area.style.setProperty('--contact-x', (50+50*(anchor-x)/(half*aspect)).toFixed(2)+'%')
    area.style.setProperty('--contact-y', (50+25*h/half).toFixed(2)+'%')
   }
   camera.updateProjectionMatrix()
   if(tree){
    localCamera.copy(item.matrixWorld).invert().multiply(camera.matrixWorld)
    towardEye.setFromMatrixColumn(localCamera,2).normalize()
    projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(item.matrixWorld)
    scene.environmentRotation.setFromQuaternion(camera.quaternion)
   }
   renderer.render(scene,camera)
   onFrame?.()
  }
  function resize(){
   const w=area.clientWidth,h=area.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(Math.max(1.5,window.devicePixelRatio||1),2,1800/Math.max(w,h)))
   renderer.setSize(w,h,false)
   aspect=w/h
   draw()
  }
  function view(name){
   preset=name
   const [az,el]=({home:[initial,0],front:[0,0],right:[Math.PI/2,0],left:[-Math.PI/2,0],back:[Math.PI,0],base:[0,-1.57],crown:[0,1.57]})[name]
   pivot.rotation.y=az
   camera.position.set(0,5*Math.sin(el),5*Math.cos(el))
   orbit.target.set(0,0,0)
   orbit.update();draw()
  }
  function loop(now){
   if(!active||!orbit.autoRotate)return
   orbit.update(Math.min(.05,(now-last)/1000));last=now
   frame=requestAnimationFrame(loop)
  }
  function auto(enabled){
   cancelAnimationFrame(frame)
   orbit.autoRotate=enabled
   last=performance.now()
   if(enabled){preset='free';frame=requestAnimationFrame(loop)}
  }
  orbit.addEventListener('start',()=>{changed=true})
  orbit.addEventListener('end',()=>{changed=false})
  orbit.addEventListener('change',()=>{
   if(changed){changed=false;preset='free';stop()}
   draw()
  })
  const observer=new ResizeObserver(resize)
  observer.observe(area);resize();view('home')
  return {reset(){view('home')},view,auto,get pose(){return preset},
   zoom(z){if(camera.zoom!==z){camera.zoom=z;draw()}},
   hasLabels:!!tree,project,
   light(mode){
    const grazing=mode==='raking'
    sky.intensity=grazing ? .24 : .42
    sun.intensity=grazing?3.25:2.28
    sun.position.set(...(grazing?[-6.4,1.75,-3.54]:[-4.8,5.1,-.78]))
    rim.intensity=grazing?1.2:2.45
    scene.environmentIntensity=grazing ? .36 : .50
    bounce.intensity=grazing ? .21 : .37
    draw()
   },
   turn(n){preset='free';pivot.rotation.y+=Math.PI*.5*n;draw()},
   dispose(){active=false;auto(false);observer.disconnect();orbit.dispose();release();renderer.clear()}
  }
 }}
}
