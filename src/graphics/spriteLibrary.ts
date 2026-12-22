// Async preload registry for all studio-quality Nano Banana pixel-art sprites & textures

export type SpriteKey =
  | 'clock_tower'
  | 'st_andrews_church'
  | 'rugby_school'
  | 'rugby_central'
  | 'art_gallery_museum'
  | 'shop_bookshop'
  | 'shop_pub_tudor'
  | 'shop_cafe_bistro'
  | 'shop_boutique'
  | 'shop_theatre'
  | 'house_victorian_terrace'
  | 'house_georgian_townhouse'
  | 'house_edwardian_cottage'
  | 'tree_oak'
  | 'webb_ellis_statue'
  | 'market_stall'
  | 'bandstand'
  | 'tile_cobble_warm'
  | 'tile_cobble_grey'
  | 'tile_pavement'
  | 'tile_asphalt'
  | 'tile_grass'
  | 'battle_bg';

const SPRITE_PATHS: Record<SpriteKey, string> = {
  clock_tower: './assets/sprites/clock_tower.png',
  st_andrews_church: './assets/sprites/st_andrews_church.png',
  rugby_school: './assets/sprites/rugby_school.png',
  rugby_central: './assets/sprites/rugby_central.png',
  art_gallery_museum: './assets/sprites/art_gallery_museum.png',
  shop_bookshop: './assets/sprites/shop_bookshop.png',
  shop_pub_tudor: './assets/sprites/shop_pub_tudor.png',
  shop_cafe_bistro: './assets/sprites/shop_cafe_bistro.png',
  shop_boutique: './assets/sprites/shop_boutique.png',
  shop_theatre: './assets/sprites/shop_theatre.png',
  house_victorian_terrace: './assets/sprites/house_victorian_terrace.png',
  house_georgian_townhouse: './assets/sprites/house_georgian_townhouse.png',
  house_edwardian_cottage: './assets/sprites/house_edwardian_cottage.png',
  tree_oak: './assets/sprites/tree_oak.png',
  webb_ellis_statue: './assets/sprites/webb_ellis_statue.png',
  market_stall: './assets/sprites/market_stall.png',
  bandstand: './assets/sprites/bandstand.png',
  tile_cobble_warm: './assets/sprites/tile_cobble_warm.png',
  tile_cobble_grey: './assets/sprites/tile_cobble_grey.png',
  tile_pavement: './assets/sprites/tile_pavement.png',
  tile_asphalt: './assets/sprites/tile_asphalt.png',
  tile_grass: './assets/sprites/tile_grass.png',
  battle_bg: './assets/sprites/battle_bg.png'
};

export class SpriteLibrary {
  private images = new Map<SpriteKey, HTMLImageElement>();
  private loaded = new Set<SpriteKey>();
  private patterns = new Map<string, CanvasPattern | null>();

  constructor() {
    for (const [key, src] of Object.entries(SPRITE_PATHS) as [SpriteKey, string][]) {
      const img = new Image();
      img.onload = () => {
        this.loaded.add(key);
        this.patterns.clear();
      };
      img.src = src;
      this.images.set(key, img);
    }
  }

  public get(key: SpriteKey): HTMLImageElement | null {
    if (!this.loaded.has(key)) return null;
    return this.images.get(key) || null;
  }

  public isReady(key: SpriteKey): boolean {
    return this.loaded.has(key);
  }
}
