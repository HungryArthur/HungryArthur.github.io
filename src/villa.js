import * as THREE from 'three'

// Dimensions are in metres. The façade faces +Z and the y axis points up.
function buildVilla(solid, drawing) {
  const concrete = new THREE.MeshStandardMaterial({ color: 0xdeddd9, roughness: .9 })
  const stone = new THREE.MeshStandardMaterial({ color: 0x646466 })
  const metal = new THREE.MeshStandardMaterial({ color: 0x222323 })
  const oak = new THREE.MeshStandardMaterial({ color: 0x835235 })
  const light = new THREE.MeshBasicMaterial({ color: 0xffdc98 })
  const glass = new THREE.MeshStandardMaterial({
    color: 0x58707c, transparent: true, opacity: .28, depthWrite: false,
  })
  const fine = new THREE.LineBasicMaterial({ color: 0x324560, transparent: true, opacity: .42 })
  const accent = new THREE.LineBasicMaterial({ color: 0x2459f0, transparent: true, opacity: .78 })
  const cube = new THREE.BoxGeometry()
  const edges = new THREE.EdgesGeometry(cube)
  function block(mat, x,y,z, w,h,d, ink=fine) {
    const mesh = new THREE.Mesh(cube, mat)
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.castShadow = mat !== glass && mat !== light
    mesh.receiveShadow = true
    solid.add(mesh)
    if (ink) {
      const lines = new THREE.LineSegments(edges, ink)
      lines.scale.copy(mesh.scale)
      lines.position.copy(mesh.position)
      drawing.add(lines)
    }
  }

  block(stone, 0,-.9,0, 13,1.7,7.5)
  block(concrete, 0,0,.35, 14,.3,8.3, accent)
  block(concrete, -.5,3.12,.1, 14,.3,7.6, accent)
  block(concrete, -.75,6.28,0, 14.7,.38,8.6, accent)
  for (let level=0; level<2; level++) {
    const y = 1.56 + level*3.12
    const x = -.5*level
    const z = 2.65 - level*.3
    block(concrete, x,y,-3.1, 12,2.84,.28)
    block(oak, x,y,-2.93, 11.7,2.8,.08)
    block(oak, x,y+1.39,0, 13,.06,6.8)
    block(concrete, x-4,y,-.5, .24,2.84,5.19)
    block(oak, x+1.4,y,-1.16, .26,2.84,3.6)
    block(glass, x,y,z, 12,2.8,.05, null)
    for (let i=-6;i<=6;i+=1.5) block(metal, x+i,y,z, .08,2.84,.1)
    for (const side of [-6,6]) {
      block(glass, x+side,y,(z-3)/2, .05,2.84,z+3, null)
      for (let j=0;j<4;j++) block(metal, x+side,y,z-1.4*j, .1,2.84,.08)
    }
    for (let i=0;i<14;i++) {
      block(oak, x-6.12,y,-2.94+i*.29, .24,2.84,.1)
      block(oak, x+1.66+i*.155,y,z+.14, .07,2.84,.25)
    }
    block(oak, x,y-1.37,0, 12,.08,5.8)
    block(light, x,y+1.3,-2.81, 11.7,.06,.12, null)
    for (const offset of [-3,3]) {
      const lamp = new THREE.PointLight(0xffb15e, 32, 7)
      lamp.position.set(x+offset,y+.65,.25)
      solid.add(lamp)
      block(light, x+offset,y+.71,1.36, 1.4,.065,.18, null)
      for(const dx of [-.55,.55]) block(metal,x+offset+dx,y+1.05,1.36, .02,.7,.02,null)
    }
    // Lounge, table and the double-height supports.
    block(concrete, x-1.85,y-.99,.26, 3.2,.54,1.1)
    block(concrete, x-1.85,y-.65,-.17, 3.2,.45,.3)
    block(metal, x-1.73,y-1.12,1.55, 1.93,.45,.65)
    block(concrete, x-5.4,y,z, 1.4,2.84,.3)
    block(metal, 6.14,y,3.4, .16,2.9,.16)
  }
  block(concrete,-5.56,3.55,3.79,3.8,.89,.24)
  block(concrete,-7.36,3.55,.15,.26,.89,7.11)
  for (let i=0;i<10;i++) {
    block(concrete, -2.65,-.12-i*.18,4.69+i*.39, 3,.125,.45)
    block(stone, -2.65,-1.22-i*.09,4.67+i*.39, 2.25,2.1-i*.18,.39, null)
  }

  let seed=29
  const random = () => (seed=seed*16807%2147483647)/2147483647
  const rock = new THREE.DodecahedronGeometry(1,0)
  const rockEdges = new THREE.EdgesGeometry(rock)
  const rocks = [0x878781,0xa6a6a0,0x696b69].map(color =>
    new THREE.MeshStandardMaterial({color, flatShading:true}))
  for (let i=0;i<145;i++) {
    const angle = i*2.4, radius = Math.sqrt(random())
    const x = 8.2*radius*Math.cos(angle), z = .7+5.9*radius*Math.sin(angle)
    const mesh = new THREE.Mesh(rock, rocks[i%3])
    mesh.position.set(x, -1.4-random()*.55, z)
    mesh.rotation.set(random(),random(),random())
    mesh.scale.set(1+random(),.55+random()*.65,1+random()*.55)
    if (z>2.5 && x>-6.2 && x<.95) mesh.position.z=Math.min(z,3.05)
    mesh.receiveShadow=true
    mesh.castShadow=true
    solid.add(mesh)
    if (radius>.84) {
      const outline = new THREE.LineSegments(rockEdges,fine)
      outline.position.copy(mesh.position)
      outline.rotation.copy(mesh.rotation)
      outline.scale.copy(mesh.scale)
      drawing.add(outline)
    }
  }
  const foliage = new THREE.MeshStandardMaterial({color:0x59632e,flatShading:true})
  const trunk = new THREE.CylinderGeometry(.09,.15,1,6)
  const up = new THREE.Vector3(0,1,0)
  function branch(start,end) {
    const mesh = new THREE.Mesh(trunk,oak)
    mesh.position.lerpVectors(start,end,.5)
    mesh.scale.y = start.distanceTo(end)
    mesh.quaternion.setFromUnitVectors(up,end.clone().sub(start).normalize())
    solid.add(mesh)
  }
  for (const [x,z,size] of [[-6.8,4.8,1],[4.9,4.8,.57],[6.8,-2.5,.82]]) {
    const base = new THREE.Vector3(x,-1,z)
    const fork = new THREE.Vector3(x-.4*size,size,z)
    branch(base,fork)
    for (let i=0;i<7;i++) {
      const tip = new THREE.Vector3(x+size*Math.sin(i*2),size*(1.35+i*.4),z+size*Math.cos(i*2))
      branch(fork,tip)
      for(let j=0;j<11;j++) {
        const tuft = new THREE.Mesh(rock,foliage)
        tuft.position.copy(tip).addScaledVector(new THREE.Vector3(random()-.5,random()*.24,random()-.5),1.45*size)
        tuft.scale.set(.65*size,.28*size,.6*size)
        tuft.castShadow = true
        solid.add(tuft)
      }
    }
  }
}

