import path from 'node:path';
export const ROOT = 'C:/Users/manop/OneDrive/Desktop/Projects/Bunny Meadow';
const E = (p) => path.posix.join(ROOT, 'storage/media/exports', p);
export const SONGS = [
 ['Jingle Bells','49','episode-49/final/jingle-bells-v5-FINAL-4k.mp4'],
 ['We Wish You a Merry Christmas','57','episode-57/final/We-Wish-You-a-Merry-Christmas-4K.mp4'],
 ['The Twelve Days of Christmas','51','episode-51/final/the-twelve-days-of-christmas-final.mp4'],
 ['Where Is Santa?','42','episode-42/final/Where-Is-Santa-4K-final-v2.mp4'],
 ['Up on the Housetop','45','episode-45/final/up-on-the-housetop-v5-FINAL-4k.mp4'],
 ['Deck the Halls','50','episode-50/final/deck-the-halls-final.mp4'],
 ['Ring Your Little Bells','43','episode-43/final-v3/ring-your-little-bells-v4-4k-final-v3.mp4'],
 ['Little by Little, Watch It Glow','1','episode-1/final/Little-by-Little-The-Lantern-House-4K.mp4'],
 ["What's Beneath the Christmas Tree?",'39','episode-39/final/Whats-Beneath-the-Christmas-Tree-4K.mp4'],
 ['Little Bunny, Little Robin','5','episode-5/final/Little-Bunny-Little-Robin-4K-v3.mp4'],
 ['Jolly Old Saint Nicholas','52','episode-52/final/jolly-old-saint-nicholas-final-4k.mp4'],
 ['Joy to the World','56','episode-56/final/Joy-to-the-World-4K.mp4'],
 ['We Three Kings','55','episode-55/final/We-Three-Kings-4K.mp4'],
 ['O Holy Night','65','episode-65/final/O-Holy-Night-4K.mp4'],
 ['Away in a Manger','61','episode-61/final/Away-in-a-Manger-Garden-Children-v2-4K.mp4'],
 ['Silent Night','66','episode-66/final/Silent-Night-4K.mp4'],
].map(([title, ep, rel], i) => ({ n: i + 1, title, ep, file: E(rel) }));
export const INTRO = ROOT + '/assets/brand/v2/07-intro/bunny-meadow-intro-4k.mp4';
export const END = ROOT + '/assets/brand/endcard-test/endcard-B-mascot-closeup-4k.mp4';
