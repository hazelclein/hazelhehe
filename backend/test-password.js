const bcrypt = require('bcryptjs');

// Password hash dari database
const dbHash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
const password = 'admin123';

// Test compare
bcrypt.compare(password, dbHash).then(result => {
  console.log('Password match:', result);
  
  // Generate new hash
  bcrypt.hash(password, 10).then(newHash => {
    console.log('New hash:', newHash);
  });
}).catch(err => {
  console.error('Error:', err);
});