export function createViewer(container) {
  const renderer = new THREE.WebGLRenderer({ alpha:true,antialias:true })
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=true
  const camera=new THREE.PerspectiveCamera(31,1.5,.2,100)
  const scene=new THREE.Scene()
  const solid=new THREE.Group(), drawing=new THREE.Group()
  buildVilla(solid,drawing)
  const sun=new THREE.DirectionalLight(0xfff5eb,3)
  sun.position.set(-10,17,8)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:45})
  sun.shadow.normalBias=.025
  scene.add(solid,drawing,sun,new THREE.HemisphereLight(0xe8efff,0x827e7e,1.45))
  const grid = new THREE.GridHelper(28,28,0x2459f0,0x61676e)
  grid.position.y=-2.8
  grid.material.transparent=true
  grid.material.opacity=.28
  drawing.add(grid)
  let yaw=-.54, pitch=.24
  function render() {
    // Leave space below the stairs and pull back as the roof comes into view.
    const distance=29 + 13*Math.sin(pitch)
    camera.position.set(distance*Math.sin(yaw)*Math.cos(pitch),.7+distance*Math.sin(pitch),distance*Math.cos(yaw)*Math.cos(pitch))
    camera.lookAt(0,.7,0)
    renderer.render(scene,camera)
  }
  function resize() {
    if(!container.clientWidth || !container.clientHeight) return
    renderer.setSize(container.clientWidth,container.clientHeight,false)
    camera.aspect=container.clientWidth/container.clientHeight
    camera.updateProjectionMatrix()
    render()
  }
  container.append(renderer.domElement)
  new ResizeObserver(resize).observe(container)
  let drag
  container.addEventListener('pointerdown',e=>{
    container.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,yaw,pitch,id:e.pointerId}
  })
  container.addEventListener('lostpointercapture',()=>{ drag=null })
  container.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return
    yaw=drag.yaw-(e.clientX-drag.x)*.009
    pitch=THREE.MathUtils.clamp(drag.pitch+(e.clientY-drag.y)*.006,.02,1.28)
    render()
  })
  container.addEventListener('keydown',e=>{
    const steps={ArrowLeft:[.12,0],ArrowRight:[-.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}
    const step=steps[e.key]
    if(!step) return
    e.preventDefault()
    yaw+=step[0]
    pitch=THREE.MathUtils.clamp(pitch+step[1],.02,1.28)
    render()
  })
  return wire=>{
    drawing.visible=wire
    solid.visible=!wire
    renderer.shadowMap.needsUpdate=!wire
    resize()
  }
}
