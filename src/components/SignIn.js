import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './css/SignForm.module.css';

function SignIn({ setIsLoggedIn, setUser }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.user) {
        setError(data.error || data.message || 'We couldn’t sign you in. Check your details and try again.');
        return;
      }

      setUser(data.user);
      setIsLoggedIn(true);
      navigate('/');
    } catch (err) {
      console.error('Login error:', err);
      setError('Unable to connect right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.authPage}>
      <section className={styles.authLayout} aria-labelledby="signin-title">
        <div className={styles.welcomePanel}>
          <span className={styles.eyebrow}>DARAZCLONE ACCOUNT</span>
          <h1>Good to see you again.</h1>
          <p>Sign in to pick up where you left off and find something you’ll love.</p>
          <div className={styles.welcomeNote}>
            <span className={styles.noteIcon} aria-hidden="true">✦</span>
            <span>Great finds, all in one place.</span>
          </div>
        </div>

        <div className={styles.formCard}>
          <div className={styles.formHeading}>
            <span className={styles.formKicker}>WELCOME BACK</span>
            <h2 id="signin-title">Sign in</h2>
            <p>Enter your account details to continue.</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label htmlFor="signin-email">Email address</label>
              <input
                id="signin-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="signin-password">Password</label>
              <input
                id="signin-password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            {error && <p className={styles.error} role="alert">{error}</p>}

            <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className={styles.formFooter}>
            New to DarazClone? <Link to="/signup">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default SignIn;
