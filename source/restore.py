"""Offline sculpt pass for the eight Tripo exports. All parameters are in the
normalized coordinate space of each source model, not fossil measurements."""
from inspect_skulls import *
from scipy.sparse import csr_matrix
import meshoptimizer as mo
import time
# foramen center (z), radius x/z, occipital floor, inner vault center(y,z), radii,
# oral roof, oral width, incisor occlusal height, coronal z, side height, lambda height
FIT=dict(zip(IDs,[
 (-.071,.065,.081,.31,.664,-.069,(.239,.265,.292),0,0,.198,.070,.615,.666),
 (-.117,.064,.084,.24,.520,-.110,(.227,.221,.280),.263,.164,.138,.067,.516,.576),
 (-.118,.064,.080,.27,.590,-.115,(.227,.238,.286),.286,.176,.171,.062,.587,.626),
 (-.125,.063,.081,.22,.478,-.116,(.215,.190,.272),.237,.160,.134,.065,.485,.537),
 (-.120,.063,.080,.31,.607,-.136,(.222,.242,.264),.317,.167,.225,.043,.626,.673),
 (-.177,.070,.082,.39,.639,-.190,(.181,.186,.220),.338,.152,.232,-.018,.617,.675),
 (-.201,.072,.086,.36,.638,-.185,(.193,.207,.222),.312,.179,.212,-.016,.672,.710),
 (-.141,.067,.081,.36,.655,-.155,(.177,.218,.233),.331,.150,.232,.011,.658,.690)
]))
def step(a,b,t):
 t=np.clip((t-a)/(b-a),0,1)
 return t*t*(3-2*t)
def gauss(r):
 return np.exp(-(r*r))
def unit(v):
 return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1.e-12)
def norm(v,f):
 a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]
 nn=np.cross(b-a,c-a)
 nn=nn/np.sqrt(np.linalg.norm(nn,axis=1,keepdims=True).clip(min=1.e-13))
 n=np.stack([sum(np.bincount(f[:,i],nn[:,k],minlength=len(v)) for i in range(3)) for k in range(3)],axis=1)
 return unit(n).astype('f')
def adj(v,f):
 i=f.ravel();j=f[:,[1,2,0]].ravel()
 A=csr_matrix((np.ones(len(i),'f'),(i,j)),shape=(len(v),len(v)))
 A+=A.T
 return A.multiply(1/np.maximum(1,A.sum(axis=1))).tocsr()
def crownmask(v,s):
 x,y,z=v.T; *_,b,p,l=FIT[s]
 return np.maximum(step(p-.018,p+.065,y)*step(.34,.21,z),step(p+.061,p+.131,y))*step(.407,.285,z)
