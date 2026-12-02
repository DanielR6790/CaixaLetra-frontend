import { DndContext, PointerSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, rectSortingStrategy, useSortable, arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableCard({ item, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id });
  return <div
    className="sortable-item"
    ref={setNodeRef}
    {...attributes}
    {...listeners}
    style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
  >
    {children()}
  </div>;
}

export default function SortableContentList({ items, onReorder, renderItem, disabled = false, strategy = 'vertical' }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return;
    const next = arrayMove(items, items.findIndex((item) => item.id === active.id), items.findIndex((item) => item.id === over.id));
    onReorder(next);
  };
  if (disabled) return items.map((item) => <div key={item.id}>{renderItem(item)}</div>);
  return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
    <SortableContext items={items.map((item) => item.id)} strategy={strategy === 'grid' ? rectSortingStrategy : verticalListSortingStrategy}>
      {items.map((item) => <SortableCard key={item.id} item={item}>{() => renderItem(item)}</SortableCard>)}
    </SortableContext>
  </DndContext>;
}
