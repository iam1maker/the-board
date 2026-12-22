import { cache } from "react";
import { auth } from "@clerk/nextjs";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { getBoardLabels } from "@/lib/board-data";
import { CARD_DETAIL_INCLUDE } from "@/lib/card-queries";

/**
 * Full card detail scoped to the org. Memoized per request so the ownership
 * check and the response share one query instead of running findUnique twice.
 */
const getCardDetail = cache((cardId: string, orgId: string) =>
    db.card.findUnique({
        where: {
            id: cardId,
            list: { board: { orgId } },
        },
        include: CARD_DETAIL_INCLUDE,
    }),
);

/**
 * 获取卡片详情：标签、清单，以及所在看板的标签和列表（用于标签选择和移动卡片）。
 */
export async function GET(
    req: Request,
    { params }: { params: { cardId: string } },
) {
    try {
        const { userId, orgId } = auth();
        if (!userId || !orgId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const card = await getCardDetail(params.cardId, orgId);
        if (!card) {
            return new NextResponse("Not found", { status: 404 });
        }

        // Old boards get their default labels on first card open; fetch the
        // labels after ensuring them so this response already carries them.
        const boardId = card.list.board.id;
        const labels = await getBoardLabels(boardId);

        return NextResponse.json({
            ...card,
            list: {
                ...card.list,
                board: { ...card.list.board, labels },
            },
        });
    } catch (error) {
        console.error("[CARD_GET]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
