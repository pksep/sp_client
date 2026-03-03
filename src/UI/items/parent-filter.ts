import { ActionEntityTypes } from '@pksep/zod-shared';
import { EntityMap, EntriesEntityType } from '../interfaces/parent-filter';

export const parentTableBodyLabel = 'parentFilter.table.rowTitle';

const cleanKey = (key: string): ActionEntityTypes => {
  const parts = key.split('.');
  return parts[parts.length - 1] as ActionEntityTypes;
};

const customCompare = (
  keyA: ActionEntityTypes,
  keyB: ActionEntityTypes
): number => {
  const order = [
    ActionEntityTypes.product,
    ActionEntityTypes.cbed,
    ActionEntityTypes.detal
  ];

  const indexA = order.indexOf(keyA);
  const indexB = order.indexOf(keyB);

  if (indexA !== -1 && indexB !== -1) {
    return indexA - indexB;
  }

  if (indexA !== -1) return -1;
  if (indexB !== -1) return 1;

  return keyA.localeCompare(keyB);
};

export const useParentTableItems = ({
  entities
}: {
  entities: Array<EntriesEntityType>;
}): EntityMap => {
  const entityMap = new Map();

  entities.forEach(entity => {
    const key = `${parentTableBodyLabel}.${entity.type}`;

    if (entityMap.has(key)) {
      const existingEntities = entityMap.get(key).entities;

      const existsWithSameId = existingEntities.some(e => e.id === entity.id);

      if (!existsWithSameId) {
        entityMap.set(key, {
          entities: [...existingEntities, entity]
        });
      }
    } else {
      entityMap.set(key, {
        entities: [entity]
      });
    }
  });

  const entries = Array.from(entityMap.entries());

  const sortedEntries = entries.sort(([keyA], [keyB]) =>
    customCompare(cleanKey(keyA), cleanKey(keyB))
  );

  return new Map(sortedEntries);
};

export const isEntityMapEmpty = (entityMap: EntityMap): boolean => {
  if (!(entityMap instanceof Map)) return true;

  if (entityMap.size === 0) return true;

  for (const { entities } of entityMap.values()) {
    if (Array.isArray(entities) && entities.length > 0) {
      return false;
    }
  }

  return true;
};
