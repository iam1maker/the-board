import { ModalProvider } from "@/components/providers/modal-provider";
import { Navbar } from "./_components/navbar";

const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div className="h-full">
            <Navbar />
            <ModalProvider />
            {children}
        </div>
    );
};

export default DashboardLayout;
