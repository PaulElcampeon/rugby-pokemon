import { RugbyGameEngine } from './engine/game.js';
const canvas = document.getElementById('game-canvas');
const hudZone = document.getElementById('hud-zone');
const hudMoney = document.getElementById('hud-money');
const hudStamps = document.getElementById('hud-stamps');
const btnMap = document.getElementById('btn-map');
const btnMenu = document.getElementById('btn-menu');
const btnWeather = document.getElementById('btn-weather');
const btnAudio = document.getElementById('btn-audio');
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
document.querySelectorAll('[data-key]').forEach((btn) => {
    const code = btn.dataset.key;
    const down = (e) => {
        e.preventDefault();
        btn.blur();
        game.pressVirtualKey(code, true);
    };
    const up = (e) => {
        e.preventDefault();
        game.pressVirtualKey(code, false);
    };
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('pointercancel', up);
});
game.start();
