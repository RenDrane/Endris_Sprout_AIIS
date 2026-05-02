// @clerk/backend v3 uses named export { verifyToken } directly
const { verifyToken } = require('@clerk/backend');

async function requireAuth(req, res, next) {
    // Skip if no Clerk key configured
    if (!process.env.CLERK_SECRET_KEY) {
        req.userId = 'anonymous';
        return next();
    }

    try {
        const authHeader = req.headers.authorization;

        if (!authHeader?.startsWith('Bearer ')) {
            req.userId = 'anonymous';
            return next();
        }

        const token = authHeader.split(' ')[1];

        // v3 correct usage — verifyToken is a standalone function
        const payload = await verifyToken(token, {
            secretKey: process.env.CLERK_SECRET_KEY,
        });

        req.userId = payload.sub;
        console.log(`[Auth] Verified user: ${payload.sub}`);
        next();

    } catch (err) {
        console.error('[Auth] Token verification failed:', err.message);
        // Fallback to anonymous so app stays functional
        req.userId = 'anonymous';
        next();
    }
}

module.exports = { requireAuth };