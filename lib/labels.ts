import { cache } from "react";
import { db } from "@/lib/db";
import { DEFAULT_LABEL_COLORS } from "@/constants/labels";

/**
 * Give a board Trello's default unnamed color labels if it has none yet.
 * Memoized per request so repeated calls don't re-run the label count.
 */
export const ensureDefaultLabels = cache(async (boardId: string) => {
    const count = await db.label.count({ where: { boardId } });
    if (count > 0) {
        return;
    }
    await db.label.createMany({
        data: DEFAULT_LABEL_COLORS.map((color) => ({ boardId, color })),
    });
});
