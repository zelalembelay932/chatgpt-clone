import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import GoogleButton from './GoogleButton';
import './Auth.css';

export default function Signup() {
  const [values, setValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState('email');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const update = event => {
    setValues(current => ({ ...current, [event.target.name]: event.target.value }));
  };

  const continueWithEmail = event => {
    event.preventDefault();
    setError('');
    setStep('details');
  };

  const returnToEmail = () => {
    setError('');
    setStep('email');
  };

  const submit = async event => {
    event.preventDefault();
    setError('');

    if (values.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (values.password.length > 128) {
      setError('Password must be 128 characters or fewer');
      return;
    }
    if (values.password !== values.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await register({
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
      });
      navigate('/', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="signup-heading">
        <div className="auth-brand">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span>Chat Clone</span>
        </div>
        <h1 id="signup-heading">
          {step === 'email' ? 'Create your account' : 'Add your details'}
        </h1>
        <p className="auth-subtitle">
          {step === 'email' ? 'Sign up to start chatting' : 'Almost there'}
        </p>

        {error && <div className="auth-error" role="alert">{error}</div>}

        {step === 'email' ? (
          <>
            <form key="email-step" className="auth-form" onSubmit={continueWithEmail}>
              <div className="auth-field">
                <label htmlFor="signup-email">Email address</label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={update}
                  placeholder="name@example.com"
                  autoComplete="email"
                  autoFocus
                  required
                />
              </div>
              <button className="auth-primary" type="submit">Continue</button>
            </form>
            <div className="auth-divider"><span>OR</span></div>
            <GoogleButton onError={setError} />
            <p className="auth-switch">
              Already have an account? <Link to="/login">Log in</Link>
            </p>
          </>
        ) : (
          <>
            <div className="auth-email-summary">
              <span>{values.email}</span>
              <button type="button" onClick={returnToEmail}>Change</button>
            </div>
            <form key="details-step" className="auth-form" onSubmit={submit}>
              <div className="name-grid">
                <div className="auth-field">
                  <label htmlFor="first-name">First name</label>
                  <input
                    id="first-name"
                    name="firstName"
                    value={values.firstName}
                    onChange={update}
                    placeholder="First name"
                    autoComplete="given-name"
                    maxLength={100}
                    autoFocus
                    required
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="last-name">Last name</label>
                  <input
                    id="last-name"
                    name="lastName"
                    value={values.lastName}
                    onChange={update}
                    placeholder="Last name"
                    autoComplete="family-name"
                    maxLength={100}
                    required
                  />
                </div>
              </div>
              <div className="auth-field">
                <label htmlFor="signup-password">Password</label>
                <div className="password-field">
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={values.password}
                    onChange={update}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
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
              <div className="auth-field">
                <label htmlFor="confirm-password">Confirm password</label>
                <input
                  id="confirm-password"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={values.confirmPassword}
                  onChange={update}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  maxLength={128}
                  required
                />
              </div>
              <button className="auth-primary" type="submit" disabled={loading}>
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>
            <button className="auth-back" type="button" onClick={returnToEmail}>
              <ArrowLeft size={16} />
              Back
            </button>
          </>
        )}
      </section>
    </main>
  );
}
