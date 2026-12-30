"""Local sculpt settings for this set of normalized, Y-up meshes only."""
# z translation of the spinal opening and change of its sagittal slope.
# Positive Z is anterior. Keep the two functions in sync for re-baking and labels.
BASE={'sapiens':(-.006,-.175),'afarensis':(-.038,-.226),'africanus':(-.044,-.240)}
def new_center(s,original):
 return original+BASE.get(s,(0.,0.))[0]
