import { createElement, useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Building, ClipboardList, Users, ChartColumn } from 'lucide-react';
import { loginUser, registerUser, resetPassword } from '../services/authService';
import { demoAccount } from '../services/demo';
import BrandMark from '../components/BrandMark';
import './auth.css';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { navigateLink } from '../seo/routes';

// NGO types list (no longer imported from api.js)
const NGO_TYPES = [
  "Relief NGO", "Health NGO", "Disaster Relief", "Education NGO",
  "Water & Sanitation", "Food Security", "Community Development", "Super Admin"
];

function Field({ name, label, icon, toggle, error, ...props }) {
  const visible = props.type === 'text';
  return <div className="auth-field">
    <label htmlFor={name}>{label}</label>
    <div className="auth-input">
      {icon}
      <input id={name} name={name} required aria-invalid={!!error} aria-describedby={error ? name + '-error' : undefined} {...props} />
      {toggle && <button type="button" aria-label={(visible ? 'Hide ' : 'Show ') + label.toLowerCase()}
        aria-pressed={visible} onClick={() => toggle(!visible)}>
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>}
    </div>
    {error && <div className="auth-error" id={name + '-error'} role="alert">{error}</div>}
  </div>;
}

// Map Firebase error codes to friendly messages
function friendlyError(code) {
  switch (code) {
    case "auth/not-configured":
      return "Account services aren’t configured in this build. Try Demo is available.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password. Please try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    default:
      return "Something went wrong. Please try again.";
  }
}

// ─── SIGN IN ─────────────────────────────────────────────────────────────────
function SignIn({ onLogin, onGoSignUp }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reset, setReset] = useState(false);
  const [sent, setSent] = useState(false);
  function switchMode(value) {
    setError('');
    setSent(false);
    setReset(value);
    setShowPwd(false);
  }

  async function requestReset(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await resetPassword(email.trim().toLowerCase());
      setSent(true);
    } catch (err) {
      if (err.code === 'auth/user-not-found') setSent(true);
      else setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await loginUser(email.trim().toLowerCase(), password);
      const user = result.user;

      // Fetch NGO profile from Firestore to get name/type
      const snap = await getDoc(doc(db, "ngos", user.email));
      const profile = snap.exists() ? snap.data() : {};

      // Get Firebase ID token so App.jsx can use it as backend bearer token
      const firebaseIdToken = await user.getIdToken();

      onLogin({
        email: user.email,
        name: profile.name || user.email,
        type: profile.type || "Relief NGO",
        firebaseIdToken,
      });
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  };

  return <main className="auth-shell auth-split">
    <section className="auth-brand">
      <BrandMark size={64} />
      <h1>Needlink <span>AI</span></h1>
      <p>Track community needs, coordinate volunteers and follow each request through to resolution.</p>
      <div className="auth-features">
        <span><ClipboardList />Reports</span>
        <span><Users />Volunteers</span>
        <span><ChartColumn />Impact</span>
      </div>
    </section>
    <section className="auth-pane">
      <div className="auth-content">
        <h2>{reset ? 'Reset password' : 'Welcome back'}</h2>
        <p>{reset ? 'Enter the email you use to sign in to Needlink.' : 'Sign in to your NGO dashboard.'}</p>
        {sent ? <p className="auth-success" role="status">If an account exists for this email, you’ll receive a password reset link. Check your inbox and spam folder.</p> :
          <form onSubmit={reset ? requestReset : handleLogin}>
            <Field name="email" label="Email address" icon={<Mail aria-hidden size={18} />} type="email" autoComplete="email" placeholder="you@ngo.org"
              value={email} onChange={e => setEmail(e.target.value)} />
            {!reset && <div>
              <Field name="password" label="Password" icon={<Lock aria-hidden size={18} />} type={showPwd ? 'text' : 'password'} toggle={setShowPwd}
                autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} />
              <button className="auth-link forgot" disabled={loading} type="button" onClick={() => switchMode(true)}>Forgot password?</button>
            </div>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-action" disabled={loading}>
              {loading ? (reset ? 'Sending…' : 'Signing in…') : (reset ? 'Send reset link' : 'Sign in')} <ArrowRight size={18} />
            </button>
          </form>}
        {reset ? <button type="button" className="auth-link" disabled={loading} onClick={() => switchMode(false)}>Back to sign in</button> : <>
          <button className="auth-action secondary" disabled={loading} onClick={() => onLogin(demoAccount())}>Try Demo</button>
          <p className="auth-note">No sign-up needed. Sample data resets on refresh.</p>
          <p className="auth-switch">Don’t have an account? <a href="/signup" onClick={e => navigateLink(e, onGoSignUp)}>Create one</a></p>
          <div className="demo-list">
            <h3>Sample workspaces</h3>
            {['Relief NGO', 'Health NGO', 'Disaster Relief'].map(type =>
              <button key={type} disabled={loading} onClick={() => onLogin(demoAccount(type))}>{type} <ArrowRight size={16} /></button>)}
          </div>
        </>}
      </div>
    </section>
  </main>;
}

