// 2D pixel sprites (Minecraft-like, 16×16, front view) for the hero avatars in the Pixel Vanguard shop and
// hero picker. The user asked for pixel characters drawn in code rather than AI-rendered 3D art (2026-12-10).
// Each row is a string; every character is one pixel coloured by the sprite's palette ("." = transparent).
import type { PVHeroId } from "./pixelVanguardStore";

export interface PixelSprite {
  palette: Record<string, string>;
  rows: string[];
}

// Designed by ChatGPT (ke-hoach/anh-moi/pixel-heroes.json), checked and wired in by Claude.
export const HERO_SPRITES: Partial<Record<PVHeroId, PixelSprite>> = {
  knight: {palette:{".":"transparent","k":"#1e293b","a":"#63b3ff","s":"#f5d0a9","e":"#152236","l":"#d5eeff","d":"#3974a6","g":"#ffd475"},rows:["................",".....kkkkkk.....","....kalllaak....","....kadkkdak....","....klsssslk....","....ksessesk....","....kassssak....",".....kkkkkk.....","..kkkaallaakkkk.","..klkagalaakkaak","..kakadddaakklak","..kskkgddkkkklak","..kk.kaaaakkkaak",".....kakkak.kkk.",".....klkklk.....",".....kkkkkk....."]},
  paladin: {palette:{".":"transparent","k":"#1e293b","a":"#ffd866","s":"#f5d0a9","e":"#152236","w":"#fff2cb","d":"#a66c31","c":"#478a74"},rows:["................",".....k.k.k......",".....kakkak.....","....kkaaaakk....","....kwsssswk....","....ksessesk....","....kdssssdk....",".....kkkkkk.....","...kkwawwawkk...","..kckaawwaakckk.","..kwkawwwawkkaak","..kskdawwadkkawk","..kk.kaaaakkkaak",".....kwkkwk.kkk.",".....kdkkdk.....",".....kkkkkk....."]},
  wizard: {palette:{".":"transparent","k":"#1e293b","a":"#b482ff","s":"#f5d0a9","e":"#152236","l":"#e4c7ff","d":"#64439e","g":"#ffe08a"},rows:[".......kkk......","......kalak..k..","......kaak..kgk.",".....kaalak.kgk.","....kkaaaakk.k..","...kdkkkkkkdk.g.","....ksessesk.g..","....kssssssk.g..","...kkkdggdkk.g..","..kakaaddaakksk.","..kakalddlakksk.","..kskaaddaak.g..","..kkkdggggdk.g..",".....kaaaak..g..",".....kdkkdk.....",".....kkkkkk....."]},
  pyromancer: {palette:{".":"transparent","k":"#1e293b","a":"#ff6e4a","s":"#f5d0a9","e":"#152236","l":"#ffe58c","d":"#a63735","r":"#e0493e"},rows:["......k..k......",".....klkkkk.....",".....kllakk.....","....kkaaaakk....","....kasssslk....","....ksessesk....","....kssssssk....","...kkakddkak.k..","..kdkaaaaaakkak.","..kakadlldakkall","..kakaddddakkllk","..kkklarralkkak.",".....kaaaak.....",".....krkkrk.....",".....kakkak.....",".....kkkkkk....."]},
  vampire_noctis: {palette:{".":"transparent","k":"#1e293b","a":"#e63956","e":"#152236","l":"#ffabb6","d":"#792840","w":"#faefef","h":"#3c294c"},rows:["................",".....kkkkkk.....","....khhhhhhk....","....khhhwhhk....","....khwwwwhk....","....kwewwewk....","....kwwwwwwk....","...kkwwhhwwkk...","..kdkkahhakkkdk.","..kdkhaaaahkkdk.","..kdkhhllhhkkdk.","..kdkhhhhhhkkdk.","..kdkkaaaakkkdk.","..kk.khkkhk.kk..",".....klkklk.....",".....kkkkkk....."]},
  ninja_kage: {palette:{".":"transparent","k":"#1e293b","a":"#38d9a9","s":"#f5d0a9","e":"#152236","l":"#b9ffe2","d":"#18776d","h":"#33445b","g":"#f4de98"},rows:["................",".....kkkkkk.....","...kkhaaaahk....","..kdkaaaaaak....","...kkassssak....","....ksessesk....","....khhhhhhk....","...kkhhhhhhk....","..kdkkaaaakkk...","..kakaahhaakkgk.","..kakhallahkkgk.","..kskhhhhhhkksk.","..kk.kdaadk.kk..",".....khkkhk.....",".....kakkak.....",".....kkkkkk....."]},
  frost_valkyrie: {palette:{".":"transparent","k":"#1e293b","a":"#7be6ff","s":"#f5d0a9","e":"#152236","l":"#eafcff","d":"#3e8aaa","g":"#ffe6a5"},rows:["...k........k...","...kk......kk...","...kakkkkkkak...","....kkallakk....","....klsssslk....","....ksessesk....","....kdssssdk....","...k.kkkkkk.k...","..kdkllaallkkk..","..kakalgglakklak","..kakdaaaadkkalk","..kskdlllldkklak","..kk.kaaaak.kak.",".....klkklk.kk..",".....kakkak.....",".....kkkkkk....."]},
  plague_chemist: {palette:{".":"transparent","k":"#1e293b","a":"#78e05a","s":"#f5d0a9","e":"#152236","l":"#d7ffa6","d":"#427950","w":"#f3fff4","h":"#77563a","g":"#f2e199"},rows:["................",".....kkkkkk.....","....khhhhhhk....","....khaaaahk....","....kwkkkkwk....","....kwellewk....","....kssssssk....",".....kkkkkk..k..","...kkkaaaakk.g..","..kwkwaddawkkkk.","..kwkwaaaawkkagk","..kskdaaaadkkllk","..kk.kaddak.kkk.",".....kdkkdk.....",".....klkklk.....",".....kkkkkk....."]},
  cyber_scientist: {palette:{".":"transparent","k":"#1e293b","a":"#3ee8ff","s":"#f5d0a9","e":"#152236","l":"#dafcff","d":"#2784a7","w":"#f2f8f3","h":"#624839","g":"#ffe093"},rows:["................",".....kkkkkk.....","....khhhhhhk....","....khahhahk....","....kllkkllk....","....kaelleak....","....kssssssk....",".....kkkkkk.....","...kkwwaawwk.k..","..kwkwallawkgak.","..kwkwaddawkkak.","..kskwlaalwkksk.","..kk.kaaaak.kk..",".....kdkkdk.....",".....kwkkwk.....",".....kkkkkk....."]},
  hazmat_commando: {palette:{".":"transparent","k":"#1e293b","a":"#a8ff3e","s":"#f5d0a9","e":"#152236","l":"#e8ffab","d":"#628b36","w":"#dbf7e8","v":"#366c61"},rows:["................",".....kkkkkk.....","....kalaalak....","....kakkkkak....","....kwsssswk....","....kvessevk....","....kdvvvvdk....","....kkaaaakk....","..kkkaaddaakkk..","..kakallllakkkk.","..kakadkkdakklak","..kdkaaddaakklak","..kk.kaaaak.kkk.",".....kdkkdk.....",".....klkklk.....",".....kkkkkk....."]},
};

/** Turns a sprite into one <rect> per horizontal run of same-coloured pixels (keeps the SVG small). */
export function spriteRects(sprite: PixelSprite): { x: number; y: number; w: number; fill: string }[] {
  const out: { x: number; y: number; w: number; fill: string }[] = [];
  sprite.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let w = 1;
      while (x + w < row.length && row[x + w] === ch) w++;
      const fill = sprite.palette[ch];
      if (ch !== "." && fill && fill !== "transparent") out.push({ x, y, w, fill });
      x += w;
    }
  });
  return out;
}