def sculpt(s,v,f):
 x,y,z=v.T
 *_,teeth,b,p,l=FIT[s]
 # Attenuate stray troughs on the roof and very coarse generated pitting.
 vault=crownmask(v,s)
 lower=step(teeth-.045,teeth-.10,y)
 back=step(-.09,-.27,z)
 sockets=gauss((abs(x)-.14)/.092)*gauss((y-p+.085)/.083)*step(.13,.23,z)*step(.40,.30,z)
 A=adj(v,f)
 m=np.maximum.reduce([.82*lower,.84*back,.8*sockets, vault])
 sm=v.copy()
 for i in range(7):sm=.4*sm+.6*(A@sm)
 v+=(sm-v)*(.17+.75*m[:,None])
 for i in range(39):sm=.27*sm+.73*(A@sm)
 v+=(sm-v)*(.98*vault[:,None]+(.49 if s in ('ramidus','afarensis') else .23)*lower[:,None])
 # Selective low-frequency profile edits with broad, smooth falloffs.
 if s=='sapiens':
  z+=.009*gauss((y-.806)/.112)*gauss(x/.204)*step(.17,.3,z)
  z-=.005*gauss((y-.6)/.043)*step(.18,.3,z)
 elif s=='neanderthalensis':
  z-=.020*gauss((y-.40)/.09)*step(-.28,-.44,z)
  z+=.009*gauss((y-.41)/.084)*gauss(x/.115)*step(.25,.37,z)
 elif s=='heidelbergensis':
  # Reduce the exaggerated central bridge, retaining the paired arches.
  z-=.014*gauss((y-.64)/.055)*gauss(x/.067)*step(.20,.34,z)
 elif s=='erectus':
  # Reduce the knife-edge keel and retain a low, broad sagittal rise.
  y-=.019*gauss(x/.035)*step(.52,.70,y)
  z+=.010*gauss(x/.038)*step(-.36,-.49,z)
 elif s=='habilis':
  x*=1+.024*step(.60,.82,y)
  z-=.014*gauss((y-.67)/.05)*step(.125,.305,z)
 elif s=='afarensis':
  z+=.012*gauss(x/.148)*step(.08,.24,y)*step(.44,.26,y)*step(.26,.43,z)
  y-=.012*gauss(x/.063)*step(.70,.87,y)
 elif s=='africanus':
  z-=.019*gauss((y-.29)/.174)*step(.18,.42,z)
  x*=1+.024*step(.6,.86,y)
 elif s=='ramidus':
  z+=.017*gauss((y-.47)/.11)*gauss(x/.15)*step(.19,.32,z)
  z-=.016*gauss((y-.225)/.12)*step(.24,.43,z)
  # Reduce exaggerated canine height and projection, especially on the lower arcade.
  can=gauss((abs(x)-.114)/.034)*step(.29,.395,z)
  y-=(y-.222)*.36*can*gauss((y-.222)/.102)
  z-=.011*can*gauss((y-.21)/.061)
 if s=='sapiens':
  # Broaden the central pair relative to adjacent incisors and soften the uniform bite line.
  front=step(.317,.43,z)*gauss((y-.218)/.047)
  x+=.103*x*gauss(x/.054)*front
  z+=.0036*front*gauss((abs(x)-.021)/.015)
  y+=.0021*gauss((y-.203)/.048)*step(.29,.43,z)*np.sin(x*139+.42)
 if s!='sapiens':
  z-=(.024 if s!='neanderthalensis' else .030)*step(teeth-.01,0,y)*step(.21,.425,z)
 return v
def solid(v,f):
 t=mf.Manifold(mf.Mesh(np.ascontiguousarray(v,'f'),np.ascontiguousarray(f,'I')))
 assert t.status()==mf.Error.NoError,t.status()
 return t
def biggest(t):
 return max(t.decompose(),key=lambda h:h.volume())
def shaped_ball(fn,n):
 m=mf.Manifold.sphere(1,n).to_mesh()
 return solid(np.stack(fn(*m.vert_properties[:,:3].T),axis=1),m.tri_verts)
