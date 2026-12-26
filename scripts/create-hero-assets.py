"""Original parametric Chip City landmark models. Run in Blender 4.x:
   blender -b -t 2 --python scripts/create-hero-assets.py
Geometry created from scratch. Uses no imported models, textures or trademarks.
"""
from pathlib import Path
import bpy, math
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials): bpy.data.materials.remove(m)
def linear(v): return v/12.92 if v<=0.04045 else ((v+.055)/1.055)**2.4
def material(name,hex,rough=.7,metal=0,emission=0):
    h=hex.lstrip('#');rgb=[linear(int(h[i:i+2],16)/255) for i in [0,2,4]]
    m=bpy.data.materials.new(name);m.diffuse_color=(*rgb,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
    if emission: p.inputs['Emission Color'].default_value=(*rgb,1);p.inputs['Emission Strength'].default_value=emission
    return m
M={k:material(k,*v) for k,v in {
 'composite':('#F2F4ED',.64,0),'stone':('#C0C7C0',.86,0),'glass':('#5595AE',.2,.20),'glassDeep':('#23576C',.22,.25),'glassLight':('#8AC4CB',.25,.10),
 'navy':('#0F3D5E',.55,.16),'dark':('#253F4A',.7,0),'metal':('#9EADB0',.38,.38),'wood':('#9D7046',.82,0),'oak':('#D3AD77',.73,0),
 'solar':('#173D57',.32,.26),'teal':('#0E8A7D',.56,0),'glow':('#5CE5D6',.4,0,.8),'amber':('#D97706',.48,.10),'amberLight':('#E8AF54',.48,.05),
 'soil':('#6B8255',.86,0),'grass':('#759959',.85,0),'light':('#F7EDCD',.45,0,.3),'white':('#FFFFFF',.65,0),'trim':('#667C83',.55,.24),
 }.items()}
# Coordinate system: model front is -Y in Blender, +Z in the browser.
roots=[]
def root(name):
    o=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(o);roots.append(o);return o
def assign(o,p,mat):
    o.parent=p;o.data.materials.append(M[mat]);return o
def cube(p,name,at,dim,mat,bev=0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=at);o=bpy.context.object;o.name=name;o.scale=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler=rot;assign(o,p,mat)
    if bev:
        mod=o.modifiers.new('rounded edges','BEVEL');mod.width=bev;mod.segments=2
        mod=o.modifiers.new('weighted edges','WEIGHTED_NORMAL')
    return o
def cylinder(p,name,at,r,d,mat,res=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=res,radius=r,depth=d,location=at);o=bpy.context.object;o.name=name;assign(o,p,mat)
    return o
def radial(p,name,origin,radx,rady,depth,mat,segments=64):
    o=cylinder(p,name,origin,1,depth,mat,segments);o.scale.x=radx;o.scale.y=rady
    return o
def prism(p,name,verts,faces,mat):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(o);assign(o,p,mat);return o
def roof(p,width,depth,z0,rise,mat,x=0,y=0):
    w=width/2;d=depth/2;t=.18;vs=[(x-w,y-d,z0),(x+w,y-d,z0),(x+w,y,z0+rise),(x-w,y,z0+rise),(x+w,y+d,z0),(x-w,y+d,z0)]
    verts=vs+[(a,b,c+t) for a,b,c in vs]
    # Two slopes and gable closure, asphalt roof skin.
    faces=[(0,1,2,3),(3,2,4,5),(6,9,8,7),(9,11,10,8),(0,6,7,1),(1,7,8,2),(2,8,10,4),(4,10,11,5),(5,11,9,3),(3,9,6,0)]
    return prism(p,'gable roof',verts,faces,mat)
def panel(p,x,y,z,w,d,angle=0):
    g=bpy.data.objects.new('solar module',None);bpy.context.collection.objects.link(g);g.parent=p;g.location=(x,y,z);g.rotation_euler.x=angle
    cube(g,'aluminum rim',(0,0,0),(w+.09,d+.09,.11),'metal',.018)
    cube(g,'PV cells',(0,0,.065),(w,d,.06),'solar',.012)
    for i in range(1,5):cube(g,'PV grid',(-w/2+i*w/5,0,.1),(.022,d,.012),'trim')
    for i in range(1,3):cube(g,'PV grid',(0,-d/2+i*d/3,.1),(w,.022,.012),'trim')
def window(p,x,y,z,w,h,deep=False):
    cube(p,'recessed frame',(x,y,z),(w+.13,.15,h+.13),'navy',.025)
    cube(p,'glazing',(x,y-.09,z),(w,.07,h),'glassDeep' if deep else 'glass',.015)
    cube(p,'vertical mullion',(x,y-.14,z),(.045,.05,h),'metal')
    cube(p,'window sill',(x,y-.16,z-h/2),(w+.19,.16,.07),'stone',.012)
def home():
    g=root('SolarHome')
    cube(g,'front foundation',(0,0,.22),(9.4,8.0,.44),'stone',.12)
    cube(g,'warm timber ground floor',(0,.05,1.72),(8.8,7.5,2.9),'composite',.08)
    cube(g,'offset upper volume',(.9,1.15,3.73),(6.9,5.4,2.1),'composite',.08)
    cube(g,'street timber elevation',(-2.1,-3.82,1.8),(3.2,.14,2.55),'wood')
    for i in range(8):cube(g,'timber slat',(-3.49+i*.39,-3.94,1.8),(.057,.11,2.48),'oak')
    window(g,-2.1,-4.03,1.82,2.75,1.65)
    window(g,1.1,-3.86,1.75,2.1,1.6)
    window(g,2.9,-1.57,3.76,1.8,1.5)
    window(g,.7,-1.57,3.76,1.9,1.5)
    cube(g,'entry door',(3.3,-3.88,1.48),(1.12,.18,2.3),'glassDeep',.045)
    cube(g,'entry trim',(3.3,-3.99,1.48),(1.19,.07,2.36),'navy',.025)
    cube(g,'handle',(3.65,-4.04,1.65),(.055,.055,.36),'metal',.012)
    cube(g,'floating canopy',(2.95,-4.46,2.81),(3.1,1.45,.2),'composite',.07)
    cube(g,'porch deck',(1.95,-4.55,.2),(5.9,1.6,.22),'oak',.035)
    for i in range(2):cube(g,'porch steps',(3.3,-5.55-i*.38,.16-i*.065),(1.8,.5,.20),'stone',.03)
    angle=math.atan(.9/3.0)
    roof(g,7.65,6.2,4.79,.9,'navy',.9,1.15)
    for x in [-1.45,.15,1.75,3.35]: panel(g,x,-.39,5.54,1.4,2.95,angle)
    cube(g,'low wing overhang',(-3.1,.0,3.28),(3.6,7.9,.24),'navy',.06)
    for x in [-3.8,-2.4]:panel(g,x,-.2,3.47,1.2,4.6)
    # Side window band and outdoor charge dock.
    cube(g,'side window',(4.46,1.1,1.86),(.1,3.85,1.48),'glassDeep',.035)
    for y in [-.8,.45,1.7,2.95]:cube(g,'side mullion',(4.52,y,1.86),(.05,.06,1.55),'metal')
    cube(g,'charge housing',(-3.6,-5.14,.65),(1.35,.68,1.3),'navy',.08)
    cube(g,'charge screen',(-3.6,-5.5,.95),(.91,.04,.28),'glow',.025)
    cube(g,'mail pillar',(-1,-5.13,.54),(.45,.45,1),'stone',.06)
    return g
def academy():
    g=root('InnovationAcademy')
    radial(g,'wide entry plinth',(0,0,.22),11,8.8,.44,'stone')
    # Elliptical deconstructed terraces: every level has an offset roof, glass and planters.
    tiers=[(9.3,7.25,1.9,3.1),(8.15,6.25,5.0,2.7),(6.6,5.15,7.66,2.45)]
    for i,(rx,ry,h,depth) in enumerate(tiers):
        radial(g,'curtainwall',(0,.45*i,h),rx,ry,depth,'glassDeep' if i==0 else 'glass',64)
        radial(g,'ground ring',(0,.45*i,h-depth/2),rx+.42,ry+.42,.29,'composite')
        radial(g,'terraced cornice',(0,.45*i,h+depth/2),rx+.78,ry+.78,.37,'composite')
        radial(g,'terraced green roof',(0,.45*i,h+depth/2+.23),rx+.34,ry+.34,.14,'grass')
        for j in range(28):
            a=2*math.pi*j/28
            # narrow vertical bronze/silver fins emphasize the curvature
            o=cube(g,'curtain mullion',(rx*math.cos(a),ry*math.sin(a)+.45*i,h),(.12,.2,depth-.12),'metal',.012,rot=(0,0,a-math.pi/2))
        if i<2:
            # low stone planters creating a legible planted terrace
            for a in [-2.6,-2.1,-1.45,-.8,-.25,.5,1.0,1.7,2.4]:
                x=(rx+.47)*math.cos(a);y=(ry+.47)*math.sin(a)+.45*i
                cube(g,'terrace planter',(x,y,h+depth/2+.47),(1.0,.48,.45),'stone',.065,rot=(0,0,a+math.pi/2))
                cube(g,'planter greenery',(x,y,h+depth/2+.72),(.86,.43,.24),'grass',.075,rot=(0,0,a+math.pi/2))
    radial(g,'oculus parapet',(0,.9,9.3),4.0,3.2,.42,'composite')
    # Shallow transparent-looking ribbed skylight.
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=16,radius=1,location=(0,.9,9.5));o=bpy.context.object;o.name='skylight';o.scale=(3.65,2.84,1.1);assign(o,g,'glassLight')
    for k in range(7):
        x=(k-3)*.92
        cube(g,'skylight rib',(x,.9,10.04),(0.075,4.9-abs(x)*.7,.065),'metal')
    # Covered entry and steps, front at -Y.
    cube(g,'double-height lobby',(0,-6.3,2.0),(8.7,3.3,3.6),'glassDeep',.08)
    cube(g,'portal frame',(0,-8.04,2.06),(9.4,.28,4.15),'composite',.08)
    cube(g,'lobby glazing',(0,-8.24,1.9),(7.8,.09,3.15),'glass',.03)
    for i in range(7):cube(g,'door mullions',(-3.45+i*1.15,-8.32,1.85),(.075,.11,3.45),'metal')
    cube(g,'awning',(0,-8.5,4.07),(10.3,2.0,.28),'composite',.13)
    cube(g,'teal wayfinding strip',(0,-9.52,4.11),(9.8,.065,.075),'glow')
    for i in range(3):cube(g,'terrace entry step',(0,-8.85-i*.53,.22-i*.06),(8.8,.65,.24),'stone',.045)
    return g
