import { reactive, watch } from 'vue';

export function useActiveElements(props: { status: string }) {
  const entity = reactive({
    id: null,
    status: props.status
  });

  watch(
    () => props.status,
    newStatus => {
      entity.status = newStatus;
    }
  );

  const activateElement = (id: number): string | undefined =>
    entity.id === id && entity.status ? entity.status : undefined;

  return { entity, activateElement };
}
