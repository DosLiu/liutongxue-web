import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { EmailLoginModalProps } from './EmailLoginModal';
import './DeferredEmailLogin.css';

type LoginForm = typeof import('./EmailLoginModal').default;

function LoginLoading({ onClose, onReady }: { onClose: () => void; onReady: (form: LoginForm) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    const el = dialog.current;
    el?.showModal?.();
    return () => el?.close?.();
  }, []);

  useEffect(() => {
    if (failed) return;
    let cancelled = false;
    void import('./EmailLoginModal').then(
      module => { if (!cancelled) onReady(module.default); },
      () => { if (!cancelled) setFailed(true); }
    );
    return () => { cancelled = true; };
  }, [failed, onReady]);

  return (
    <dialog ref={dialog} className="login-loading" aria-label="邮箱登录" onCancel={onClose}>
      <span role="status">{failed ? '登录窗口加载失败' : '正在加载登录窗口…'}</span>
      {failed && <button type="button" onClick={() => setFailed(false)}>重试</button>}
      <button type="button" onClick={onClose}>取消</button>
    </dialog>
  );
}

// 首次打开时再请求表单和样式。之后保留表单实例，关闭重开仍能延续验证码倒计时。
export default function DeferredEmailLogin(props: EmailLoginModalProps) {
  const [Form, setForm] = useState<LoginForm | null>(null);
  const handleReady = useCallback((form: LoginForm) => setForm(() => form), []);
  if (Form) return <Form {...props} />;
  if (!props.open) return null;
  return <LoginLoading onClose={props.onClose} onReady={handleReady} />;
}