def fab():
    g=root('WaferFab')
    cube(g,'foundation',(0,0,.32),(29,19,.64),'stone',.17)
    # Layered manufacturing mass with recession and articulated front elevation.
    cube(g,'west cleanroom wing',(-7.5,.5,5.1),(12.8,17.2,9.6),'composite',.13)
    cube(g,'east cleanroom wing',(7.8,1.4,5.75),(14,15.5,10.9),'composite',.12)
    cube(g,'concourse mass',(0,1.6,4.5),(13.6,14.6,8.4),'composite',.1)
    cube(g,'front observation floor',(0,-7.7,.57),(24.8,3.7,1.1),'stone',.08)
    # Navy recessed curtainwall bay and architectural window ridges.
    cube(g,'observation surround',(0,-8.0,4.23),(26.6,.8,7.8),'navy',.13)
    cube(g,'blue glazing left',(-8.7,-8.47,4.1),(8.3,.10,6.6),'glassDeep',.04)
    cube(g,'blue glazing right',(8.7,-8.47,4.1),(8.3,.10,6.6),'glass',.04)
    for x in [-12.5,-10.5,-8.5,-6.5,-4.5,4.5,6.5,8.5,10.5,12.5]:
        cube(g,'vertical facade mullion',(x,-8.57,4.05),(.12,.18,6.78),'metal',.012)
    for y in [2.0,4.1,6.3]:cube(g,'horizontal facade mullion',(0,-8.59,y),(25.8,.14,.105),'metal')
    # Large non-glass equipment demonstration display in center, doors beneath.
    cube(g,'center lobby',(0,-8.65,2.0),(8.0,1.2,3.5),'glassDeep',.035)
    for x in [-3.0,-1.5,0,1.5,3.0]:cube(g,'entrance framing',(x,-9.3,1.96),(.095,.10,3.30),'metal')
    cube(g,'door frame',(0,-9.35,1.7),(3.65,.19,2.9),'composite',.04)
    cube(g,'doors',(0,-9.47,1.7),(3.43,.10,2.69),'glassDeep',.025)
    cube(g,'door center',(0,-9.55,1.7),(.08,.07,2.65),'metal')
    # Original angular amber canopy — practical silhouette, not a copy of any actual fab.
    cube(g,'amber fascia',(0,-9.7,4.0),(13.0,2.75,.38),'amber',.075)
    for x in [-5.95,5.95]:cube(g,'sloped portal column',(x,-9.14,2.2),(.45,.62,4.4),'amberLight',.045,rot=(0,math.radians(-9 if x<0 else 9),0))
    cube(g,'entry light strip',(0,-11.1,3.93),(11.5,.08,.055),'light')
    cube(g,'upper sign band',(0,-8.6,8.6),(24.8,.28,1.3),'composite',.07)
    for x in [-11.7,-9.6,-7.5,-5.4,5.4,7.5,9.6,11.7]:cube(g,'sign wall panel seam',(x,-8.76,8.6),(.045,.06,1.15),'metal')
    # Roof infrastructure & solar modules.
    cube(g,'roof parapet west',(-7.5,.5,10.10),(13.25,17.65,.47),'composite',.08)
    cube(g,'roof parapet east',(7.8,1.4,11.43),(14.45,15.95,.47),'composite',.08)
    for i in range(4):
        for j in range(2):panel(g,-12+i*2.55,-1.6+j*5.4,10.43,2.23,4.3)
    for i in range(4):
        cube(g,'service units',(3.5+i*2.75,4.5,12.0),(2.28,3.25,.88),'metal',.08)
        cylinder(g,'fan housing',(3.5+i*2.75,4.5,12.48),.68,.12,'dark',24)
        for k in range(4):cube(g,'service grille',(3.5+i*2.75,3.0+k*.13,12.25),(1.9,.035,.05),'navy')
    for x in [1.5,3.5,5.5]:
        cylinder(g,'roof exhaust',(x,6.6,12.6),.42,1.85,'metal',20)
        cylinder(g,'exhaust cap',(x,6.6,13.57),.56,.1,'navy',20)
    return g
