import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './css/SignForm.module.css';

function SignUp() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const res = await fetch('/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || data.message || 'We couldn’t create your account. Please try again.');
        return;
      }

      setForm({ name: '', email: '', password: '' });
      setIsRegistered(true);
    } catch (err) {
      console.error('Signup error:', err);
      setError('Unable to connect right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className={styles.authPage}>
      <section className={styles.authLayout} aria-labelledby="signup-title">
        <div className={styles.welcomePanel}>
          <span className={styles.eyebrow}>A BETTER WAY TO SHOP</span>
          <h1>Your next favorite thing is waiting.</h1>
          <p>Create an account and make every find feel a little more personal.</p>
          <div className={styles.welcomeNote}>
            <span className={styles.noteIcon} aria-hidden="true">✦</span>
            <span>It only takes a moment to get started.</span>
          </div>
        </div>

        <div className={styles.formCard}>
          <div className={styles.formHeading}>
            <span className={styles.formKicker}>JOIN DARAZCLONE</span>
            <h2 id="signup-title">Create your account</h2>
            <p>Fill in your details to get started.</p>
          </div>

          {isRegistered ? (
            <div className={styles.success} role="status">
              <strong>Your account is ready.</strong>
              <span>Sign in to start exploring.</span>
              <Link to="/signin">Go to sign in <span aria-hidden="true">→</span></Link>
            </div>
          ) : (
            <form className={styles.form} onSubmit={handleSubmit}>
              <div className={styles.field}>
                <label htmlFor="signup-name">Full name</label>
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="signup-email">Email address</label>
                <input
                  id="signup-email"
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
                <label htmlFor="signup-password">Password</label>
                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && <p className={styles.error} role="alert">{error}</p>}

              <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                {isSubmitting ? 'Creating account…' : 'Create account'}
                {!isSubmitting && <span aria-hidden="true">→</span>}
              </button>
            </form>
          )}

          <p className={styles.formFooter}>
            Already have an account? <Link to="/signin">Sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default SignUp;
