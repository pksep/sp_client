import { defineStore } from 'pinia';
import useManualModeBlocksApi, {
  type ManualModeBlock,
  type ManualModeBlockPayload,
  type ManualModeConfiguration,
  type ManualModeConfigurationPayload,
  type ManualModeControlStyle,
  type ManualModeControlStylePayload
} from '@/api/manual-mode-blocks';
import { useAuthStore } from '@/stores/auth';

interface ManualModeBlocksState {
  _blocks: ManualModeBlock[];
  _configurations: ManualModeConfiguration[];
  _selectedConfigurationId: number | null;
  _controlStyles: ManualModeControlStyle[];
  _isLoading: boolean;
}

const MANUAL_MODE_CONFIGURATION_STORAGE_KEY =
  'manual-mode-selected-configuration-id-v1';

const getConfigurationStorageKey = (): string => {
  const authStore = useAuthStore();
  const userId = authStore.getAuth?.id;

  return `${MANUAL_MODE_CONFIGURATION_STORAGE_KEY}:${userId ?? 'anonymous'}`;
};

export const useManualModeBlocksStore = defineStore('manualModeBlocks', {
  state: (): ManualModeBlocksState => ({
    _blocks: [],
    _configurations: [],
    _selectedConfigurationId: null,
    _controlStyles: [],
    _isLoading: false
  }),

  getters: {
    allBlocks: state => state._blocks,
    configurations: state => state._configurations,
    configurationOptions: state =>
      state._configurations.map(configuration => ({
        key: String(configuration.id),
        value: configuration.name
      })),
    selectedConfigurationId: state => state._selectedConfigurationId,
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
    setConfigurations(configurations: ManualModeConfiguration[]): void {
      this._configurations = configurations
        .map(configuration => ({ ...configuration }))
        .sort((a, b) => a.name.localeCompare(b.name, 'ru') || a.id - b.id);
    },

    selectConfiguration(configurationId: number): boolean {
      const exists = this._configurations.some(
        configuration => configuration.id === configurationId
      );

      if (!exists) return false;

      this._selectedConfigurationId = configurationId;
      localStorage.setItem(
        getConfigurationStorageKey(),
        String(configurationId)
      );

      return true;
    },

    restoreSelectedConfiguration(): number | null {
      const storageKey = getConfigurationStorageKey();
      const storedId = Number(localStorage.getItem(storageKey));
      const storedExists = this._configurations.some(
        configuration => configuration.id === storedId
      );
      const defaultConfigurationId = this._configurations.reduce<number | null>(
        (lowestId, configuration) =>
          lowestId === null || configuration.id < lowestId
            ? configuration.id
            : lowestId,
        null
      );
      const selectedId = storedExists ? storedId : defaultConfigurationId;

      if (selectedId === null) {
        this._selectedConfigurationId = null;
        localStorage.removeItem(storageKey);
        return null;
      }

      this.selectConfiguration(selectedId);
      return selectedId;
    },

    async fetchConfigurations(): Promise<ManualModeConfiguration[]> {
      const api = useManualModeBlocksApi();
      const configurations = await api.fetchConfigurations();

      this.setConfigurations(configurations);
      this.restoreSelectedConfiguration();

      return configurations;
    },

    async createConfiguration(
      payload: ManualModeConfigurationPayload
    ): Promise<ManualModeConfiguration> {
      const api = useManualModeBlocksApi();
      const configuration = await api.createConfiguration(payload);

      this.setConfigurations([...this._configurations, configuration]);

      return configuration;
    },

    async deleteConfiguration(id: number): Promise<void> {
      const api = useManualModeBlocksApi();

      await api.deleteConfiguration(id);
      this.setConfigurations(
        this._configurations.filter(configuration => configuration.id !== id)
      );

      if (this._selectedConfigurationId === id) {
        this.restoreSelectedConfiguration();
      }
    },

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

    async fetchBlocks(
      configurationId = this._selectedConfigurationId
    ): Promise<ManualModeBlock[]> {
      const api = useManualModeBlocksApi();
      this._isLoading = true;

      try {
        const blocks = await api.fetchBlocks(configurationId ?? undefined);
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
      const block = await api.createBlock({
        ...payload,
        configurationId:
          payload.configurationId ?? this._selectedConfigurationId ?? undefined
      });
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
