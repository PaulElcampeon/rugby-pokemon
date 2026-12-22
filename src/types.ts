export type Direction = 'down' | 'up' | 'left' | 'right';

export type WeatherMode = 'day' | 'afternoon' | 'dusk' | 'drizzle';

export type MusicTheme = 'overworld' | 'shop' | 'pub' | 'museum' | 'mall' | 'park' | 'battle' | 'title';

export type TileId =
  | 'void'
  | 'grass'
  | 'grass_flower'
  | 'tall_grass'
  | 'pitch_grass'
  | 'pitch_line_h'
  | 'pitch_line_v'
  | 'pitch_center'
  | 'cobble'
  | 'cobble_warm'
  | 'pavement'
  | 'asphalt'
  | 'asphalt_dash_h'
  | 'asphalt_dash_v'
  | 'zebra_h'
  | 'zebra_v'
  | 'water'
  | 'hedge'
  | 'fence_iron'
  | 'brick_red'
  | 'brick_cream'
  | 'brick_stone'
  | 'brick_tudor'
  | 'mall_glass'
  | 'roof_slate'
  | 'roof_terra'
  | 'roof_blue'
  | 'roof_green'
  | 'roof_gold'
  | 'roof_purple'
  | 'roof_glass'
  | 'window_shop'
  | 'window_pub'
  | 'window_gothic'
  | 'window_modern'
  | 'awning_red'
  | 'awning_blue'
  | 'awning_green'
  | 'awning_gold'
  | 'awning_purple'
  | 'awning_teal'
  | 'door_wood'
  | 'door_glass'
  | 'door_arch'
  | 'door_pub'
  | 'mat_exit'
  | 'floor_wood'
  | 'floor_tile'
  | 'floor_cafe'
  | 'floor_mall'
  | 'floor_carpet_red'
  | 'floor_carpet_blue'
  | 'floor_stone'
  | 'floor_gallery'
  | 'floor_theatre'
  | 'wall_int_cream'
  | 'wall_int_wood'
  | 'wall_int_brick'
  | 'wall_int_stone'
  | 'wall_int_blue'
  | 'wall_int_green'
  | 'wall_int_velvet'
  | 'counter_wood'
  | 'counter_bar'
  | 'counter_cafe'
  | 'counter_glass'
  | 'shelf_books'
  | 'shelf_goods'
  | 'shelf_bottles'
  | 'shelf_games'
  | 'shelf_plants'
  | 'table_wood'
  | 'table_cafe'
  | 'chair_red'
  | 'pew_wood'
  | 'stage_wood'
  | 'rug_red'
  | 'rug_gold'
  | 'plinth_case'
  | 'painting_wall'
  | 'stained_glass'
  | 'tree_oak'
  | 'lamp_post'
  | 'bench'
  | 'planter'
  | 'postbox'
  | 'phonebox'
  | 'gravestone'
  | 'goalpost_l'
  | 'goalpost_r'
  | 'stall_veg'
  | 'stall_bakery'
  | 'stall_craft'
  | 'stall_food'
  | 'plaque_post'
  | 'fountain'
  | 'clock_base'
  | 'statue_base';

export interface Warp {
  x: number;
  y: number;
  targetMap: string;
  targetX: number;
  targetY: number;
  targetDir?: Direction;
  label?: string;
  stampId?: string;
}

export interface BuildingSign {
  x: number; // tile x (left)
  y: number; // tile y (top of sign)
  w: number; // width in tiles
  text: string;
  bg: string;
  fg: string;
  accent?: string;
}

export interface HeroProp {
  id: string;
  kind:
    | 'clock_tower'
    | 'st_andrews_spire'
    | 'webb_ellis_statue'
    | 'rugby_school_arch'
    | 'park_bandstand'
    | 'rugby_goalpost'
    | 'mall_skylight'
    | 'church_organ'
    | 'theatre_curtain'
    | 'gilbert_workbench';
  x: number; // tile x
  y: number; // tile y
  w: number; // tile width
  h: number; // tile height
}

export interface ZoneRect {
  name: string;
  subtitle?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  music?: MusicTheme;
}

export interface ShopItemListing {
  itemId: string;
  price: number;
}

