import { defineStore } from 'pinia';
import useManualModeBlocksApi, {
  type ManualModeBlock,
  type ManualModeBlockPayload,
  type ManualModeControlStyle,
  type ManualModeControlStylePayload
} from '@/api/manual-mode-blocks';

interface ManualModeBlocksState {
  _blocks: ManualModeBlock[];
  _controlStyles: ManualModeControlStyle[];
  _isLoading: boolean;
}

export const useManualModeBlocksStore = defineStore('manualModeBlocks', {
  state: (): ManualModeBlocksState => ({
    _blocks: [],
    _controlStyles: [],
    _isLoading: false
  }),

  getters: {
    allBlocks: state => state._blocks,
    controlStyles: state => state._controlStyles,
    controlStyleMap: state =>
      state._controlStyles.reduce<Record<number, string>>(
        (stylesById, style) => {
          stylesById[style.id] = style.css;
          return stylesById;
        },
        {}
      ),
    isLoading: state => state._isLoading
  },

  actions: {
    setBlocks(blocks: ManualModeBlock[]): void {
      this._blocks = blocks.map(block => ({
        ...block,
        controls: block.controls.map(control => ({ ...control })),
        layout: block.layout ? { ...block.layout } : null
      }));
    },

    upsertBlock(block: ManualModeBlock): void {
      const normalizedBlock = {
        ...block,
        controls: block.controls.map(control => ({ ...control })),
        layout: block.layout ? { ...block.layout } : null
      };
      const index = this._blocks.findIndex(item => item.id === block.id);

      if (index === -1) {
        this._blocks.unshift(normalizedBlock);
        return;
      }

      this._blocks[index] = normalizedBlock;
    },

    removeBlock(id: number): void {
      this._blocks = this._blocks.filter(block => block.id !== id);
    },

    setControlStyles(styles: ManualModeControlStyle[]): void {
      this._controlStyles = styles.map(style => ({ ...style }));
    },

    upsertControlStyle(style: ManualModeControlStyle): void {
      const normalizedStyle = { ...style };
      const index = this._controlStyles.findIndex(item => item.id === style.id);

      if (index === -1) {
        this._controlStyles = [...this._controlStyles, normalizedStyle].sort(
          (a, b) => a.name.localeCompare(b.name, 'ru') || a.id - b.id
        );
        return;
      }

      this._controlStyles[index] = normalizedStyle;
      this._controlStyles = [...this._controlStyles].sort(
        (a, b) => a.name.localeCompare(b.name, 'ru') || a.id - b.id
      );
    },

    async fetchBlocks(): Promise<ManualModeBlock[]> {
      const api = useManualModeBlocksApi();
      this._isLoading = true;

      try {
        const blocks = await api.fetchBlocks();
        this.setBlocks(blocks);
        return blocks;
      } finally {
        this._isLoading = false;
      }
    },

    async createBlock(
      payload: ManualModeBlockPayload
    ): Promise<ManualModeBlock> {
      const api = useManualModeBlocksApi();
      const block = await api.createBlock(payload);
      this.upsertBlock(block);
      return block;
    },

    async updateBlock(
      id: number,
      payload: Partial<ManualModeBlockPayload>
    ): Promise<ManualModeBlock> {
      const api = useManualModeBlocksApi();
      const block = await api.updateBlock(id, payload);
      this.upsertBlock(block);
      return block;
    },

    async deleteBlock(id: number): Promise<void> {
      const api = useManualModeBlocksApi();
      await api.deleteBlock(id);
      this.removeBlock(id);
    },

    async fetchControlStyles(): Promise<ManualModeControlStyle[]> {
      const api = useManualModeBlocksApi();
      const styles = await api.fetchControlStyles();
      this.setControlStyles(styles);
      return styles;
    },

    async createControlStyle(
      payload: ManualModeControlStylePayload
    ): Promise<ManualModeControlStyle> {
      const api = useManualModeBlocksApi();
      const style = await api.createControlStyle(payload);
      this.upsertControlStyle(style);
      return style;
    },

    async updateControlStyle(
      id: number,
      payload: Partial<ManualModeControlStylePayload>
    ): Promise<ManualModeControlStyle> {
      const api = useManualModeBlocksApi();
      const style = await api.updateControlStyle(id, payload);
      this.upsertControlStyle(style);
      return style;
    }
  }
});
