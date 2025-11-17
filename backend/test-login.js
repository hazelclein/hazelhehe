const axios = require('axios');

const testLogin = async () => {
  try {
    console.log('🔄 Testing admin login...\n');
    
    const response = await axios.post('http://localhost:5002/api/auth/login', {
      email: 'admin@eventify.com',
      password: 'admin123'
    });
    
    console.log('✅ Login successful!\n');
    console.log('Response data:');
    console.log(JSON.stringify(response.data, null, 2));
    
    if (response.data.user.role === 'admin') {
      console.log('\n✅ User is admin - access granted!');
    } else {
      console.log('\n❌ User is not admin - access denied!');
    }
    
  } catch (error) {
    console.error('❌ Login failed!\n');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
};

testLogin();
