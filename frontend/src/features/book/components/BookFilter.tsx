import { useEffect, useState, type FormEvent } from 'react';
import type { BookFilter as Filter } from '@/types';
import { useCategories } from '../hooks/useBooks';

export const SORT_OPTIONS = [
  { value: 'maSach,asc', label: 'Mới nhập' },
  { value: 'giaBia,asc', label: 'Giá tăng dần' },
  { value: 'giaBia,desc', label: 'Giá giảm dần' },
  { value: 'tenSach,asc', label: 'Tên A → Z' },
];

interface BookFilterProps {
  value: Filter;
  onChange: (next: Filter) => void;
}

/** Bộ lọc tra cứu sách: từ khóa (tên/mã/tác giả), thể loại, khoảng giá [min, max], còn hàng, sắp xếp. */
export function BookFilter({ value, onChange }: BookFilterProps) {
  const { data: categories = [] } = useCategories();
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState('');

  useEffect(() => setDraft(value), [value]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (draft.minPrice != null && draft.maxPrice != null && draft.minPrice > draft.maxPrice) {
      setError('Giá thấp nhất phải nhỏ hơn hoặc bằng giá cao nhất');
      return;
    }
    setError('');
    onChange({ ...draft, page: 0 });
  };

  const toNumber = (v: string) => (v === '' ? undefined : Number(v));

  return (
    <form className="card filter-panel sticky-panel" onSubmit={submit} aria-label="Bộ lọc sách">
      <h2>Bộ lọc</h2>
      <div className="field">
        <label className="field__label" htmlFor="f-keyword">
          Tên, mã sách hoặc tác giả
        </label>
        <input
          id="f-keyword"
          className="input"
          placeholder="VD: Nhà Giả Kim, S002"
          value={draft.keyword ?? ''}
          onChange={(e) => setDraft({ ...draft, keyword: e.target.value })}
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="f-category">
          Thể loại
        </label>
        <select
          id="f-category"
          className="select"
          value={draft.theLoai ?? ''}
          onChange={(e) => setDraft({ ...draft, theLoai: e.target.value || undefined })}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <span className="field__label">Khoảng giá (VNĐ)</span>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <input
            className="input"
            type="number"
            min={0}
            step={10000}
            placeholder="Từ"
            aria-label="Giá thấp nhất"
            value={draft.minPrice ?? ''}
            onChange={(e) => setDraft({ ...draft, minPrice: toNumber(e.target.value) })}
          />
          <span className="muted">–</span>
          <input
            className="input"
            type="number"
            min={0}
            step={10000}
            placeholder="Đến"
            aria-label="Giá cao nhất"
            value={draft.maxPrice ?? ''}
            onChange={(e) => setDraft({ ...draft, maxPrice: toNumber(e.target.value) })}
          />
        </div>
        {error && <span className="field__error">{error}</span>}
      </div>
      <div className="field">
        <label className="field__label" htmlFor="f-sort">
          Sắp xếp
        </label>
        <select
          id="f-sort"
          className="select"
          value={draft.sort ?? SORT_OPTIONS[0].value}
          onChange={(e) => setDraft({ ...draft, sort: e.target.value })}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
      <label className="checkbox">
        <input
          type="checkbox"
          checked={!!draft.conHang}
          onChange={(e) => setDraft({ ...draft, conHang: e.target.checked || undefined })}
        />
        Chỉ hiện sách còn hàng
      </label>
      <div className="row">
        <button type="submit" className="btn btn--primary" style={{ flex: 1 }}>
          Áp dụng
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => onChange({ page: 0 })}>
          Xóa lọc
        </button>
      </div>
    </form>
  );
}
