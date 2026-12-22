import { Toaster } from "sonner";
import { ClerkProvider } from "@clerk/nextjs";

import { QueryProvider } from "@/components/providers/query-provider";
import { clerkAppearance } from "@/lib/clerk-appearance";

const PlatformLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <ClerkProvider appearance={clerkAppearance}>
            <QueryProvider>
                <Toaster position="bottom-right" closeButton />
                {children}
            </QueryProvider>
        </ClerkProvider>
    );
};

export default PlatformLayout;