def restore(s,v,f):
 z0,rx,rz,floor,cy,cz,radii,roof,width,*_=FIT[s]
 t=biggest(solid(v,f))
 # Intersect a slightly asymmetric, flared opening with a hollow recess.
 # The internal relief is for visible depth only, never an endocast.
 def throat(x,y,z):
  h=floor+.025+y*.24
  flare=(1+.11*step(floor+.05,floor-.035,h)+.28*step(floor+.046,floor+.14,h))
  return (x*rx*flare*(1-.085*z), h, z0+rz*z*flare-.035*(h-floor)+.0014*np.sin(x*9+z*4.1))
 tube=shaped_ball(throat,112)
 inner=mf.Manifold.sphere(1,96).scale(radii).translate([0,cy,cz])
 cutter=inner+tube
 if roof:
  # Clear the artificial floor spanning the two sides of the lower jaw.
  def mouth(x,y,z):
   def power(a,k):return np.sign(a)*abs(a)**k
   a,b,c=power(x,.64),power(y,.52),power(z,.84)
   depth=.173+c*.205
   h=.045+(roof-.045)*b
   h+=(.013*step(.20,.02,depth)-.042*step(.045,-.07,depth))*step(.10,.22,h)
   h+=step(.095,.21,h)*(.006*gauss(a/.055)-.004*gauss((depth-.24)/.015)+.006*np.sin(depth*24)-.012*a*a-.006*gauss((depth-.105)/.019)+.003*np.cos(a*6.5+depth*9))
   span=width*(1-.33*step(.02,.355,depth)-.11*step(.17,.29,h)+.19*step(.115,.012,depth))
   span+=.003*np.cos(51*depth+h*10)+.003*np.sin(38*h+depth*13)
   return (a*span,h,depth)
  cutter+=shaped_ball(mouth,176)
  # Open the posterior intermandibular space without breaching the skull base.
  def posterior(x,y,z):
   return width*1.04*x, (min(floor-.011,roof+.008)+.12)*np.sign(y)*abs(y)**.49-.12, .005+.17*z
  cutter+=shaped_ball(posterior,96)
 t=biggest(t-cutter)
 assert t.volume()>.04
 m=t.to_mesh()
 v=np.array(m.vert_properties[:,:3],dtype='f');f=np.array(m.tri_verts)
 # Bevel new margins, retaining dental edges.
 x,y,z=v.T
 weight=np.maximum(step(.17,.09,np.hypot(x,z-z0))*step(floor+.163,floor+.04,y),
   step(width+.04,width,abs(x))*step(roof+.035,roof,y)*step(-.15,-.045,z)*step(.385,.344,z))[:,None]
 A=adj(v,f)
 for i in range(6):v+=weight*.39*(A@v-v)
 # New suture relief runs longitudinally from lambda to bregma.
 # Transverse coronal arms descend toward the two temples.
 seam=seams(s,v)
 v-=norm(v,f)*(.00175*seam[:,None])
 return v,f
def seams(s,v):
 x,y,z=v.T
 *_,b,p,l=FIT[s]
 l=[.619,.596,.59,.515,.627,.646,.68,.685][IDs.index(s)]
 t=b+.055*step(v[:,1].max()-.02,p,y)
 # Taper through the pre-existing posterior junction.
 r=z+.68*y
 wave=.0042*np.sin(119*r)+.0035*np.sin(305*r)+.0027*np.sin(473*r+.95)+.0022*np.sin(646*r+2)
 sagittal=gauss((x-wave)/.0041)*step(l-.016,l+.053,y)*step(t+.005,t-.002,z)
 q=np.abs(x)-y*.88
 w=(.0036*np.sin(q*151)+.0029*np.sin(q*381)+.0021*np.sin(q*722)+.0014*np.sin(q*931))
 coronal=gauss((z-t-w)/.0044)*step(p-.037,p+.055,y)
 return np.maximum(coronal,sagittal)
def simplify(v,f,n):
 f=np.ascontiguousarray(f.ravel(),'I'); ix=np.empty_like(f)
 k=mo.simplify(ix,f,v,target_index_count=n*3,target_error=.0025)
 ids,inv=np.unique(ix[:k],return_inverse=True)
 return v[ids],inv.astype('I').reshape(-1,3)
def run(s):
 T=time.time()
 if not (cache/(s+'.npz')).exists():clean(s)
 a=np.load(cache/(s+'.npz'));v=a['v'];f=a['f']
 v=sculpt(s,v,f)
 print('smoothed',s,round(time.time()-T,1))
 v,f=restore(s,v,f)
 print('cut',s,len(f),round(time.time()-T,1))
 np.savez(cache/('dense-'+s+'.npz'),v=v,f=f,fit=np.array([FIT[s][i] for i in (0,1,2,3,7,8,9,10,11)],dtype='f'))
 if os.environ.get('DENSE_ONLY'):return
 v,f=simplify(v,f,206000)
 print('optimized',s,len(f),round(time.time()-T,1))
 np.savez(cache/('fixed-'+s+'.npz'),v=v,f=f)
 proof(s,v,f,'fixed-')
if __name__=="__main__":
 for s in sys.argv[1:] or IDs:run(s)
