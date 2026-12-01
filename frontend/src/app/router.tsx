import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { RequireRole } from '@/components/common/RequireRole';
import { Spinner } from '@/components/ui/Feedback';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout, type NavItem } from '@/layouts/DashboardLayout';
import { ShopLayout } from '@/layouts/ShopLayout';
import AdminLoginPage from '@/pages/auth/AdminLoginPage';
import LoginPage from '@/pages/auth/LoginPage';
import RegisterPage from '@/pages/auth/RegisterPage';
import { ForbiddenPage, NotFoundPage } from '@/pages/errors/ErrorPages';
import BookDetailPage from '@/pages/shop/BookDetailPage';
import BookListPage from '@/pages/shop/BookListPage';
import CartPage from '@/pages/shop/CartPage';
import CheckoutPage from '@/pages/shop/CheckoutPage';
import HomePage from '@/pages/shop/HomePage';
import MyOrderDetailPage from '@/pages/shop/MyOrderDetailPage';
import MyOrderInvoicePage from '@/pages/shop/MyOrderInvoicePage';
import MyOrdersPage from '@/pages/shop/MyOrdersPage';
import AccountPage from '@/pages/shop/AccountPage';

// Khu vực Nhân viên / Admin tải khi cần để trang cửa hàng nhẹ hơn
const DashboardPage = lazy(() => import('@/pages/staff/DashboardPage'));
const BookManagePage = lazy(() => import('@/pages/staff/BookManagePage'));
const OrderManagePage = lazy(() => import('@/pages/staff/OrderManagePage'));
const OrderDetailPage = lazy(() => import('@/pages/staff/OrderDetailPage'));
const InvoiceListPage = lazy(() => import('@/pages/staff/InvoiceListPage'));
const CreateInvoicePage = lazy(() => import('@/pages/staff/CreateInvoicePage'));
const InvoiceDetailPage = lazy(() => import('@/pages/staff/InvoiceDetailPage'));
const PromotionManagePage = lazy(() => import('@/pages/staff/PromotionManagePage'));
const ReportPage = lazy(() => import('@/pages/staff/ReportPage'));
const UserManagePage = lazy(() => import('@/pages/admin/UserManagePage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AuditLogPage = lazy(() => import('@/pages/admin/AuditLogPage'));
const ProfileSettingsPage = lazy(() => import('@/pages/account/ProfileSettingsPage'));

const lazyPage = (node: ReactNode) => <Suspense fallback={<Spinner />}>{node}</Suspense>;

const STAFF_MENU: NavItem[] = [
  { to: '/staff/dashboard', label: 'Tổng quan', icon: 'home' },
  { to: '/staff/orders', label: 'Đơn hàng', icon: 'package' },
  { to: '/staff/invoices', label: 'Hóa đơn', icon: 'receipt' },
  { to: '/staff/books', label: 'Quản lý sách', icon: 'book' },
  { to: '/staff/promotions', label: 'Khuyến mãi', icon: 'tag' },
  { to: '/staff/reports', label: 'Thống kê', icon: 'chart' },
];

const ADMIN_MENU: NavItem[] = [
  { to: '/admin/dashboard', label: 'Tổng quan', icon: 'home' },
  { to: '/admin/users', label: 'Tài khoản & phân quyền', icon: 'users' },
  { to: '/admin/logs', label: 'Nhật ký hệ thống', icon: 'receipt' },
];

export const router = createBrowserRouter([
  // ---------- Cửa hàng (Người mua hàng / khách vãng lai) ----------
  {
    path: '/',
    element: <ShopLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'books', element: <BookListPage /> },
      { path: 'books/:maSach', element: <BookDetailPage /> },
      { path: 'cart', element: <CartPage /> },
      {
        path: 'checkout',
        element: (
          <RequireRole roles={['CUSTOMER']}>
            <CheckoutPage />
          </RequireRole>
        ),
      },
      {
        path: 'my-orders',
        element: (
          <RequireRole roles={['CUSTOMER']}>
            <MyOrdersPage />
          </RequireRole>
        ),
      },
      {
        path: 'my-orders/:maDon',
        element: (
          <RequireRole roles={['CUSTOMER']}>
            <MyOrderDetailPage />
          </RequireRole>
        ),
      },
      {
        path: 'my-orders/:maDon/invoice',
        element: (
          <RequireRole roles={['CUSTOMER']}>
            <MyOrderInvoicePage />
          </RequireRole>
        ),
      },
      {
        path: 'account',
        element: (
          <RequireRole roles={['CUSTOMER']}>
            <AccountPage />
          </RequireRole>
        ),
      },
    ],
  },

  // ---------- Đăng nhập ----------
  {
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'admin/login', element: <AdminLoginPage /> },
    ],
  },

  // ---------- Nhân viên bán hàng ----------
  {
    path: '/staff',
    element: (
      <RequireRole roles={['STAFF']}>
        <DashboardLayout variant="staff" items={STAFF_MENU} loginPath="/login" />
      </RequireRole>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: lazyPage(<DashboardPage />) },
      { path: 'orders', element: lazyPage(<OrderManagePage />) },
      { path: 'orders/:maDon', element: lazyPage(<OrderDetailPage />) },
      { path: 'invoices', element: lazyPage(<InvoiceListPage />) },
      { path: 'invoices/new', element: lazyPage(<CreateInvoicePage />) },
      { path: 'invoices/:maHoaDon', element: lazyPage(<InvoiceDetailPage />) },
      { path: 'books', element: lazyPage(<BookManagePage />) },
      { path: 'promotions', element: lazyPage(<PromotionManagePage />) },
      { path: 'reports', element: lazyPage(<ReportPage />) },
      { path: 'profile', element: lazyPage(<ProfileSettingsPage />) },
    ],
  },

  // ---------- Admin (giao diện tách biệt) ----------
  {
    path: '/admin',
    element: (
      <RequireRole roles={['ADMIN']} loginPath="/admin/login">
        <DashboardLayout variant="admin" items={ADMIN_MENU} loginPath="/admin/login" />
      </RequireRole>
    ),
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: lazyPage(<AdminDashboardPage />) },
      { path: 'users', element: lazyPage(<UserManagePage />) },
      { path: 'logs', element: lazyPage(<AuditLogPage />) },
      { path: 'profile', element: lazyPage(<ProfileSettingsPage />) },
    ],
  },

  { path: '/403', element: <ForbiddenPage /> },
  { path: '*', element: <NotFoundPage /> },
]);
