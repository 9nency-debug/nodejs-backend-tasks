const express = require("express");
const app = express();
const PORT = 3000;
app.use(express.json());
const pokemon = [
  { id: 1, name: "Pikachu", type: "Electric", power: 85 },
  { id: 2, name: "Charmander", type: "Fire", power: 70 },
  { id: 3, name: "Squirtle", type: "Water", power: 65 },
  { id: 4, name: "Bulbasaur", type: "Grass", power: 75 },
  { id: 5, name: "Charizard", type: "Fire", power: 95 }
];

const isValidText = (value) =>
  typeof value === "string" && value.trim() !== "";
const isValidPower = (value) =>
  (typeof value === "number" || 
   (typeof value === "string" && value.trim() !== "")) &&
  Number.isFinite(Number(value));

const validatePokemon = (body) => {
  const { name, type, power } = body || {};
  if (
    !isValidText(name) ||
    !isValidText(type) ||
    !isValidPower(power)
  ) {
    return false;
  }
  return true;
};

app.get("/", (req, res) => {
  res.send("Welcome to the Pokémon Management API");
});

app.get("/pokemon", (req, res) => {
  const { minPower, maxPower } = req.query;
  let min = null;
  let max = null;
  if (minPower !== undefined) {
    if (!isValidPower(minPower)) {
      return res.status(400).json({
        error: 'Query parameter "minPower" must be a valid number'
      });
    }
    min = Number(minPower);
  }

  if (maxPower !== undefined) {
    if (!isValidPower(maxPower)) {
      return res.status(400).json({
        error: 'Query parameter "maxPower" must be a valid number'
      });
    }
    max = Number(maxPower);
  }

  if (min !== null && max !== null && min > max) {
    return res.status(400).json({
      error: '"minPower" cannot be greater than "maxPower"'
    });
  }

  const filtered = pokemon.filter((p) => {
    return (
      (min === null || p.power >= min) &&
      (max === null || p.power <= max)
    );
  });
  res.json(filtered);
});

app.post("/pokemon", (req, res) => {
  if (!validatePokemon(req.body)) {
    return res.status(400).json({
      error: "Valid name, type, and numeric power are required"
    });
  }
  const { name, type, power } = req.body;
  const newPokemon = {
    id: Math.max(0, ...pokemon.map((p) => p.id)) + 1,
    name: name.trim(),
    type: type.trim(),
    power: Number(power)
  };
  pokemon.push(newPokemon);
  res.status(201).json(newPokemon);
});

app.put("/pokemon/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "Invalid Pokémon ID"
    });
  }
  const index = pokemon.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({
      error: `Pokémon with ID ${id} not found`
    });
  }
  if (!validatePokemon(req.body)) {
    return res.status(400).json({
      error: "Valid name, type, and numeric power are required"
    });
  }
  const { name, type, power } = req.body;
  pokemon[index] = {
    id,
    name: name.trim(),
    type: type.trim(),
    power: Number(power)
  };
  res.json(pokemon[index]);
});

app.get("/pokemon/count", (req, res) => {
  res.json({ count: pokemon.length });
});

app.get("/pokemon/strongest", (req, res) => {
  if (pokemon.length === 0) {
    return res.status(404).json({
      error: "No Pokémon available"
    });
  }
  const strongest = pokemon.reduce((best, current) =>
    current.power > best.power ? current : best
  );
  res.json(strongest);
});

app.get("/pokemon/strong", (req, res) => {
  const result = pokemon.filter((p) => p.power >= 80);
  res.json(result);
});

app.get("/pokemon/weak", (req, res) => {
  const result = pokemon.filter((p) => p.power < 80);
  res.json(result);
});

app.get("/pokemon/type/:type", (req, res) => {
  const type = req.params.type.trim().toLowerCase();
  const result = pokemon.filter(
    (p) => p.type.toLowerCase() === type
  );
  if (result.length === 0) {
    return res.status(404).json({
      error: `No Pokémon found with type "${req.params.type}"`
    });
  }
  res.json(result);
});

app.get("/pokemon/:id", (req, res) => {
  const id = Number(req.params.id);
  const found = Number.isInteger(id) && id > 0 ? pokemon.find((p) => p.id === id) : null;
  if (!found) {
    return res.status(404).json({
      error: `Pokémon with ID ${req.params.id} not found`
    });
  }
  res.json(found);
});

app.get("/search", (req, res) => {
  const { name } = req.query;
  if (!isValidText(name)) {
    return res.status(400).json({
      error: 'Query parameter "name" is required'
    });
  }
  const query = name.trim().toLowerCase();
  const result = pokemon.filter(
    (p) => p.name.toLowerCase().includes(query)
  );
  res.json(result);
});

// Handled unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: "Route not found"
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

/*
   ==================================================
   EDGE CASES HANDLED
   ==================================================
 
   1. Missing, empty, or invalid input values.
   2. Non-numeric and non-finite power values.
   3. Invalid or non-integer Pokémon IDs.
   4. Pokémon not found (404).
   5. Missing search query (400).
   6. Invalid power ranges (minPower > maxPower).
   7. Empty dataset when finding the strongest Pokémon.
   8. Case-insensitive Pokémon name and type matching.
   9. Unknown API routes (404).
 */