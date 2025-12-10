import React from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../auth/authProvider';

export default function LoginForm() {
  const { loginMutation } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: { email: 'student@example.com', password: '123456' },
  });

  const onSubmit = (values) => {
    loginMutation.mutate(values);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="fade">
      <label className="label">
        Email
        <input
          type="email"
          placeholder="you@example.com"
          {...register('email', {
            required: 'Email là bắt buộc',
            pattern: { value: /.+@.+/, message: 'Email không hợp lệ' },
          })}
        />
        {errors.email ? <p className="error">{errors.email.message}</p> : null}
      </label>

      <label className="label">
        Password
        <input
          type="password"
          placeholder="••••••••"
          {...register('password', {
            required: 'Mật khẩu là bắt buộc',
            minLength: { value: 6, message: 'Tối thiểu 6 ký tự' },
          })}
        />
        {errors.password ? <p className="error">{errors.password.message}</p> : null}
      </label>

      {loginMutation.isError ? (
        <p className="error">{loginMutation.error?.response?.data?.message || 'Đăng nhập thất bại'}</p>
      ) : null}

      <button type="submit" disabled={loginMutation.isLoading}>
        {loginMutation.isLoading ? 'Đang đăng nhập...' : 'Login'}
      </button>
    </form>
  );
}
