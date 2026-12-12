cd "C:/Users/manop/Desktop/Projects/Bunny Meadow/projects/ep51-twelve-days/v2"
export VITE_URL=http://localhost:5271
for n in 4 12 17 24 32 41 50; do FOV=34 FILL=0.8 DK=0.6,0.8,1.0 node mine/auto.mjs $n; done
for n in 2 5 8 13 18 25 33 42 51; do FOV=36 DK=0.7,0.9,1.15 node mine/auto.mjs $n; done
for n in 9 14 15 19 20 21 26 27 28 29 34 35 36 37 38 43 44 45 46 47; do FOV=34 DK=0.8,1.0,1.25 node mine/auto.mjs $n; done
echo ALLDONE
