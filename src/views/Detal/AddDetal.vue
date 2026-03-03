<template>
  <Creator
    :is="ActionEntityTypes.detal"
    v-model="state.entity"
    data-testid="AddDetal"
    route-name="detal-edit"
    title="Создать деталь"
    :action="ActionsEnum.create"
    :store="detalStore"
    :style="styleObject"
    @save="saveDetal"
  />
</template>
<script setup lang="ts">
import { onBeforeMount, reactive } from 'vue';
import { ActionsEnum } from '@/layouts/enums/enums';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { useDetalStore } from '@/stores/detal';
import { useRouter } from 'vue-router';
import Creator from '@/layouts/Creator.vue';

const detalStore = useDetalStore();
const router = useRouter();

const styleObject = {
  characteristics: {
    tdStyle: {
      name: ['left']
    }
  },
  parametrs: {
    tdStyle: {
      name: ['left']
    },
    thWidth: {
      name: 60,
      ez: 20,
      znach: 20
    }
  },
  characteristicsZag: {
    tdStyle: {
      name: ['left']
    },
    thWidth: {
      name: 50,
      ez: 15,
      znach: 25
    }
  }
};

const state = reactive({
  entity: {}
});

const saveDetal = async (
  formData: FormData,
  done: () => void
): Promise<void> => {
  const res = await detalStore.createNewDetal(formData);
  if (res) {
    done();
    setTimeout(() => {
      router.push({
        name: 'detal-edit',
        params: {
          copy: 'false',
          id: res.id
        }
      });
    }, 1000);
  } else {
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  }
};

onBeforeMount(() => {
  detalStore.addOneSelectDetal(null);
});
</script>
