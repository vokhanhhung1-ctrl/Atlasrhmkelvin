import React from 'react';
import {
  Crop,
  Grid,
  Pipette,
  Plus,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { AnatomyLabel, ImageTransform } from '../types/anatomy';
import { clampTransform, DEFAULT_RAW_TRANSFORM } from '../utils/canvasProcessor';

export type EditTab = 'labels' | 'image';

interface EditSidebarProps {
  activeTab: EditTab;
  onChangeTab: (tab: EditTab) => void;
  selectedLabel: AnatomyLabel | null;
  transform: ImageTransform;
  defaultCleanTransform: ImageTransform;
  showCropGrid: boolean;
  onToggleCropGrid: () => void;
  isEyedropperActive: boolean;
  onToggleEyedropper: () => void;
  isAddMode: boolean;
  onToggleAddMode: () => void;
  onUpdateLabel: (labelId: string, patch: Partial<AnatomyLabel>) => void;
  onApplyColorToGroup: (group: string, color: string) => void;
  onDeleteLabel: (labelId: string) => void;
  onResetLessonLabels: () => void;
  onChangeTransform: (next: ImageTransform) => void;
  onSaveChanges: () => void;
  onCloseEditMode: () => void;
  hasUnsavedIndicator: boolean;
}

const NETTER_QUICK_SWATCHES = [
  { name: 'Giấy trắng Netter', color: '#eef1f4' },
  { name: 'Trắng sáng', color: '#f8fafc' },
  { name: 'Xương trán (Xanh)', color: '#92abbc' },
  { name: 'Xương sàng (Xám)', color: '#a1a1a3' },
  { name: 'Xương bướm (Vàng)', color: '#c4a96b' },
  { name: 'Xương thái dương (Hồng)', color: '#be948e' },
  { name: 'Xương đỉnh (Ô liu)', color: '#b2b5aa' },
  { name: 'Xương chẩm (Tím)', color: '#9f8ea6' },
];

export const EditSidebar: React.FC<EditSidebarProps> = ({
  activeTab,
  onChangeTab,
  selectedLabel,
  transform,
  defaultCleanTransform,
  showCropGrid,
  onToggleCropGrid,
  isEyedropperActive,
  onToggleEyedropper,
  isAddMode,
  onToggleAddMode,
  onUpdateLabel,
  onApplyColorToGroup,
  onDeleteLabel,
  onResetLessonLabels,
  onChangeTransform,
  onSaveChanges,
  onCloseEditMode,
  hasUnsavedIndicator,
}) => {
  const updateTransformField = (key: keyof ImageTransform, value: number) => {
    onChangeTransform(clampTransform({ ...transform, [key]: value }));
  };

  return (
    <aside className="w-full lg:w-80 xl:w-88 shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col max-h-[44vh] lg:max-h-none lg:h-full z-30">
      {/* Header & Tabs */}
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg flex-1">
          <button
            type="button"
            onClick={() => onChangeTab('labels')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'labels'
                ? 'bg-white text-sky-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            Tọa độ & Nhãn
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('image')}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'image'
                ? 'bg-white text-sky-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Crop className="w-3.5 h-3.5" />
            Cắt & Chỉnh ảnh
          </button>
        </div>

        <button
          type="button"
          onClick={onCloseEditMode}
          aria-label="Thoát chế độ chỉnh sửa"
          className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Inspector Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'labels' ? (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleAddMode}
                className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
                  isAddMode
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-sky-700 border-sky-200 hover:bg-sky-50'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                {isAddMode ? 'Đang chọn vị trí...' : '+ Thêm ô mới'}
              </button>

              <button
                type="button"
                onClick={onResetLessonLabels}
                title="Khôi phục tọa độ nhãn mặc định của bài này"
                className="px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Mặc định
              </button>
            </div>

            {!selectedLabel ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed space-y-1.5">
                <p className="font-semibold text-slate-800">
                  Chọn một ô trên ảnh để chỉnh sửa
                </p>
                <p>
                  • Kéo trực tiếp khung để dịch chuyển vị trí khít từng milimet.
                </p>
                <p>
                  • Kéo 8 điểm viền quanh khung đang chọn để thay đổi kích thước.
                </p>
                <p>
                  • Dùng nút <strong>+ Thêm ô mới</strong> rồi nhấp vào ảnh để gắn thêm chú thích.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="edit-label-answer"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Đáp án chuẩn (tiếng Việt)
                  </label>
                  <input
                    id="edit-label-answer"
                    type="text"
                    value={selectedLabel.answer}
                    onChange={(e) =>
                      onUpdateLabel(selectedLabel.id, { answer: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-label-accepted"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Đáp án chấp nhận thêm (mỗi dòng 1 phương án)
                  </label>
                  <textarea
                    id="edit-label-accepted"
                    rows={2}
                    value={(selectedLabel.acceptedAnswers ?? []).join('\n')}
                    onChange={(e) =>
                      onUpdateLabel(selectedLabel.id, {
                        acceptedAnswers: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Ví dụ: Lỗ trên ổ mắt"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(selectedLabel.isBoldGroup)}
                    onChange={(e) =>
                      onUpdateLabel(selectedLabel.id, { isBoldGroup: e.target.checked })
                    }
                    className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                  />
                  <span>Đây là tên nhóm xương in đậm (tùy chọn ẩn/hiện)</span>
                </label>

                {/* Color & Eyedropper */}
                <div className="pt-2 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      Màu nền khung che chữ
                    </span>
                    <button
                      type="button"
                      onClick={onToggleEyedropper}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors ${
                        isEyedropperActive
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Pipette className="w-3.5 h-3.5" />
                      {isEyedropperActive ? 'Đang hút màu...' : 'Hút màu từ ảnh'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Chọn màu nền khung che"
                      value={selectedLabel.bgColor}
                      onChange={(e) =>
                        onUpdateLabel(selectedLabel.id, { bgColor: e.target.value })
                      }
                      className="w-9 h-8 rounded border border-slate-300 cursor-pointer p-0.5 bg-white"
                    />
                    <input
                      type="text"
                      aria-label="Mã màu hex"
                      value={selectedLabel.bgColor}
                      onChange={(e) =>
                        onUpdateLabel(selectedLabel.id, { bgColor: e.target.value })
                      }
                      className="w-24 px-2 py-1.5 font-mono-nums text-xs border border-slate-300 rounded-md"
                    />
                    {selectedLabel.group && (
                      <button
                        type="button"
                        onClick={() =>
                          onApplyColorToGroup(selectedLabel.group!, selectedLabel.bgColor)
                        }
                        className="flex-1 px-2 py-1.5 text-[11px] font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-md transition-colors truncate"
                        title={`Áp dụng màu này cho tất cả nhãn thuộc nhóm ${selectedLabel.group}`}
                      >
                        Dùng cho nhóm
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-8 gap-1.5">
                    {NETTER_QUICK_SWATCHES.map((swatch) => (
                      <button
                        key={swatch.color}
                        type="button"
                        title={swatch.name}
                        aria-label={`Chọn màu ${swatch.name}`}
                        onClick={() =>
                          onUpdateLabel(selectedLabel.id, { bgColor: swatch.color })
                        }
                        style={{ backgroundColor: swatch.color }}
                        className={`h-6 rounded border transition-transform hover:scale-105 ${
                          selectedLabel.bgColor.toLowerCase() === swatch.color.toLowerCase()
                            ? 'border-sky-600 ring-2 ring-sky-500/40'
                            : 'border-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Coordinates % fine tuning */}
                <div className="pt-2 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Tọa độ tương đối (%)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        ['x', 'Trái (X%)'],
                        ['y', 'Trên (Y%)'],
                        ['width', 'Rộng (%)'],
                        ['height', 'Cao (%)'],
                      ] as const
                    ).map(([field, caption]) => (
                      <label key={field} className="block">
                        <span className="text-[11px] text-slate-500">{caption}</span>
                        <input
                          type="number"
                          step="0.2"
                          value={selectedLabel[field]}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value);
                            if (!Number.isNaN(v)) {
                              onUpdateLabel(selectedLabel.id, { [field]: v });
                            }
                          }}
                          className="mt-0.5 w-full px-2 py-1 font-mono-nums text-xs border border-slate-300 rounded-md"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Text alignment */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs font-semibold text-slate-700">Căn chữ</span>
                  <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                    {(
                      [
                        ['left', 'Trái'],
                        ['center', 'Giữa'],
                        ['right', 'Phải'],
                      ] as const
                    ).map(([align, text]) => (
                      <button
                        key={align}
                        type="button"
                        onClick={() => onUpdateLabel(selectedLabel.id, { align })}
                        className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                          (selectedLabel.align ?? 'left') === align
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onDeleteLabel(selectedLabel.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa ô nhãn này
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* IMAGE CROP, DESKEW & AUTO CLEAN TAB */
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-sky-50/80 border border-sky-200 text-xs text-sky-900">
              <span>Kéo 4 cạnh/góc khung xanh trên ảnh để cắt viền sách.</span>
              <button
                type="button"
                onClick={onToggleCropGrid}
                aria-pressed={showCropGrid}
                className={`shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold border ${
                  showCropGrid
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                <Grid className="w-3 h-3" />
                Lưới
              </button>
            </div>

            {/* Deskew Rotation Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-rotation" className="font-semibold text-slate-700">
                  Xoay chỉnh thẳng (Deskew)
                </label>
                <span className="font-mono-nums font-semibold text-sky-700">
                  {transform.rotation > 0 ? `+${transform.rotation.toFixed(1)}°` : `${transform.rotation.toFixed(1)}°`}
                </span>
              </div>
              <input
                id="slider-rotation"
                type="range"
                min={-10}
                max={10}
                step={0.1}
                value={transform.rotation}
                onChange={(e) =>
                  updateTransformField('rotation', parseFloat(e.target.value))
                }
                className="w-full accent-sky-600"
              />
              <div className="flex justify-between font-mono-nums text-[10px] text-slate-400">
                <span>-10°</span>
                <span>0°</span>
                <span>+10°</span>
              </div>
            </div>

            {/* Auto Clean Paper */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-clean" className="font-semibold text-slate-700 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                  Làm sạch nền giấy (Auto Clean)
                </label>
                <span className="font-mono-nums font-semibold text-slate-800">
                  {transform.paperClean}%
                </span>
              </div>
              <input
                id="slider-clean"
                type="range"
                min={0}
                max={100}
                step={1}
                value={transform.paperClean}
                onChange={(e) =>
                  updateTransformField('paperClean', parseInt(e.target.value, 10))
                }
                className="w-full accent-sky-600"
              />
              <p className="text-[11px] text-slate-500">
                Khử bóng xám & lóa đèn nền giấy mà vẫn giữ nguyên màu xương và nét dây đen.
              </p>
            </div>

            {/* Brightness */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-brightness" className="font-semibold text-slate-700">
                  Độ sáng (Brightness)
                </label>
                <span className="font-mono-nums font-semibold text-slate-800">
                  {transform.brightness}%
                </span>
              </div>
              <input
                id="slider-brightness"
                type="range"
                min={60}
                max={150}
                step={1}
                value={transform.brightness}
                onChange={(e) =>
                  updateTransformField('brightness', parseInt(e.target.value, 10))
                }
                className="w-full accent-sky-600"
              />
            </div>

            {/* Contrast */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-contrast" className="font-semibold text-slate-700">
                  Tương phản (Contrast)
                </label>
                <span className="font-mono-nums font-semibold text-slate-800">
                  {transform.contrast}%
                </span>
              </div>
              <input
                id="slider-contrast"
                type="range"
                min={60}
                max={160}
                step={1}
                value={transform.contrast}
                onChange={(e) =>
                  updateTransformField('contrast', parseInt(e.target.value, 10))
                }
                className="w-full accent-sky-600"
              />
            </div>

            {/* Numeric Crop Edges */}
            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-700 mb-2">
                Cắt viền 4 cạnh (%)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['cropTop', 'Mép trên (%)'],
                    ['cropBottom', 'Mép dưới (%)'],
                    ['cropLeft', 'Mép trái (%)'],
                    ['cropRight', 'Mép phải (%)'],
                  ] as const
                ).map(([field, labelText]) => (
                  <label key={field} className="block">
                    <span className="text-[11px] text-slate-500">{labelText}</span>
                    <input
                      type="number"
                      min={0}
                      max={45}
                      step={0.5}
                      value={transform[field]}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        if (!Number.isNaN(v)) updateTransformField(field, v);
                      }}
                      className="mt-0.5 w-full px-2 py-1 font-mono-nums text-xs border border-slate-300 rounded-md"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onChangeTransform({ ...defaultCleanTransform })}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Tự động căn thẳng & làm sạch chuẩn
              </button>
              <button
                type="button"
                onClick={() => onChangeTransform({ ...DEFAULT_RAW_TRANSFORM })}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Khôi phục ảnh gốc (chưa cắt)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Footer Save CTA */}
      <div className="p-3.5 border-t border-slate-200 bg-slate-50 flex items-center gap-2">
        <button
          type="button"
          onClick={onSaveChanges}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg transition-colors shadow-sm"
        >
          <Save className="w-4 h-4" />
          {hasUnsavedIndicator ? 'Lưu thay đổi' : 'Đã lưu thay đổi'}
        </button>
      </div>
    </aside>
  );
};
