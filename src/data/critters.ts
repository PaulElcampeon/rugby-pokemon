import { CritterSpecies } from '../types.js';

export const CRITTER_SPECIES: Record<string, CritterSpecies> = {
  scrumling: {
    id: 'scrumling',
    dexNo: 1,
    name: 'SCRUMLING',
    type: 'FIGHT / FIELD',
    maxHp: 38,
    attack: 12,
    defense: 9,
    move1: { name: 'TRY TACKLE', power: 10 },
    move2: { name: 'DROP KICK', power: 14 },
    lore: 'An energetic leather-armoured cub often spotted tumbling across The Close with a miniature oval ball.',
    primaryColor: '#b45309',
    secondaryColor: '#fef3c7',
    accentColor: '#dc2626'
  },
  clockhoot: {
    id: 'clockhoot',
    dexNo: 2,
    name: 'CLOCKHOOT',
    type: 'FLYING / STEEL',
    maxHp: 34,
    attack: 11,
    defense: 11,
    move1: { name: 'CHIME WING', power: 10 },
    move2: { name: 'JUBILEE PECK', power: 13 },
    lore: 'Perches atop Rugby’s 1887 Jubilee Clock Tower and hoots precisely on the hour.',
    primaryColor: '#d97706',
    secondaryColor: '#fef08a',
    accentColor: '#334155'
  },
  spirefox: {
    id: 'spirefox',
    dexNo: 3,
    name: 'SPIREFOX',
    type: 'FIRE / BRICK',
    maxHp: 35,
    attack: 13,
    defense: 8,
    move1: { name: 'EMBER DASH', power: 11 },
    move2: { name: 'WARWICK FLARE', power: 15 },
    lore: 'Its russet coat matches Warwickshire red brick. Frequently seen darting past St Andrew’s churchyard at dusk.',
    primaryColor: '#ea580c',
    secondaryColor: '#ffedd5',
    accentColor: '#facc15'
  },
  avondrake: {
    id: 'avondrake',
    dexNo: 4,
    name: 'AVONDRAKE',
    type: 'WATER / PARK',
    maxHp: 40,
    attack: 10,
    defense: 12,
    move1: { name: 'RIVER SPLASH', power: 10 },
    move2: { name: 'AVON SURGE', power: 14 },
    lore: 'A gentle emerald-and-blue pond drake that loves swimming by Caldecott Park’s flowerbeds.',
    primaryColor: '#0284c7',
    secondaryColor: '#bae6fd',
    accentColor: '#10b981'
  },
  bramblehog: {
    id: 'bramblehog',
    dexNo: 5,
    name: 'BRAMBLEHOG',
    type: 'GRASS / EARTH',
    maxHp: 42,
    attack: 10,
    defense: 13,
    move1: { name: 'THORN ROLL', power: 10 },
    move2: { name: 'HEDGEROW SLAM', power: 13 },
    lore: 'Nests in Caldecott Park hedgerows and collects fallen blackberries from the Market Place stalls.',
    primaryColor: '#15803d',
    secondaryColor: '#d9f99d',
    accentColor: '#78350f'
  },
  webbkit: {
    id: 'webbkit',
    dexNo: 6,
    name: 'WEBBKIT',
    type: 'ELECTRIC / SPIRIT',
    maxHp: 36,
    attack: 14,
    defense: 9,
    move1: { name: 'SPARK SPRINT', power: 11 },
    move2: { name: '1823 VOLT', power: 16 },
    lore: 'A legendary golden-striped terrier spirit said to channel the fearless dash of William Webb Ellis.',
    primaryColor: '#eab308',
    secondaryColor: '#fef9c3',
    accentColor: '#1d4ed8'
  }
};

export const WILD_PARK_POOL = ['clockhoot', 'spirefox', 'avondrake', 'bramblehog', 'scrumling', 'webbkit'];
