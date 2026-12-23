import React, { useState } from 'react';
import { X } from 'lucide-react';
import { itemInputSchema } from '../../models/schemas';
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductCategory,
  type ProductInput,
  type VisualKey,
} from '../../models/types';

const IMAGE_PRESETS: Array<{ label: string; url: string; visualKey: VisualKey }> = [
  { label: 'Hình PC Gaming', url: '/src/assets/images/hero_gaming_pc_setup_1797989908921.jpg', visualKey: 'pc' },
  { label: 'Hình VGA RTX', url: '/src/assets/images/product_rtx_gpu_1797989908861.jpg', visualKey: 'gpu' },
  { label: 'Hình CPU', url: '/src/assets/images/product_cpu_processor_1797989910323.jpg', visualKey: 'cpu' },
  { label: 'Hình Laptop Gaming', url: '/src/assets/images/product_gaming_laptop_1797989908601.jpg', visualKey: 'laptop' },
  { label: 'Hình Bàn phím cơ', url: '/src/assets/images/product_mechanical_keyboard_1797989907811.jpg', visualKey: 'keyboard' },
  { label: 'Hình Màn hình', url: '/src/assets/images/product_gaming_monitor_1797989909764.jpg', visualKey: 'monitor' },
  { label: 'Minh họa SVG Mainboard', url: '', visualKey: 'motherboard' },
  { label: 'Minh họa SVG RAM', url: '', visualKey: 'ram' },
  { label: 'Minh họa SVG SSD', url: '', visualKey: 'ssd' },
];

interface ItemFormModalProps {
  editingItem: Product | null;
  onClose: () => void;
  onSubmit: (data: ProductInput, editingId: string | null) => Promise<void>;
}

function parseSpecsText(text: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim().slice(0, 60);
    const val = line.slice(idx + 1).trim().slice(0, 200);
    if (key && val) result[key] = val;
  }
  return result;
}

export function ItemFormModal({ editingItem, onClose, onSubmit }: ItemFormModalProps) {
  const [sku, setSku] = useState(editingItem?.sku || '');
  const [title, setTitle] = useState(editingItem?.title || '');
  const [category, setCategory] = useState<ProductCategory>(editingItem?.category || 'VGA');
  const [brand, setBrand] = useState(editingItem?.brand || '');
  const [price, setPrice] = useState(String(editingItem?.price ?? 0));
  const [originalPrice, setOriginalPrice] = useState(String(editingItem?.originalPrice ?? 0));
  const [stock, setStock] = useState(String(editingItem?.stock ?? 10));
  const [warrantyMonths, setWarrantyMonths] = useState(String(editingItem?.warrantyMonths ?? 36));
  const [imageUrl, setImageUrl] = useState(
    editingItem?.imageUrl ?? '/src/assets/images/product_rtx_gpu_1797989908861.jpg'
  );
  const [visualKey, setVisualKey] = useState<VisualKey>(editingItem?.visualKey || 'gpu');
  const [shortSpecs, setShortSpecs] = useState(editingItem?.shortSpecs || '');
  const [description, setDescription] = useState(editingItem?.description || '');
  const [specsText, setSpecsText] = useState(
    editingItem
      ? Object.entries(editingItem.specs || {})
          .map(([k, v]) => `${k}: ${v}`)
          .join('\n')
      : 'Bảo hành: 36 tháng\nTình trạng: Mới 100% nguyên seal'
  );
  const [featured, setFeatured] = useState(editingItem?.featured ?? false);
  const [isPublished, setIsPublished] = useState(editingItem?.isPublished ?? true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = itemInputSchema.safeParse({
      sku: sku.trim().toUpperCase(),
      title: title.trim(),
      category,
      brand: brand.trim(),
      price: Number(price),
      originalPrice: Number(originalPrice),
      stock: Number(stock),
      warrantyMonths: Number(warrantyMonths),
      imageUrl: imageUrl.trim(),
      visualKey,
      shortSpecs: shortSpecs.trim(),
      description: description.trim(),
      specs: parseSpecsText(specsText),
      featured,
      isPublished,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Dữ liệu sản phẩm chưa hợp lệ.');
      return;
    }

    setSaving(true);
    try {
      await onSubmit(parsed.data, editingItem?.id ?? null);
      onClose();
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Lỗi lưu sản phẩm.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="fixed inset-0 bg-ink/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-lg shadow-2xl border border-line p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 className="font-display text-xl font-bold text-ink">
            {editingItem ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Đóng" className="p-1 text-ink-muted hover:text-ink cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-md">{errorMsg}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Mã SKU *</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="HPC-VGA-4090"
                className="w-full h-10 px-3 text-sm font-mono border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Thương hiệu *</label>
              <input
                type="text"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="ASUS, MSI, Intel..."
                className="w-full h-10 px-3 text-sm border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Tên sản phẩm (title) *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-line rounded-md focus:outline-none focus:border-brand"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Danh mục *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full h-10 px-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Giá bán (₫) *</label>
              <input
                type="number"
                min={0}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-10 px-3 text-sm tabular-nums border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Giá gốc (₫) *</label>
              <input
                type="number"
                min={0}
                required
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                className="w-full h-10 px-3 text-sm tabular-nums border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Tồn kho *</label>
              <input
                type="number"
                min={0}
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-10 px-3 text-sm tabular-nums border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Bảo hành (tháng)</label>
              <input
                type="number"
                min={0}
                value={warrantyMonths}
                onChange={(e) => setWarrantyMonths(e.target.value)}
                className="w-full h-10 px-3 text-sm tabular-nums border border-line rounded-md focus:outline-none focus:border-brand"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-ink">Hình ảnh mẫu</label>
              <select
                value={IMAGE_PRESETS.find((p) => p.url === imageUrl && p.visualKey === visualKey)?.label || ''}
                onChange={(e) => {
                  const preset = IMAGE_PRESETS.find((p) => p.label === e.target.value);
                  if (preset) {
                    setImageUrl(preset.url);
                    setVisualKey(preset.visualKey);
                  }
                }}
                className="w-full h-10 px-3 text-sm bg-white border border-line rounded-md focus:outline-none focus:border-brand"
              >
                <option value="">Tùy chỉnh URL</option>
                {IMAGE_PRESETS.map((p) => (
                  <option key={p.label} value={p.label}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Thông số tóm tắt</label>
            <input
              type="text"
              value={shortSpecs}
              onChange={(e) => setShortSpecs(e.target.value)}
              className="w-full h-10 px-3 text-sm border border-line rounded-md focus:outline-none focus:border-brand"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">Mô tả chi tiết</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-line rounded-md focus:outline-none focus:border-brand resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-ink">
              Bảng thông số (mỗi dòng <code>Tên: Giá trị</code>)
            </label>
            <textarea
              rows={3}
              value={specsText}
              onChange={(e) => setSpecsText(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono border border-line rounded-md focus:outline-none focus:border-brand resize-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-[#d91424]" />
              <span>Nổi bật trang chủ</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} className="accent-[#d91424]" />
              <span>Công khai (isPublished)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-line">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-ink bg-white border border-line hover:bg-surface rounded-md cursor-pointer">
              Hủy
            </button>
            <button type="submit" disabled={saving} className="px-5 py-2 text-sm font-semibold text-white bg-brand hover:bg-brand-hover disabled:opacity-50 rounded-md cursor-pointer">
              {saving ? 'Đang lưu...' : editingItem ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
