<template>
  <div id="qr-table" class="qr-table" :data-testid="props.dataTestid">
    <template v-for="yIndex in props.items.length" :key="`${yIndex}-y`">
      <template v-for="xIndex in getXIndex(props.items)" :key="`${xIndex}-x`">
        <div
          v-show="xIndex !== 1"
          class="qr-table__block"
          :data-testid="`QRTableRack-QrTable-Row${yIndex}`"
        >
          <qrcode-vue
            data-testid="QRTableRack-Qrcode-Component"
            level="H"
            render-as="svg"
            :size="100"
            :value="`/cell/${props.rackRouterId}/${props.items.length - (yIndex - 1)}/${xIndex - 1}`"
          />
          <span
            class="qr-table__block__cells"
            data-testid="QRTableRack-Cell-Name"
          >
            {{ generateCellsNames(xIndex, yIndex) }}
          </span>
        </div>
      </template>
      <div class="qr-table__empty"></div>
    </template>
  </div>
</template>
<script setup lang="ts">
import { onMounted } from 'vue';
import print from 'print-js';
import QrcodeVue from 'qrcode.vue';
import type {
  IQRTableRackEmits,
  IQRTableRackProps
} from './interfaces/interfaces';

const props = withDefaults(defineProps<IQRTableRackProps>(), {
  dataTestid: 'QrTableRack',
  items: []
});

const emit = defineEmits<IQRTableRackEmits>();

const getXIndex = (arr: any[]): number => {
  return arr[0]?.cells?.length + 1;
};

const generateCellsNames = (xIndex: number, yIndex: number): string => {
  return `${
    props.rackRouterId >= 10 ? props.rackRouterId : `0${props.rackRouterId}`
  }-П${props.items.length - (yIndex - 1)}-${
    xIndex - 1 >= 10 ? xIndex - 1 : `0${xIndex - 1}`
  }`;
};

const generateQRTable = (): void => {
  print({
    printable: 'qr-table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: `Стеллаж - №${props.rackRouterId}`,
    font_size: '10pt',

    onLoadingEnd: () => {
      emit('close');
    }
  });
};

onMounted(() => {
  generateQRTable();
});
</script>
<style>
.qr-table {
  display: grid;
  max-width: 8.3in;
  grid-template-columns: repeat(auto-fill, minmax(1.2in, 1fr));
  place-content: center;
  & .qr-table__empty {
    grid-column: 1 / -1;
  }
}

.qr-table__block {
  display: grid;
  page-break-inside: avoid;
  break-inside: avoid;
  align-content: center;
  justify-items: center;
  row-gap: 10px;
  text-align: center;
  border: 1px solid #000;
  min-height: 253px;
  & svg {
    width: 100%;
  }
}
</style>
