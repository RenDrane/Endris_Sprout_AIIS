import { useAuth, RedirectToSignIn } from '@clerk/clerk-react';
import LoadingSpinner from './LoadingSpinner';

// Wraps any route that requires authentication
// Redirects to Clerk's sign-in page if not logged in
export default function ProtectedRoute({ children }) {
    const { isLoaded, isSignedIn } = useAuth();

    // Clerk is still initializing — show spinner
    if (!isLoaded) {
        return (
            <div className="min-h-screen flex items-center justify-center
                      bg-green-50">
                <div className="text-center">
                    <LoadingSpinner size="lg" />
                    <p className="text-green-600 mt-4 font-medium">Loading Sprout...</p>
                </div>
            </div>
        );
    }

    // Not signed in — redirect to Clerk hosted sign-in page
    if (!isSignedIn) {
        return <RedirectToSignIn />;
    }

    // Signed in — render the protected page
    return children;
}