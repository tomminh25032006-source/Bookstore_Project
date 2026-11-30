import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { FormField } from '@/components/ui/FormField';
import { PROVINCES } from '@/constants/provinces';
import type { AddressForm } from '@/utils/validators';

interface AddressFieldsProps {
  register: UseFormRegister<AddressForm>;
  errors: FieldErrors<AddressForm>;
  idPrefix: string;
}

/** Các ô nhập địa chỉ – dùng chung cho sổ địa chỉ và trang đặt hàng. */
export function AddressFields({ register, errors, idPrefix }: AddressFieldsProps) {
  const id = (name: string) => `${idPrefix}-${name}`;
  return (
    <div className="form-grid">
      <FormField label="Họ tên người nhận" htmlFor={id('name')} error={errors.tenNguoiNhan}>
        <input id={id('name')} className="input" autoComplete="name" {...register('tenNguoiNhan')} />
      </FormField>
      <FormField label="Số điện thoại" htmlFor={id('phone')} error={errors.soDienThoai}>
        <input id={id('phone')} className="input" inputMode="tel" autoComplete="tel" {...register('soDienThoai')} />
      </FormField>
      <FormField label="Tỉnh / Thành phố" htmlFor={id('province')} error={errors.tinhThanh}>
        <select id={id('province')} className="select" {...register('tinhThanh')}>
          <option value="">– Chọn tỉnh / thành phố –</option>
          {PROVINCES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </FormField>
      <FormField label="Phường / Xã" htmlFor={id('ward')} error={errors.phuongXa}>
        <input id={id('ward')} className="input" placeholder="VD: Phường Chợ Quán" {...register('phuongXa')} />
      </FormField>
      <div style={{ gridColumn: '1 / -1' }}>
        <FormField label="Số nhà, tên đường" htmlFor={id('street')} error={errors.diaChiCuThe}>
          <input id={id('street')} className="input" placeholder="VD: 273 An Dương Vương" {...register('diaChiCuThe')} />
        </FormField>
      </div>
    </div>
  );
}
