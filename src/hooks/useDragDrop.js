import { useState } from "react";

export const useDragDrop = (onDropTask) => {
  const [draggedId, setDraggedId] = useState(null);

  return {
    draggedId,
    getDragProps: (taskId) => ({
      draggable: true,
      onDragStart: () => setDraggedId(taskId),
      onDragEnd: () => setDraggedId(null)
    }),
    getDropZoneProps: (status) => ({
      onDragOver: (event) => {
        event.preventDefault();
      },
      onDrop: (event) => {
        event.preventDefault();
        if (draggedId) {
          onDropTask(draggedId, status);
          setDraggedId(null);
        }
      }
    })
  };
};
