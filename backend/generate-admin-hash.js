const bcrypt = require('bcryptjs');

const password = 'admin123';

bcrypt.hash(password, 10).then(hash => {
  console.log('=================================');
  console.log('Password: admin123');
  console.log('Hash:', hash);
  console.log('=================================');
  console.log('\nSQL Update Query:');
  console.log(`UPDATE users SET password='${hash}' WHERE email='admin@eventify.com';`);
  console.log('=================================');
  
  // Verify the hash works
  bcrypt.compare(password, hash).then(result => {
    console.log('\nVerification:', result ? '✅ VALID' : '❌ INVALID');
  });
}).catch(err => {
  console.error('Error:', err);
});
