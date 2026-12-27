import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import GoogleButton from './GoogleButton';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState('email');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async event => {
    event.preventDefault();
    setError('');

    if (step === 'email') {
      setStep('password');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const returnToEmail = () => {
    setError('');
    setPassword('');
    setStep('email');
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="login-heading">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>Chat Clone</span>
        </div>
        <h1 id="login-heading">{step === 'email' ? 'Welcome back' : 'Enter your password'}</h1>
        <p className="auth-subtitle">
          {step === 'email' ? 'Log in to your account' : 'Continue to your account'}
        </p>

        {error && <div className="auth-error" role="alert">{error}</div>}

        {step === 'password' && (
          <div className="auth-email-summary">
            <span>{email}</span>
            <button type="button" onClick={returnToEmail}>Change</button>
          </div>
        )}

        <form key={step} className="auth-form" onSubmit={submit}>
          {step === 'email' ? (
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
                autoFocus
                required
              />
            </div>
          ) : (
            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="password-field">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(value => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          <button className="auth-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : step === 'email' ? 'Continue' : 'Sign in'}
          </button>
        </form>

        {step === 'email' ? (
          <>
            <div className="auth-divider"><span>OR</span></div>
            <GoogleButton onError={setError} />
          </>
        ) : (
          <button className="auth-back" type="button" onClick={returnToEmail}>
            <ArrowLeft size={16} />
            Back
          </button>
        )}

        <p className="auth-switch">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>
      </section>
    </main>
  );
}
