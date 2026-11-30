import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getErrorMessage } from '@/api/axiosClient';
import { PageHeader } from '@/components/common/PageHeader';
import { Spinner } from '@/components/ui/Feedback';
import { Icon } from '@/components/ui/Icon';
import { BookCover } from '@/features/book/components/BookCover';
import { useCreateOrder } from '@/features/order/hooks/useOrders';
import { AddressFields } from '@/features/profile/components/AddressFields';
import { useAddresses } from '@/features/profile/hooks/useProfile';
import { useValidatePromotion } from '@/features/promotion/hooks/usePromotions';
import { useAuthStore } from '@/stores/authStore';
import { cartSubtotal, useCartStore } from '@/stores/cartStore';
import { toast } from '@/stores/toastStore';
import type { PaymentMethod, Promotion } from '@/types';
import { formatCurrency, formatDate } from '@/utils/format';
import { calcDiscount, calcTotal } from '@/utils/pricing';
import { addressSchema, type AddressForm } from '@/utils/validators';

const NEW_ADDRESS = '__new__';

const PAYMENT_OPTIONS: { value: PaymentMethod; title: string; text: string }[] = [
  {
    value: 'COD',
    title: 'Thanh toán khi nhận hàng (COD)',
    text: 'Trả tiền mặt cho nhân viên giao hàng khi nhận sách.',
  },
  {
    value: 'BANK_TRANSFER',
    title: 'Chuyển khoản ngân hàng',
    text: 'Quét mã QR ngay sau khi đặt. Đơn được duyệt khi nhà sách nhận được tiền.',
  },
];

