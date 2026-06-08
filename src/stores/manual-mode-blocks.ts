import { defineStore } from 'pinia';
import useManualModeBlocksApi, {
  type ManualModeBlock,
  type ManualModeBlockPayload
} from '@/api/manual-mode-blocks';

interface ManualModeBlocksState {
  _blocks: ManualModeBlock[];
  _isLoading: boolean;
}

export const useManualModeBlocksStore = defineStore('manualModeBlocks', {
  state: (): ManualModeBlocksState => ({
    _blocks: [],
    _isLoading: false
  }),

  getters: {
    allBlocks: state => state._blocks,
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
    }
  }
});
