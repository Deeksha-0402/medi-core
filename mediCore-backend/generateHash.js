const bcrypt = require('bcrypt');

// Function to generate a bcrypt hash
async function generateHash(password) {
  try {
    const saltRounds = 10;
    const hash = await bcrypt.hash(password, saltRounds);
    console.log(`Password: ${password}`);
    console.log(`Generated Hash: ${hash}`);
    console.log('\nUse this hash in your MongoDB insertion.');
  } catch (error) {
    console.error('Error generating hash:', error);
  }
}

// Get password from command line argument
const password = process.argv[2];

if (!password) {
  console.log('Please provide a password as a command-line argument.');
  console.log('Example: node generateHash.js yourpassword');
} else {
  generateHash(password);
}