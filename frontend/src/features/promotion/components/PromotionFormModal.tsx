import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage } from '@/api/axiosClient';
import { FormField } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { toast } from '@/stores/toastStore';
import type { Promotion } from '@/types';
import { promotionSchema, type PromotionForm } from '@/utils/validators';
import { usePromotionMutations } from '../hooks/usePromotions';

interface PromotionFormModalProps {
  open: boolean;
  promotion: Promotion | null;
  onClose: () => void;
}

const EMPTY: PromotionForm = { maKM: '', phanTramGiam: 10, ngayHetHan: '' };

export function PromotionFormModal({ open, promotion, onClose }: PromotionFormModalProps) {
  const { create, update } = usePromotionMutations();
  const isEdit = !!promotion;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PromotionForm>({ resolver: zodResolver(promotionSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (open) reset(promotion ?? EMPTY);
  }, [open, promotion, reset]);

  const onSubmit = async (values: PromotionForm) => {
    try {
      if (isEdit) {
        await update.mutateAsync(values);
        toast.success('Đã cập nhật mã khuyến mãi');
      } else {
        await create.mutateAsync(values);
        toast.success('Đã thêm mã khuyến mãi');
      }
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal open={open} title={isEdit ? `Sửa mã ${promotion.maKM}` : 'Thêm mã khuyến mãi'} onClose={onClose} size="sm">
      <form className="stack" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Mã khuyến mãi" htmlFor="maKM" error={errors.maKM}>
          <input id="maKM" className="input" disabled={isEdit} {...register('maKM')} />
        </FormField>
        <FormField label="Phần trăm giảm (%)" htmlFor="phanTramGiam" error={errors.phanTramGiam}>
          <input id="phanTramGiam" type="number" step="0.5" className="input" {...register('phanTramGiam')} />
        </FormField>
        <FormField label="Ngày hết hạn" htmlFor="ngayHetHan" error={errors.ngayHetHan}>
          <input id="ngayHetHan" type="date" className="input" {...register('ngayHetHan')} />
        </FormField>
        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
            Lưu
          </button>
        </div>
      </form>
    </Modal>
  );
}
