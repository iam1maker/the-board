import { auth } from "@clerk/nextjs";

import { OrgControl } from "./_components/orgcontrol";

/** Small startCase stand-in: "my-org-2" -> "My Org 2" (lodash-free). */
const startCase = (value: string) =>
    value
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
        .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
        .replace(/([A-Za-z])([0-9])/g, "$1 $2")
        .replace(/([0-9])([A-Za-z])/g, "$1 $2")
        .replace(/[^A-Za-z0-9]+/g, " ")
        .split(" ")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

export async function generateMetadata() {
    const { orgSlug } = auth();
    return {
        title: startCase(orgSlug || "organization"),
    };
}

const OrganizationIdLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <>
            <OrgControl />
            {children}
        </>
    );
};

export default OrganizationIdLayout;
