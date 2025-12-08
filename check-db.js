const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Testing database connection...');
    try {
        await prisma.$connect();
        console.log('✅ Connection successful!');

        // Try a simple query
        const count = await prisma.meeting.count();
        console.log(`Found ${count} meetings.`);

    } catch (e) {
        console.error('❌ Connection failed:');
        console.error(e.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
