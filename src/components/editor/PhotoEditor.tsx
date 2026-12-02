import React, { useState } from 'react';
import {
  Film,
  Image as ImageIcon,
  LayoutTemplate,
  Sliders,
  Sparkles,
  Type,
} from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { TEMPLATES } from '../../templates/templates';
import { RetroWindow } from '../ui/RetroWindow';
import { BackdropSelector } from './BackdropSelector';
import { FilterSelector } from './FilterSelector';
import { PhotoAdjustmentPanel } from './PhotoAdjustmentPanel';
import { PhotoStripPreview } from './PhotoStripPreview';
import { StickerPanel } from './StickerPanel';
import { TemplateSelector } from './TemplateSelector';
import { TextEditorPanel } from './TextEditorPanel';

type EditorTab =
  | 'template'
  | 'filter'
  | 'background'
  | 'stickers'
  | 'adjust'
  | 'text';

const TOOL_TABS: Array<{
  id: EditorTab;
  label: string;
  windowTitle: string;
  color: 'pink' | 'blue' | 'lavender' | 'yellow' | 'aqua';
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'template',
    label: 'Template',
    windowTitle: 'Template Explorer',
    color: 'pink',
    icon: LayoutTemplate,
  },
  {
    id: 'filter',
    label: 'Filters',
    windowTitle: 'Film Filters',
    color: 'lavender',
    icon: Film,
  },
  {
    id: 'background',
    label: 'Backdrop',
    windowTitle: 'Studio Backdrop',
    color: 'blue',
    icon: ImageIcon,
  },
  {
    id: 'stickers',
    label: 'Stickers',
    windowTitle: 'Stickers & Side Buddy',
    color: 'yellow',
    icon: Sparkles,
  },
  {
    id: 'adjust',
    label: 'Adjust',
    windowTitle: 'Photo Adjustments',
    color: 'aqua',
    icon: Sliders,
  },
  {
    id: 'text',
    label: 'Text',
    windowTitle: 'Text & Captions',
    color: 'pink',
    icon: Type,
  },
];

export const PhotoEditor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<EditorTab>('template');
  const selectedTemplate = useSessionStore((s) => s.selectedTemplate);
  const selectedFilter = useSessionStore((s) => s.selectedFilter);
  const shotCount = useSessionStore((s) => s.shotCount);
  const setStep = useSessionStore((s) => s.setStep);

  const activeMeta = TOOL_TABS.find((t) => t.id === activeTab) ?? TOOL_TABS[0];
  const tpl = TEMPLATES[selectedTemplate];

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Left Sidebar Tool Window */}
        <div className="space-y-3 lg:col-span-5">
          {/* Retro Software Tool Switcher */}
          <div
            className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 lg:grid-cols-3"
            role="tablist"
            aria-label="Photo editor tools"
          >
            {TOOL_TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`retro-btn flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] uppercase ${
                    active ? 'bg-digitalblue text-cloud' : 'bg-cloud text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <RetroWindow
            title={activeMeta.windowTitle}
            titleBarColor={activeMeta.color}
            statusBarText={`TOOL: ${activeMeta.label.toUpperCase()}`}
            bodyClassName="p-3.5 max-h-[580px] overflow-y-auto"
          >
            {activeTab === 'template' && <TemplateSelector />}
            {activeTab === 'filter' && <FilterSelector />}
            {activeTab === 'background' && <BackdropSelector />}
            {activeTab === 'stickers' && <StickerPanel />}
            {activeTab === 'adjust' && <PhotoAdjustmentPanel />}
            {activeTab === 'text' && <TextEditorPanel />}
          </RetroWindow>
        </div>

        {/* Right Primary Photo Strip Preview Area */}
        <div className="lg:col-span-7">
          <PhotoStripPreview />
        </div>
      </div>

      {/* Bottom Image Software Toolbar & Status Bar */}
      <div className="retro-window flex flex-wrap items-center justify-between gap-3 bg-babypink px-4 py-2.5 font-vt text-base text-ink">
        <div className="flex flex-wrap items-center gap-3">
          <span className="border border-ink bg-butter px-2 py-0.5 font-bold">
            TEMPLATE: {tpl.name.toUpperCase()}
          </span>
          <span className="border border-ink bg-cloud px-2 py-0.5">
            LUT: {selectedFilter.toUpperCase()}
          </span>
          <span className="border border-ink bg-cloud px-2 py-0.5">
            {tpl.dimensions[shotCount].width}×{tpl.dimensions[shotCount].height} PX
          </span>
        </div>

        <button
          type="button"
          onClick={() => setStep(3)}
          className="retro-btn retro-btn-primary px-4 py-1 text-xs uppercase"
        >
          Proceed to Export Dialog →
        </button>
      </div>
    </div>
  );
};
