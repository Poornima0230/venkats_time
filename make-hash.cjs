const bcrypt = require("bcryptjs");
const readline = require("node:readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Enter the new admin password: ", async (password) => {
  const hash = await bcrypt.hash(password, 12);
  console.log("\nCopy this hash into ADMIN_PASSWORD_HASH:\n");
  console.log(hash);
  rl.close();
});
