const fs = require("fs");

// Function to reconstruct the secret and find wrong shares
function processSecretSharing(filePath) {
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  const n = data.keys.n;
  const k = data.keys.k;

  // Convert all shares into (x, y)
  let shares = [];
  for (let key in data) {
    if (key !== "keys") {
      const base = parseInt(data[key].base);
      const value = parseInt(data[key].value, base); // decode number from base
      shares.push([parseInt(key), value]);
    }
  }

  // Lagrange interpolation to reconstruct f(0) (the secret)
  function reconstructSecret(points) {
    let secret = 0;
    for (let i = 0; i < points.length; i++) {
      const [xi, yi] = points[i];
      let li = 1;
      for (let j = 0; j < points.length; j++) {
        if (i !== j) {
          const [xj] = points[j];
          li *= (0 - xj) / (xi - xj);
        }
      }
      secret += yi * li;
    }
    return Math.round(secret);
  }

  // Compute secret using any k shares
  const chosenShares = shares.slice(0, k);
  const secret = reconstructSecret(chosenShares);

  // Check all shares for consistency
  let wrongShares = [];
  for (let i = 0; i < shares.length; i++) {
    const [xi, yi] = shares[i];
    const tempShares = shares.filter((_, idx) => idx !== i).slice(0, k);

    const expectedSecret = reconstructSecret(tempShares);
    if (expectedSecret !== secret) {
      wrongShares.push({ x: xi, y: yi });
    }
  }

  console.log("Reconstructed Secret:", secret);
  if (wrongShares.length > 0) {
    console.log("Wrong Shares Detected:", wrongShares);
  } else {
    console.log("All shares are consistent.");
  }
}

// Run with: node main.js secret.json
const filePath = process.argv[2];
processSecretSharing(filePath);
