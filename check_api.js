const http = require('http');

http.get('http://localhost:5000/deliveryboy', (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        try {
            const parsed = JSON.parse(data);
            const first = parsed[0];
            const clean = {};
            Object.keys(first).forEach(k => {
                if (typeof first[k] !== 'string' || first[k].length < 100) {
                    clean[k] = first[k];
                } else {
                    clean[k] = first[k].slice(0, 30) + '...';
                }
            })
            console.log("Keys and values of first delivery boy object:", clean);
        } catch (e) {
            console.log("Error:", e);
        }
    });
}).on('error', (err) => {
    console.error("Error connecting to server:", err.message);
});
