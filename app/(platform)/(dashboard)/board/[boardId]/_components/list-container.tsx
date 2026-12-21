"use client";

import { BoardCard, ListWithCards } from "@/types";
import { ListForm } from "./list-form";
import { useEffect, useState } from "react";
import { ListItem } from "./list-item";
import { DragDropContext, Droppable, DropResult } from "@hello-pangea/dnd";
import { useAction } from "@/hooks/use-action";
import { updateListOrder } from "@/actions/update-list-order";
import { updateCardOrder } from "@/actions/update-card-order";
import { toast } from "sonner";

interface ListContainerProps {
    data: ListWithCards[];
    boardId: string;
}

/**
 * 重新排列数组中指定范围的元素。
 * @param list 被操作的数组。
 * @param startIndex 起始索引，表示需要重新排列的元素的起始位置。
 * @param endIndex 结束索引，表示需要重新排列的元素的结束位置。
 * @returns 返回重新排列后的数组。
 */
function reorder<T>(list: T[], startIndex: number, endIndex: number) {
    // 复制传入的数组，以避免修改原数组
    const result = Array.from(list);
    // 从起始索引处移除一个元素，并将其存储在removed中
    const [removed] = result.splice(startIndex, 1);
    // 将移除的元素插入到指定的新位置
    result.splice(endIndex, 0, removed);

    return result;
}

export const ListContainer = ({ data, boardId }: ListContainerProps) => {
    const [orderedData, setOrderedData] = useState(data);

    // 拖拽前的状态，保存失败时回滚到这里
    const rollbackTo = (snapshot: ListWithCards[], message: string) => {
        setOrderedData(snapshot);
        toast.error(message);
    };

    const { execute: executeUpdateListOrder } = useAction(updateListOrder, {
        onSuccess() {
            toast.success("List reordered");
        },
        onError(error) {
            // data 是这次渲染时服务端给的数据，也就是拖拽前的状态
            rollbackTo(data, error);
        },
    });

    const { execute: executeUpdateCardOrder } = useAction(updateCardOrder, {
        onSuccess() {
            toast.success("Card reordered");
        },
        onError(error) {
            rollbackTo(data, error);
        },
    });

    // 服务端重新取数后，用最新数据覆盖本地的乐观状态
    useEffect(() => {
        setOrderedData(data);
    }, [data]);

    const onDragEnd = (result: DropResult) => {
        const { destination, source, type } = result;

        if (!destination) {
            return;
        }

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        // 网络错误等异常不会走 onError，这里兜底回滚
        const snapshot = orderedData;
        const onThrow = (error: unknown) => {
            console.error("Failed to save drag result", error);
            rollbackTo(snapshot, "Failed to save, changes reverted");
        };

        if (type === "list") {
            const items = reorder(
                orderedData,
                source.index,
                destination.index
            ).map((item, index) => ({ ...item, order: index }));
            setOrderedData(items);

            executeUpdateListOrder({ items, boardId }).catch(onThrow);
            return;
        }

        if (type !== "card") {
            return;
        }

        const sourceList = orderedData.find(
            (list) => list.id === source.droppableId
        );
        const destList = orderedData.find(
            (list) => list.id === destination.droppableId
        );

        if (!sourceList || !destList) {
            return;
        }

        // 不修改原来的 state：每一层都复制出新对象
        const withOrder = (cards: BoardCard[], listId: string) =>
            cards.map((card, index) => ({ ...card, order: index, listId }));

        // Moving the card in the same list
        if (source.droppableId === destination.droppableId) {
            const reorderedCards = withOrder(
                reorder(sourceList.cards ?? [], source.index, destination.index),
                sourceList.id
            );

            setOrderedData(
                orderedData.map((list) =>
                    list.id === sourceList.id
                        ? { ...list, cards: reorderedCards }
                        : list
                )
            );

            executeUpdateCardOrder({ boardId, items: reorderedCards }).catch(
                onThrow
            );
            return;
        }

        // User moves the card to another list
        const sourceCards = [...(sourceList.cards ?? [])];
        const [movedCard] = sourceCards.splice(source.index, 1);
        const destCards = [...(destList.cards ?? [])];
        destCards.splice(destination.index, 0, movedCard);

        const newSourceCards = withOrder(sourceCards, sourceList.id);
        const newDestCards = withOrder(destCards, destList.id);

        setOrderedData(
            orderedData.map((list) => {
                if (list.id === sourceList.id) {
                    return { ...list, cards: newSourceCards };
                }
                if (list.id === destList.id) {
                    return { ...list, cards: newDestCards };
                }
                return list;
            })
        );

        // 两个列表的顺序都要保存，否则源列表会留下空号
        executeUpdateCardOrder({
            boardId,
            items: [...newSourceCards, ...newDestCards],
        }).catch(onThrow);
    };

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="lists" type="list" direction="horizontal">
                {(provided) => (
                    <ol
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className="flex gap-x-3 h-full"
                    >
                        {orderedData.map((list, index) => {
                            return (
                                <ListItem
                                    key={list.id}
                                    index={index}
                                    data={list}
                                />
                            );
                        })}
                        {provided.placeholder}
                        <ListForm />
                        <div className="flex-shrink-0 w-1" />
                    </ol>
                )}
            </Droppable>
        </DragDropContext>
    );
};
