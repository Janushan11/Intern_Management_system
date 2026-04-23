const mongoose = require('mongoose');

const connectDB = async () => {
    const primaryUri = process.env.MONGODB_URI;
    const fallbackUri = process.env.MONGODB_FALLBACK_URI || process.env.MONGODB_DIRECT_URI;

    try {
        const conn = await mongoose.connect(primaryUri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.warn(`Primary MongoDB connection failed: ${error.message}`);
        if (fallbackUri) {
            try {
                const fallbackConn = await mongoose.connect(fallbackUri);
                console.warn('Connected using fallback MongoDB URI.');
                console.log(`MongoDB Connected: ${fallbackConn.connection.host}`);
                return;
            } catch (fallbackError) {
                console.error(`Fallback connection also failed: ${fallbackError.message}`);
                process.exit(1);
            }
        }
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