export default function CheckoutPage() {
  const { items, clear } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const validate = useValidatePromotion();
  const createOrder = useCreateOrder();
  const { data: addresses, isLoading: loadingAddresses } = useAddresses();

  const [selected, setSelected] = useState<string>('');
  const [saveAddress, setSaveAddress] = useState(true);
  const [payment, setPayment] = useState<PaymentMethod>('COD');
  const [note, setNote] = useState('');
  const [code, setCode] = useState('');
  const [promotion, setPromotion] = useState<Promotion | null>(null);
  const [promoError, setPromoError] = useState('');
  const [orderError, setOrderError] = useState('');

  const addressForm = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      tenNguoiNhan: user?.hoTen ?? '',
      soDienThoai: user?.soDienThoai ?? '',
      diaChiCuThe: '',
      phuongXa: '',
      tinhThanh: '',
    },
  });

  // Chọn sẵn địa chỉ mặc định; chưa có địa chỉ nào thì mở form nhập mới
  useEffect(() => {
    if (!addresses || selected) return;
    setSelected(addresses.find((a) => a.macDinh)?.maDC ?? addresses[0]?.maDC ?? NEW_ADDRESS);
  }, [addresses, selected]);

  if (items.length === 0 && !createOrder.isSuccess) return <Navigate to="/cart" replace />;

  const subtotal = cartSubtotal(items);
  const percent = promotion?.phanTramGiam;
  const total = calcTotal(subtotal, percent);
  const isNewAddress = selected === NEW_ADDRESS;

  const applyCode = async () => {
    setPromoError('');
    if (!code.trim()) return;
    try {
      setPromotion(await validate.mutateAsync(code.trim()));
    } catch (e) {
      setPromotion(null);
      setPromoError(getErrorMessage(e));
    }
  };

  const placeOrder = async () => {
    setOrderError('');
    if (!selected) {
      setOrderError('Vui lòng chọn địa chỉ giao hàng');
      return;
    }
    if (isNewAddress && !(await addressForm.trigger())) {
      setOrderError('Vui lòng điền đầy đủ địa chỉ giao hàng');
      return;
    }
    try {
      const order = await createOrder.mutateAsync({
        items: items.map((i) => ({ maSach: i.book.maSach, soLuong: i.soLuong })),
        maKM: promotion?.maKM,
        maDC: isNewAddress ? undefined : selected,
        giaoHang: isNewAddress ? addressForm.getValues() : undefined,
        luuDiaChi: isNewAddress ? saveAddress : undefined,
        ghiChu: note.trim() || undefined,
        phuongThucTT: payment,
      });
      clear();
      toast.success(`Đặt hàng thành công! Mã đơn ${order.maDon}`);
      navigate(`/my-orders/${order.maDon}`, { replace: true });
    } catch (e) {
      setOrderError(getErrorMessage(e));
    }
  };

  return (
    <>
      <PageHeader title="Thanh toán" subtitle="Chọn địa chỉ giao hàng và phương thức thanh toán" />
      <div className="layout-aside">
        <div className="stack">
          {/* 1. Địa chỉ giao hàng */}
          <section className="card">
            <h2 className="checkout-step">
              <span>1</span> Địa chỉ giao hàng
            </h2>
            {loadingAddresses ? (
              <Spinner />
            ) : (
              <div className="option-list">
                {!!addresses?.length && (
                  <div className="option-list scroll-list">
                    {addresses.map((a) => (
                      <label key={a.maDC} className={`option ${selected === a.maDC ? 'option--active' : ''}`}>
                        <input
                          type="radio"
                          name="address"
                          checked={selected === a.maDC}
                          onChange={() => setSelected(a.maDC)}
                        />
                        <div>
                          <div className="row" style={{ gap: 8 }}>
                            <strong>{a.tenNguoiNhan}</strong>
                            <span className="muted">· {a.soDienThoai}</span>
                            {a.macDinh && <span className="badge badge--success">Mặc định</span>}
                          </div>
                          <span className="muted small">{a.diaChiDayDu}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
                <label className={`option ${isNewAddress ? 'option--active' : ''}`}>
                  <input type="radio" name="address" checked={isNewAddress} onChange={() => setSelected(NEW_ADDRESS)} />
                  <div>
                    <strong>{addresses?.length ? 'Giao đến địa chỉ khác' : 'Nhập địa chỉ giao hàng'}</strong>
                  </div>
                </label>
                {isNewAddress && (
                  <div className="option-detail">
                    <AddressFields register={addressForm.register} errors={addressForm.formState.errors} idPrefix="ship" />
                    <label className="checkbox" style={{ marginTop: 12 }}>
                      <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />
                      Lưu địa chỉ này vào sổ địa chỉ
                    </label>
                  </div>
                )}
              </div>
            )}
            <Link to="/account?tab=addresses" className="link small" style={{ marginTop: 12 }}>
              Quản lý sổ địa chỉ
            </Link>
          </section>

          {/* 2. Phương thức thanh toán */}
          <section className="card">
            <h2 className="checkout-step">
              <span>2</span> Phương thức thanh toán
            </h2>
            <div className="option-list">
              {PAYMENT_OPTIONS.map((o) => (
                <label key={o.value} className={`option ${payment === o.value ? 'option--active' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={payment === o.value}
                    onChange={() => setPayment(o.value)}
                  />
                  <Icon name={o.value === 'COD' ? 'truck' : 'wallet'} size={22} />
                  <div>
                    <strong>{o.title}</strong>
                    <div className="muted small">{o.text}</div>
                  </div>
                </label>
              ))}
            </div>
          </section>

          {/* 3. Sách & ghi chú */}
          <section className="card">
            <h2 className="checkout-step">
              <span>3</span> Kiểm tra đơn hàng
            </h2>
            <div className="checkout-items">
              {items.map(({ book, soLuong }) => (
                <div key={book.maSach} className="cell-book">
                  <BookCover book={book} size="sm" />
                  <div style={{ flex: 1 }}>
                    <div>{book.tenSach}</div>
                    <div className="cell-book__meta">
                      {formatCurrency(book.giaBia)} × {soLuong}
                    </div>
                  </div>
                  <strong className="nowrap">{formatCurrency(book.giaBia * soLuong)}</strong>
                </div>
              ))}
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label className="field__label" htmlFor="note">
                Ghi chú cho nhà sách (không bắt buộc)
              </label>
              <textarea
                id="note"
                className="input textarea"
                maxLength={255}
                placeholder="VD: Giao giờ hành chính, gọi trước khi giao…"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
            <Link to="/cart" className="link small" style={{ marginTop: 12 }}>
              <Icon name="arrowLeft" size={14} /> Sửa giỏ hàng
            </Link>
          </section>
        </div>

        <aside className="card stack sticky-panel">
          <h2>Tóm tắt đơn hàng</h2>
          <div className="field">
            <label className="field__label" htmlFor="promo">
              Mã khuyến mãi
            </label>
            <div className="row" style={{ flexWrap: 'nowrap' }}>
              <input
                id="promo"
                className="input"
                placeholder="VD: KM10"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <button type="button" className="btn" onClick={applyCode} disabled={validate.isPending}>
                Áp dụng
              </button>
            </div>
            {promoError && <span className="field__error">{promoError}</span>}
            {promotion && (
              <span className="field__hint" style={{ color: 'var(--color-success)' }}>
                Mã {promotion.maKM} giảm {promotion.phanTramGiam}% (hạn {formatDate(promotion.ngayHetHan)}){' '}
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    setPromotion(null);
                    setCode('');
                  }}
                >
                  Bỏ mã
                </button>
              </span>
            )}
          </div>
          <div className="summary">
            <div className="summary__row">
              <span className="muted">Tạm tính ({items.reduce((s, i) => s + i.soLuong, 0)} cuốn)</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="summary__row">
              <span className="muted">Chiết khấu</span>
              <span>− {formatCurrency(calcDiscount(subtotal, percent))}</span>
            </div>
            <div className="summary__row">
              <span className="muted">Phí giao hàng</span>
              <span>Miễn phí</span>
            </div>
            <div className="summary__row summary__row--total">
              <span>Tổng thanh toán</span>
              <span className="price price--accent">{formatCurrency(total)}</span>
            </div>
          </div>
          {orderError && <div className="alert alert--error">{orderError}</div>}
          <button
            type="button"
            className="btn btn--primary btn--lg btn--block"
            onClick={placeOrder}
            disabled={createOrder.isPending}
          >
            {createOrder.isPending ? 'Đang gửi đơn…' : payment === 'BANK_TRANSFER' ? 'Đặt hàng & chuyển khoản' : 'Đặt hàng'}
          </button>
          <p className="muted small" style={{ margin: 0 }}>
            Đơn hàng ở trạng thái “Chờ duyệt” cho đến khi nhà sách kiểm tra tồn kho
            {payment === 'BANK_TRANSFER' ? ' và xác nhận đã nhận tiền.' : '.'}
          </p>
        </aside>
      </div>
    </>
  );
}