for creator in (home,academy,fab):creator()
# Bake and merge each material within a landmark to minimize runtime draw calls.
def descendants(o):
    for child in o.children:
        yield child
        yield from descendants(child)
for root_obj in roots:
    meshes=[o for o in descendants(root_obj) if o.type=='MESH']
    world={o:o.matrix_world.copy() for o in meshes}
    for o in meshes:
        o.parent=root_obj;o.matrix_world=world[o]
        bpy.context.view_layer.objects.active=o
        for mod in list(o.modifiers):
            try:bpy.ops.object.modifier_apply(modifier=mod.name)
            except RuntimeError:pass
    groups={}
    for o in meshes:groups.setdefault(o.data.materials[0].name,[]).append(o)
    for mat_name,objs in groups.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();bpy.context.object.name=root_obj.name+'__'+mat_name
    for empty in list(root_obj.children):
        if empty.type=='EMPTY':bpy.data.objects.remove(empty,do_unlink=True)
out=Path(bpy.path.abspath('//'))/'public'/'assets'/'chip-city-hero.glb'
# Running an unsaved file usually resolves // to cwd; explicitly use cwd.
out=Path.cwd()/'public'/'assets'/'chip-city-hero.glb'
out.parent.mkdir(parents=True,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_apply=True,export_yup=True,export_lights=False,export_cameras=False)
print('Exported',out)
