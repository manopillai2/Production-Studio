import subprocess,glob,numpy as np
rs=[];ls=[]
for f in sorted(glob.glob('stills-11/t*.jpg')):
    b=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-vf','scale=96:54','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(b,np.uint8).reshape(-1,3).astype(float)
    rs.append(a[:,0].mean()/a[:,2].mean()); ls.append((0.2126*a[:,0]+0.7152*a[:,1]+0.0722*a[:,2]).mean()/255)
print('R/B min %.2f max %.2f mean %.2f'%(min(rs),max(rs),np.mean(rs)),'luma min %.2f max %.2f'%(min(ls),max(ls)))