export type NpcSpriteKind =
  | 'player'
  | 'shopkeeper'
  | 'barista'
  | 'landlord'
  | 'bookseller'
  | 'cobbler'
  | 'vicar'
  | 'curator'
  | 'coach'
  | 'trader'
  | 'townsperson_a'
  | 'townsperson_b'
  | 'student'
  | 'walker'
  | 'artist';

export interface NpcDef {
  id: string;
  name: string;
  role?: string;
  sprite: NpcSpriteKind;
  x: number;
  y: number;
  dir: Direction;
  dialogue: string[];
  shopId?: string;
  shopName?: string;
  shopItems?: ShopItemListing[];
  healer?: boolean;
  givesTurboShoes?: boolean;
  startsCoachBattle?: boolean;
  wanderRadius?: number;
  plaqueId?: string;
}

export interface Inspectable {
  x: number;
  y: number;
  title: string;
  lines: string[];
  plaqueId?: string;
}

export interface BuildingSpritePlacement {
  id: string;
  spriteKey:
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
    | 'house_edwardian_cottage';
  x: number; // tile x
  y: number; // tile y
  w: number; // footprint tile width
  h: number; // footprint tile height
  doorX: number;
  name: string;
  signBg: string;
  signFg: string;
  extraHeadroomPx?: number;
  hideSign?: boolean;
}

export interface VectorRoad {
  name: string;
  kind: 'trunk' | 'primary' | 'secondary' | 'tertiary' | 'residential' | 'pedestrian' | 'park_path';
  widthTiles: number;
  points: [number, number][];
  oneway?: boolean;
}

export interface ParkPolygon {
  name: string;
  kind: 'park' | 'pitch';
  points: [number, number][];
}

export interface RoundaboutDef {
  id: string;
  name: string;
  cx: number; // center tile x (can be fractional)
  cy: number; // center tile y
  outerRadius: number; // outer carriageway radius in tiles
  islandRadius: number; // central landscaped island radius in tiles
  exits: ('n' | 's' | 'e' | 'w')[];
  exitAngles?: number[]; // exact OSM approach angles in radians
  hasTrees?: boolean;
}

export interface CrosswalkDef {
  x: number; // tile x center
  y: number; // tile y center
  angle: number; // road direction in radians
  widthTiles: number;
}

export interface GameMap {
  id: string;
  name: string;
  subtitle: string;
  width: number;
  height: number;
  music: MusicTheme;
  isOutdoor: boolean;
  ground: TileId[][];
  overlay: (TileId | null)[][];
  solid: boolean[][];
  warps: Warp[];
  npcs: NpcDef[];
  inspectables: Inspectable[];
  signs: BuildingSign[];
  heroProps: HeroProp[];
  buildings?: BuildingSpritePlacement[];
  roundabouts?: RoundaboutDef[];
  vectorRoads?: VectorRoad[];
  parkPolygons?: ParkPolygon[];
  osmBuildingBoxes?: [number, number, number, number][];
  crosswalks?: CrosswalkDef[];
  zones?: ZoneRect[];
  stampId?: string;
}

export interface ItemDef {
  id: string;
  name: string;
  category: 'drink' | 'food' | 'ball' | 'souvenir' | 'key' | 'potion';
  price: number;
  description: string;
  healAmount?: number;
  catchBonus?: number;
  iconColor: string;
}

export interface CritterSpecies {
  id: string;
  dexNo: number;
  name: string;
  type: string;
  maxHp: number;
  attack: number;
  defense: number;
  move1: { name: string; power: number };
  move2: { name: string; power: number };
  lore: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

export interface CaughtCritter {
  speciesId: string;
  nickname: string;
  level: number;
  hp: number;
  maxHp: number;
  xp: number;
}

export interface StampInfo {
  id: string;
  name: string;
  street: string;
  category: 'shop' | 'cafe' | 'pub' | 'landmark' | 'mall';
  overworldX: number;
  overworldY: number;
}

export interface SaveData {
  mapId: string;
  x: number;
  y: number;
  dir: Direction;
  money: number;
  inventory: Record<string, number>;
  stamps: string[];
  plaques: string[];
  party: CaughtCritter[];
  seenSpecies: string[];
  caughtSpecies: string[];
  hasTurboShoes: boolean;
  defeatedCoach: boolean;
  weather: WeatherMode;
}
