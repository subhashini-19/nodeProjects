const axios = require('axios');

(async () => {
  const response = await axios.get('https://jsonplaceholder.typicode.com/posts/1', {
    proxy: {
      protocol: 'http',
      host: '127.0.0.1',
      port: 9000,
      auth: { username: 'mikeymike', password: 'rapunz3l' }
    }
  });
  console.log(response.data);
})();
