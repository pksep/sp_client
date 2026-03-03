type featureFlagsType = {
  flags: {
    saveToExcel: boolean;
  };
};

export const useFeatureFlags = (): featureFlagsType => {
  const flags = {
    saveToExcel: false
  };
  return { flags };
};
