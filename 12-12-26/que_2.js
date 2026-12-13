const EventEmitter = require('events');
const battleEmitter = new EventEmitter();
const opponent = {
  name: 'Charizard',
  hp: 100
};
battleEmitter.on('error', (err) => {
  console.error('Battle Error:', err.message);
});
battleEmitter.on('attack', (pokemonName, damage) => {
  console.log(`[Attack Details] ${pokemonName} attacked ${opponent.name} for ${damage} damage points!`);
});
battleEmitter.on('attack', (pokemonName, damage) => {
  opponent.hp = Math.max(0, opponent.hp - damage);
  console.log(`[Health Update] ${opponent.name}'s remaining health: ${opponent.hp} HP`);
});
battleEmitter.on('attack', (pokemonName, damage) => {
  if (opponent.hp === 0) {
    console.log(`[Battle Notification] ${opponent.name} fainted! ${pokemonName} wins the battle!`);
  } else {
    console.log(`[Battle Notification] ${opponent.name} is still standing — next turn!`);
  }
});

function triggerAttack(pokemonName, damage) {
  if (!pokemonName || typeof damage !== 'number' || damage < 0) {
    battleEmitter.emit('error', new Error('Valid Pokémon name and non-negative damage points are required.'));
    return;
  }
  if (opponent.hp === 0) {
    console.log(`Cannot attack: ${opponent.name} has already fainted.`);
    return;
  }
  battleEmitter.emit('attack', pokemonName, damage);
}
console.log(`Battle Start: Pikachu vs. ${opponent.name} (${opponent.hp} HP)\n`);
triggerAttack('Pikachu', 45);
console.log('---');
triggerAttack('Pikachu', 60);