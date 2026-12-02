import { useSessionStore } from '../contexts/useSessionStore';

export function usePhotoEditor() {
  const selectedTemplate = useSessionStore((s) => s.selectedTemplate);
  const selectedFilter = useSessionStore((s) => s.selectedFilter);
  const adjustments = useSessionStore((s) => s.adjustments);
  const paperTone = useSessionStore((s) => s.paperTone);
  const backdrop = useSessionStore((s) => s.backdrop);
  const customBackdropUrl = useSessionStore((s) => s.customBackdropUrl);
  const stickers = useSessionStore((s) => s.stickers);
  const textLayers = useSessionStore((s) => s.textLayers);
  const customCaption = useSessionStore((s) => s.customCaption);
  const showDateStamp = useSessionStore((s) => s.showDateStamp);
  const dateFormat = useSessionStore((s) => s.dateFormat);
  const showStarDecorations = useSessionStore((s) => s.showStarDecorations);
  const showFrameDecorations = useSessionStore((s) => s.showFrameDecorations);
  const sideBuddy = useSessionStore((s) => s.sideBuddy);
  const customFrame = useSessionStore((s) => s.customFrame);

  const setTemplate = useSessionStore((s) => s.setTemplate);
  const setFilter = useSessionStore((s) => s.setFilter);
  const updateAdjustments = useSessionStore((s) => s.updateAdjustments);
  const resetAdjustments = useSessionStore((s) => s.resetAdjustments);
  const setPaperTone = useSessionStore((s) => s.setPaperTone);
  const setBackdrop = useSessionStore((s) => s.setBackdrop);
  const addSticker = useSessionStore((s) => s.addSticker);
  const updateSticker = useSessionStore((s) => s.updateSticker);
  const removeSticker = useSessionStore((s) => s.removeSticker);
  const addTextLayer = useSessionStore((s) => s.addTextLayer);
  const updateTextLayer = useSessionStore((s) => s.updateTextLayer);
  const removeTextLayer = useSessionStore((s) => s.removeTextLayer);
  const setCustomCaption = useSessionStore((s) => s.setCustomCaption);
  const setShowDateStamp = useSessionStore((s) => s.setShowDateStamp);
  const setDateFormat = useSessionStore((s) => s.setDateFormat);
  const setShowStarDecorations = useSessionStore((s) => s.setShowStarDecorations);
  const setShowFrameDecorations = useSessionStore((s) => s.setShowFrameDecorations);
  const updateSideBuddy = useSessionStore((s) => s.updateSideBuddy);
  const updateCustomFrame = useSessionStore((s) => s.updateCustomFrame);
  const updatePhotoCrop = useSessionStore((s) => s.updatePhotoCrop);

  return {
    selectedTemplate,
    selectedFilter,
    adjustments,
    paperTone,
    backdrop,
    customBackdropUrl,
    stickers,
    textLayers,
    customCaption,
    showDateStamp,
    dateFormat,
    showStarDecorations,
    showFrameDecorations,
    sideBuddy,
    customFrame,
    setTemplate,
    setFilter,
    updateAdjustments,
    resetAdjustments,
    setPaperTone,
    setBackdrop,
    addSticker,
    updateSticker,
    removeSticker,
    addTextLayer,
    updateTextLayer,
    removeTextLayer,
    setCustomCaption,
    setShowDateStamp,
    setDateFormat,
    setShowStarDecorations,
    setShowFrameDecorations,
    updateSideBuddy,
    updateCustomFrame,
    updatePhotoCrop,
  };
}
