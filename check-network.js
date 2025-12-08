const net = require('net');
require('dotenv').config();

const urlStr = process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL_NON_POOLING;

if (!urlStr) {
    console.error('DATABASE_URL not found in env');
    process.exit(1);
}

try {
    // Handle typical prisma connection strings
    const url = new URL(urlStr);
    const host = url.hostname;
    const port = url.port || 5432;

    console.log(`Attempting TCP connection to host: ${host}, port: ${port}`);

    const socket = new net.Socket();
    socket.setTimeout(10000); // 10s timeout

    socket.connect(Number(port), host, () => {
        console.log('✅ Success: Can reach database server via TCP.');
        socket.destroy();
    });

    socket.on('error', (err) => {
        console.error('❌ Error: Could not reach database server.');
        console.error(`Reason: ${err.message}`);
        socket.destroy();
    });

    socket.on('timeout', () => {
        console.error('❌ Error: Connection timed out.');
        socket.destroy();
    });

} catch (e) {
    console.error('Failed to parse URL:', e.message);
}