function SignUp({ onSignedUp, onGoSignIn }) {
  const [form, setForm] = useState({ name: "", orgName: "", orgType: NGO_TYPES[0], email: "", password: "", confirm: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [showCfm, setShowCfm] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);



  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.orgName.trim()) e.orgName = "Organisation name is required";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Valid email is required";
    if (form.password.length < 6) e.password = "Password must be at least 6 characters";
    if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);
    try {
      // 1. Create Firebase Auth account
      const result = await registerUser(form.email.trim().toLowerCase(), form.password);
      const user = result.user;

      // 2. Save NGO profile to Firestore (no password stored)
      await setDoc(doc(db, "ngos", user.email), {
        name: form.orgName.trim(),
        type: form.orgType,
        ownerName: form.name.trim(),
        createdAt: new Date().toISOString(),
        stats: { totalNeeds: 0, volunteers: 0, resolved: 0, urgent: 0 },
        needs: [], volunteers: [], notifications: [], uploads: [],
        chartData: {
          categories: [], regions: [],
          trends: [{ month: "Oct", value: 0 }, { month: "Nov", value: 0 }, { month: "Dec", value: 0 }, { month: "Jan", value: 0 }, { month: "Feb", value: 0 }, { month: "Mar", value: 0 }],
          resolution: [],
        },
      });

      onSignedUp({ email: user.email, name: form.orgName.trim(), type: form.orgType, firebaseIdToken: await user.getIdToken() });
    } catch (err) {
      setErrors({ submit: friendlyError(err.code) });
    } finally {
      setLoading(false);
    }
  };

  const inp = (k) => ({
    value: form[k],
    onChange: e => { set(k, e.target.value); setErrors(err => ({ ...err, [k]: "" })); },
  });

  const field = (name, label, Icon, type, autoComplete, toggle) =>
    <Field icon={createElement(Icon, { "aria-hidden": true, size: 18 })} {...{ name, label, type, autoComplete, toggle }} {...inp(name)} error={errors[name]} />;
  const strength = [form.password.length >= 6, form.password.length >= 10, /[a-z]/.test(form.password) && /[A-Z]/.test(form.password), /[0-9]/.test(form.password) && /[^a-zA-Z0-9]/.test(form.password)].filter(Boolean).length;
  return <main className="auth-shell auth-register">
    <section className="auth-content">
      <header><BrandMark size={48} /><h1>Create your account</h1><p>Register your NGO on Needlink AI</p></header>
      <form onSubmit={handleSubmit}>
        <fieldset><legend>Your info</legend>
          {field('name', 'Full name', User, 'text', 'name')}
          {field('email', 'Email address', Mail, 'email', 'email')}
        </fieldset>
        <fieldset><legend>Organisation</legend>
          {field('orgName', 'Organisation name', Building, 'text', 'organization')}
          <div className="auth-field">
            <label htmlFor="orgType">Organisation type</label>
            <select id="orgType" {...inp('orgType')}>
              {NGO_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
        </fieldset>
        <fieldset><legend>Security</legend>
          {field('password', 'Password', Lock, showPwd ? 'text' : 'password', 'new-password', setShowPwd)}
          {field('confirm', 'Confirm password', Lock, showCfm ? 'text' : 'password', 'new-password', setShowCfm)}
        </fieldset>
        <p className="auth-hint">{form.password.length >= 6 ? <>Password strength <meter min="0" max="4" value={strength} /> {['Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength]}</> : 'Use at least 6 characters for your password.'}</p>
        <p>Review the <a href="/terms" target="_blank" rel="noopener">Terms of Service</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a> before creating your account.</p>
        {errors.submit && <p className="auth-error" role="alert">{errors.submit}</p>}
        <button className="auth-action" disabled={loading}>{loading ? 'Creating account…' : 'Create account'} <ArrowRight size={18} /></button>
      </form>
      <p className="auth-switch">Already have an account? <a href="/" onClick={e => navigateLink(e, onGoSignIn)}>Sign in</a></p>
    </section>
  </main>;
}

export default function Auth({ onLogin, mode = 'signin', onModeChange }) {
  const setMode = onModeChange;

  if (mode === 'signup') {
    return <SignUp onSignedUp={onLogin} onGoSignIn={() => setMode('signin')} />;
  }
  return <SignIn onLogin={onLogin} onGoSignUp={() => setMode('signup')} />;
}
