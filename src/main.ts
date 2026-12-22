import { RugbyGameEngine } from './engine/game.js';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const hudZone = document.getElementById('hud-zone')!;
const hudMoney = document.getElementById('hud-money')!;
const hudStamps = document.getElementById('hud-stamps')!;
const btnMap = document.getElementById('btn-map') as HTMLButtonElement;
const btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;
const btnWeather = document.getElementById('btn-weather') as HTMLButtonElement;
const btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;

const game = new RugbyGameEngine(canvas, ({ zone, money, stamps, totalStamps, weatherLabel, audioOn }) => {
  hudZone.textContent = zone;
  hudMoney.textContent = `£${money}`;
  hudStamps.textContent = `STAMPS ${stamps}/${totalStamps}`;
  btnWeather.textContent = weatherLabel;
  btnAudio.textContent = audioOn ? 'SFX: ON' : 'SFX: OFF';
});

btnMap.addEventListener('click', () => {
  btnMap.blur();
  game.toggleMap();
});
btnMenu.addEventListener('click', () => {
  btnMenu.blur();
  game.toggleMenu();
});
btnWeather.addEventListener('click', () => {
  btnWeather.blur();
  game.cycleWeather();
});
btnAudio.addEventListener('click', () => {
  btnAudio.blur();
  game.toggleAudio();
});

// Touch / pointer on-screen Game Boy controls
document.querySelectorAll<HTMLButtonElement>('[data-key]').forEach((btn) => {
  const code = btn.dataset.key!;
  const down = (e: Event) => {
    e.preventDefault();
    btn.blur();
    game.pressVirtualKey(code, true);
  };
  const up = (e: Event) => {
    e.preventDefault();
    game.pressVirtualKey(code, false);
  };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('pointercancel', up);
});

game.start();
