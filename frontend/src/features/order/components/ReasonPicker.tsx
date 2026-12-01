export const OTHER_REASON = '__other__';

/** Lý do cuối cùng gửi lên server: lý do có sẵn hoặc nội dung tự nhập khi chọn "Lý do khác…". */
export function reasonValue(choice: string, other: string): string {
  return choice === OTHER_REASON ? other.trim() : choice;
}

interface ReasonPickerProps {
  id: string;
  reasons: readonly string[];
  choice: string;
  other: string;
  onChoice: (value: string) => void;
  onOther: (value: string) => void;
}

/** Ô chọn lý do (hủy đơn, giao thất bại) – dùng chung cho nhân viên và người mua (QĐ-17). */
export function ReasonPicker({ id, reasons, choice, other, onChoice, onOther }: ReasonPickerProps) {
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="field">
        <label className="field__label" htmlFor={id}>
          Lý do <span style={{ color: 'var(--color-danger)' }}>*</span>
        </label>
        <select id={id} className="select" value={choice} onChange={(e) => onChoice(e.target.value)}>
          {reasons.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
          <option value={OTHER_REASON}>Lý do khác…</option>
        </select>
      </div>
      {choice === OTHER_REASON && (
        <input
          className="input"
          maxLength={200}
          placeholder="Nhập lý do"
          value={other}
          onChange={(e) => onOther(e.target.value)}
          aria-label="Lý do khác"
          autoFocus
        />
      )}
    </div>
  );
}
