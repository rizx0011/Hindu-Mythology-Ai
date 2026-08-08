const https = require('https');
const fs = require('fs');
const path = require('path');

const url = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Krishna_and_Arjuna_at_Kurukshetra.jpg/800px-Krishna_and_Arjuna_at_Kurukshetra.jpg';
const dest = path.join(__dirname, 'public', 'chariot.png');

if (!fs.existsSync(path.join(__dirname, 'public'))) {
    fs.mkdirSync(path.join(__dirname, 'public'));
}

const file = fs.createWriteStream(dest);

const options = {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5'
  }
};

https.get(url, options, function(response) {
  if (response.statusCode === 200) {
      response.pipe(file);
      file.on('finish', function() {
        file.close();
        console.log('Download complete.');
      });
  } else {
      console.log('Failed to download: ' + response.statusCode);
      file.close();
      fs.unlinkSync(dest); // Delete the file async
  }
}).on('error', function(err) {
  console.log('Error: ' + err.message);
  fs.unlinkSync(dest);
});
