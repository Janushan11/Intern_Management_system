const mongoose = require('mongoose');

const connectDB = async () => {
    const primaryUri = process.env.MONGODB_URI;
    const directUri = process.env.MONGODB_DIRECT_URI;

    try {
        const conn = await mongoose.connect(primaryUri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        if (directUri && error.message.includes('querySrv ECONNREFUSED')) {
            try {
                const fallbackConn = await mongoose.connect(directUri);
                console.warn('MongoDB SRV lookup failed. Connected using replica-set fallback URI.');
                console.log(`MongoDB Connected: ${fallbackConn.connection.host}`);
                return;
            } catch (fallbackError) {
                console.error(`Error: ${fallbackError.message}`);
                process.exit(1);
            }
        }

        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
