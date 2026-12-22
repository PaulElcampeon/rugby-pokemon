// Async preload registry for all studio-quality Nano Banana pixel-art sprites & textures
const SPRITE_PATHS = {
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
    images = new Map();
    loaded = new Set();
    patterns = new Map();
    constructor() {
        for (const [key, src] of Object.entries(SPRITE_PATHS)) {
            const img = new Image();
            img.onload = () => {
                this.loaded.add(key);
                this.patterns.clear();
            };
            img.src = src;
            this.images.set(key, img);
        }
    }
    get(key) {
        if (!this.loaded.has(key))
            return null;
        return this.images.get(key) || null;
    }
    isReady(key) {
        return this.loaded.has(key);
    }
}
