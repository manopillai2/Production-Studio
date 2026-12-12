cd "C:/Users/manop/Desktop/Projects/Bunny Meadow/projects/ep51-twelve-days/v2"
export VITE_URL=http://localhost:5271 SKIPDONE=1796921297000
for n in 47 46 45 44 43 38 37 36 35 34 29 28 27 26; do FOV=34 DK=0.8,1.0,1.25 node mine/auto.mjs $n; done
echo ALLDONE2
