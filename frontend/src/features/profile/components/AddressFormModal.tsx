import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage } from '@/api/axiosClient';
import { Modal } from '@/components/ui/Modal';
import { toast } from '@/stores/toastStore';
import type { Address } from '@/types';
import { addressSchema, type AddressForm } from '@/utils/validators';
import { useAddressMutations } from '../hooks/useProfile';
import { AddressFields } from './AddressFields';

interface AddressFormModalProps {
  open: boolean;
  address: Address | null; // null = thêm mới
  defaults?: Partial<AddressForm>;
  onClose: () => void;
}

const EMPTY: AddressForm = {
  tenNguoiNhan: '',
  soDienThoai: '',
  diaChiCuThe: '',
  phuongXa: '',
  tinhThanh: '',
  macDinh: false,
};

export function AddressFormModal({ open, address, defaults, onClose }: AddressFormModalProps) {
  const { create, update } = useAddressMutations();
  const isEdit = !!address;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressForm>({ resolver: zodResolver(addressSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(address ?? { ...EMPTY, ...defaults });
    // defaults chỉ dùng lúc mở form, không theo dõi thay đổi
  }, [open, address, reset]);

  const onSubmit = async (values: AddressForm) => {
    try {
      if (isEdit) {
        await update.mutateAsync({ maDC: address.maDC, data: values });
        toast.success('Đã cập nhật địa chỉ');
      } else {
        await create.mutateAsync(values);
        toast.success('Đã thêm địa chỉ mới');
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal open={open} title={isEdit ? 'Sửa địa chỉ' : 'Thêm địa chỉ giao hàng'} onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <AddressFields register={register} errors={errors} idPrefix="addr" />
        {!address?.macDinh && (
          <label className="checkbox" style={{ marginTop: 16 }}>
            <input type="checkbox" {...register('macDinh')} />
            Đặt làm địa chỉ mặc định
          </label>
        )}
        <div className="form-actions">
          <button type="button" className="btn" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            {isSubmitting ? 'Đang lưu…' : 'Lưu địa chỉ'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
