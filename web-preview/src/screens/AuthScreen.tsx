import React, { useState } from 'react';
import { ChevronLeft, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { RoboWorkzBackground } from '../components/RoboWorkzBackground';
import { PenguinLogo } from '../components/PenguinLogo';
import { CardPenguin } from '../components/CardPenguin';
import { AuthButton } from '../components/AuthButton';
import { StardustButton } from '@/components/ui/stardust-button';
import { PasswordRuleItem } from '../components/PasswordRuleItem';
import {
  firebaseAuth,
  getDisplayNameFallback,
  isValidEmail,
} from '../mocks/firebaseAuth';
import { useBackHandler, useToast } from '../mocks/androidApis';

type AuthSheet = 'none' | 'signIn' | 'signUpDetails' | 'signUpPassword';

interface AuthScreenProps {
  onAuthSuccess: (userName: string) => void;
}

/**
 * Port of AuthScreen in MainActivity.kt (lines 368-854):
 * - Landing view with Penguin logo + Sign In / Sign Up pill buttons
 * - Sliding bottom sheet with CardPenguin perched on top-right corner
 * - Thinking state triggers while any field inside the sheet is focused
 * - Multi-step Sign Up with live password rules checklist
 * - Forgot Password AlertDialog
 * - Mock Firebase Auth backed by localStorage
 */
export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const { showToast } = useToast();

  const [sheet, setSheet] = useState<AuthSheet>('none');
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [providerLoading, setProviderLoading] = useState<
    'google' | 'apple' | 'microsoft' | 'guest' | null
  >(null);

  // Forgot password dialog state
  const [showForgotDialog, setShowForgotDialog] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState<string | null>(null);

  const isSignUp = sheet === 'signUpDetails' || sheet === 'signUpPassword';

  // Email & Password Validation Rules (exact parity with MainActivity.kt)
  const emailValid = isValidEmail(emailInput);
  const hasMinLength = passwordInput.length >= 8;
  const hasUppercase = /[A-Z]/.test(passwordInput);
  const hasLowercase = /[a-z]/.test(passwordInput);
  const hasNumber = /\d/.test(passwordInput);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(passwordInput);
  const passwordValid =
    hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
  const confirmPasswordValid = passwordInput === confirmPasswordInput;

  const openSheet = (next: AuthSheet) => {
    setErrorMessage(null);
    setIsTyping(false);
    setSheet(next);
  };

  useBackHandler(sheet !== 'none' || showForgotDialog, () => {
    if (showForgotDialog) {
      setShowForgotDialog(false);
    } else if (sheet === 'signUpPassword') {
      openSheet('signUpDetails');
    } else {
      openSheet('none');
    }
  });

  const handleOpenForgotPassword = () => {
    setResetEmail(emailInput);
    setResetError(null);
    setShowForgotDialog(true);
  };

  const handleSendResetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !isValidEmail(resetEmail)) {
      setResetError('Please enter a valid email address.');
      return;
    }
    try {
      await firebaseAuth.sendPasswordResetEmail(resetEmail.trim());
      showToast(`Password reset link sent to ${resetEmail.trim()}`, 'long');
      setShowForgotDialog(false);
    } catch (err) {
      setResetError(
        err instanceof Error ? err.message : 'Failed to send verification email.'
      );
    }
  };

  const continueSignUp = () => {
    if (!nameInput.trim()) {
      setErrorMessage('Enter your name.');
      return;
    }
    if (!emailValid) {
      setErrorMessage('Enter a valid email address.');
      return;
    }
    openSheet('signUpPassword');
  };

  const submitAuth = async () => {
    if (!emailInput.trim() || !passwordInput) {
      setErrorMessage('Please fill in all fields.');
      return;
    }
    if (!emailValid) {
      setErrorMessage('Enter a valid email address.');
      return;
    }
    if (isSignUp) {
      if (!passwordValid) {
        setErrorMessage("Password doesn't meet all requirements.");
        return;
      }
      if (!confirmPasswordValid) {
        setErrorMessage("Passwords don't match.");
        return;
      }
      if (!acceptedTerms) {
        setErrorMessage('Please accept the Terms & Privacy Policy.');
        return;
      }
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (isSignUp) {
        const { user } = await firebaseAuth.createUserWithEmailAndPassword(
          emailInput.trim(),
          passwordInput
        );
        const capitalized = getDisplayNameFallback(nameInput, emailInput);
        await firebaseAuth.updateProfile(user, { displayName: capitalized });

        showToast('Account created successfully! Please log in.', 'long');
        setIsLoading(false);
        setPasswordInput('');
        setConfirmPasswordInput('');
        setSheet('signIn');
      } else {
        const { user } = await firebaseAuth.signInWithEmailAndPassword(
          emailInput.trim(),
          passwordInput
        );
        setIsLoading(false);
        const displayName = getDisplayNameFallback(user.displayName, emailInput);
        showToast(`Welcome back, ${displayName}!`, 'short');
        onAuthSuccess(displayName);
      }
    } catch (err) {
      setIsLoading(false);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isSignUp
            ? 'Registration failed. Email may already be registered.'
            : 'Invalid email or password. Please check your credentials.'
      );
    }
  };

  const handleProviderSignIn = async (
    provider: 'google' | 'apple' | 'microsoft' | 'guest'
  ) => {
    setErrorMessage(null);
    setProviderLoading(provider);
    try {
      const { user } = await firebaseAuth.signInWithProvider(provider);
      setProviderLoading(null);
      showToast(`Signed in as ${user.displayName}!`, 'short');
      onAuthSuccess(user.displayName);
    } catch (err) {
      setProviderLoading(null);
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to sign in right now.'
      );
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (sheet === 'signUpDetails') {
      continueSignUp();
    } else {
      void submitAuth();
    }
  };

  const sheetTitle =
    sheet === 'signIn'
      ? 'Sign In'
      : sheet === 'signUpDetails'
        ? 'Sign Up'
        : 'Set Password';

  const submitLabel =
    sheet === 'signIn'
      ? 'Sign In'
      : sheet === 'signUpDetails'
        ? 'Continue'
        : 'Sign Up';

  return (
    <RoboWorkzBackground>
      <div className="auth-root">
        {/* Landing screen: Penguin logo + Sign In / Sign Up centered */}
        <div className="auth-landing">
          {sheet === 'none' && (
            <>
              <PenguinLogo />
              <div className="auth-landing-spacer" />
              <div className="auth-landing-actions">
                <AuthButton text="Sign In" onClick={() => openSheet('signIn')} />
                <StardustButton
                  variant="outlined"
                  onClick={() => openSheet('signUpDetails')}
                >
                  Sign Up
                </StardustButton>
              </div>
            </>
          )}
        </div>

        {/* Bottom sliding sheet with CardPenguin perched on top-right edge */}
        {sheet !== 'none' && (
          <div className="auth-sheet-backdrop">
            <div
              key={sheet}
              className="auth-sheet-stack"
              onFocus={() => setIsTyping(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setIsTyping(false);
                }
              }}
            >
              <CardPenguin thinking={isTyping} height={54} />

              <div className="auth-sheet-surface">
                <form className="auth-sheet-body" onSubmit={handleFormSubmit} noValidate>
                  <div className="auth-sheet-header">
                    <h1 className="auth-sheet-title">{sheetTitle}</h1>
                    <button
                      type="button"
                      className="auth-sheet-back"
                      aria-label="Back"
                      onClick={() =>
                        openSheet(sheet === 'signUpPassword' ? 'signUpDetails' : 'none')
                      }
                    >
                      <ChevronLeft size={20} />
                    </button>
                  </div>

                  {errorMessage && (
                    <div className="auth-error-banner" role="alert">
                      {errorMessage}
                    </div>
                  )}

                  {sheet === 'signUpDetails' && (
                    <div className="m3-field">
                      <span className="m3-field-icon-leading" aria-hidden="true">
                        <User size={20} />
                      </span>
                      <input
                        id="auth-name"
                        type="text"
                        className="m3-field-input"
                        placeholder=" "
                        value={nameInput}
                        autoComplete="name"
                        onChange={(e) => {
                          setNameInput(e.target.value);
                          setErrorMessage(null);
                        }}
                      />
                      <label htmlFor="auth-name" className="m3-field-label">
                        Name
                      </label>
                    </div>
                  )}

                  {sheet !== 'signUpPassword' && (
                    <div className="m3-field">
                      <span className="m3-field-icon-leading" aria-hidden="true">
                        <Mail size={20} />
                      </span>
                      <input
                        id="auth-email"
                        type="email"
                        className="m3-field-input"
                        placeholder=" "
                        value={emailInput}
                        autoComplete="email"
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          setErrorMessage(null);
                        }}
                      />
                      <label htmlFor="auth-email" className="m3-field-label">
                        Email Address
                      </label>
                    </div>
                  )}

                  {sheet !== 'signUpDetails' && (
                    <div className="m3-field">
                      <span className="m3-field-icon-leading" aria-hidden="true">
                        <Lock size={20} />
                      </span>
                      <input
                        id="auth-password"
                        type={isPasswordVisible ? 'text' : 'password'}
                        className="m3-field-input has-trailing"
                        placeholder=" "
                        value={passwordInput}
                        autoComplete={
                          sheet === 'signIn' ? 'current-password' : 'new-password'
                        }
                        onChange={(e) => {
                          setPasswordInput(e.target.value);
                          setErrorMessage(null);
                        }}
                      />
                      <label htmlFor="auth-password" className="m3-field-label">
                        Password
                      </label>
                      <button
                        type="button"
                        className="m3-field-icon-trailing"
                        aria-label="Toggle Password Visibility"
                        onClick={() => setIsPasswordVisible((v) => !v)}
                      >
                        {isPasswordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                      </button>
                    </div>
                  )}

                  {sheet === 'signUpPassword' && (
                    <>
                      <div className="m3-field">
                        <span className="m3-field-icon-leading" aria-hidden="true">
                          <Lock size={20} />
                        </span>
                        <input
                          id="auth-confirm-password"
                          type={isConfirmPasswordVisible ? 'text' : 'password'}
                          className="m3-field-input has-trailing"
                          placeholder=" "
                          value={confirmPasswordInput}
                          autoComplete="new-password"
                          onChange={(e) => {
                            setConfirmPasswordInput(e.target.value);
                            setErrorMessage(null);
                          }}
                        />
                        <label htmlFor="auth-confirm-password" className="m3-field-label">
                          Confirm Password
                        </label>
                        <button
                          type="button"
                          className="m3-field-icon-trailing"
                          aria-label="Toggle Confirm Password Visibility"
                          onClick={() => setIsConfirmPasswordVisible((v) => !v)}
                        >
                          {isConfirmPasswordVisible ? (
                            <EyeOff size={20} />
                          ) : (
                            <Eye size={20} />
                          )}
                        </button>
                      </div>

                      {passwordInput.length > 0 && (
                        <div className="password-rules">
                          <PasswordRuleItem
                            label="At least 8 characters"
                            isValid={hasMinLength}
                          />
                          <PasswordRuleItem
                            label="One uppercase letter"
                            isValid={hasUppercase}
                          />
                          <PasswordRuleItem
                            label="One lowercase letter"
                            isValid={hasLowercase}
                          />
                          <PasswordRuleItem label="One number" isValid={hasNumber} />
                          <PasswordRuleItem
                            label="One special character"
                            isValid={hasSpecialChar}
                          />
                          <PasswordRuleItem
                            label="Passwords match"
                            isValid={confirmPasswordInput.length > 0 && confirmPasswordValid}
                          />
                        </div>
                      )}
                    </>
                  )}

                  {sheet === 'signIn' && (
                    <div className="auth-options-row">
                      <label className="auth-checkbox-label">
                        <input
                          type="checkbox"
                          className="auth-checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                        />
                        <span>Remember me</span>
                      </label>
                      <button
                        type="button"
                        className="forgot-password-link"
                        onClick={handleOpenForgotPassword}
                      >
                        Forgot Password?
                      </button>
                    </div>
                  )}

                  {sheet === 'signUpPassword' && (
                    <label className="auth-checkbox-label auth-terms-row">
                      <input
                        type="checkbox"
                        className="auth-checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => {
                          setAcceptedTerms(e.target.checked);
                          setErrorMessage(null);
                        }}
                      />
                      <span>
                        I agree to the{' '}
                        <span className="auth-inline-accent">Terms</span> &amp;{' '}
                        <span className="auth-inline-accent">Privacy Policy</span>
                      </span>
                    </label>
                  )}

                  <AuthButton text={submitLabel} loading={isLoading} type="submit" />

                  <div className="auth-divider" aria-hidden="true">
                    <span>or continue with</span>
                  </div>

                  <div className="auth-social-row">
                    <button
                      type="button"
                      className="auth-social-btn"
                      disabled={providerLoading !== null}
                      onClick={() => void handleProviderSignIn('google')}
                      aria-label="Continue with Google"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="#EA4335"
                          d="M12 10.2v3.9h5.5c-.24 1.27-.96 2.34-2.04 3.06l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.48 0-.72-.06-1.41-.19-2.04H12z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 22c2.75 0 5.05-.91 6.73-2.46l-3.3-2.56c-.91.61-2.08.97-3.43.97-2.64 0-4.88-1.78-5.68-4.18H2.91v2.63A10 10 0 0 0 12 22z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M6.32 13.77A6.01 6.01 0 0 1 6 12c0-.62.11-1.22.32-1.77V7.6H2.91A10 10 0 0 0 2 12c0 1.61.39 3.14 1.08 4.4l3.24-2.63z"
                        />
                        <path
                          fill="#4285F4"
                          d="M12 6.05c1.5 0 2.84.51 3.9 1.52l2.92-2.92C17.04 2.99 14.74 2 12 2a10 10 0 0 0-9.09 5.6l3.41 2.63C7.12 7.83 9.36 6.05 12 6.05z"
                        />
                      </svg>
                      <span>{providerLoading === 'google' ? '...' : 'Google'}</span>
                    </button>

                    <button
                      type="button"
                      className="auth-social-btn"
                      disabled={providerLoading !== null}
                      onClick={() => void handleProviderSignIn('apple')}
                      aria-label="Continue with Apple"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="#181226" aria-hidden="true">
                        <path d="M16.37 12.64c.02 2.28 2 3.04 2.02 3.05-.02.06-.32 1.09-1.05 2.16-.63.92-1.28 1.84-2.31 1.86-1.01.02-1.34-.6-2.5-.6-1.16 0-1.52.58-2.48.62-.99.04-1.75-.99-2.38-1.91-1.3-1.88-2.29-5.31-.96-7.62.66-1.15 1.84-1.88 3.12-1.9.98-.02 1.9.66 2.5.66.6 0 1.72-.81 2.9-.69.49.02 1.88.2 2.77 1.5-.07.04-1.65.96-1.63 2.87zM14.42 6.62c.53-.64.88-1.53.78-2.42-.76.03-1.68.5-2.22 1.14-.48.56-.91 1.46-.8 2.33.85.07 1.72-.42 2.24-1.05z" />
                      </svg>
                      <span>{providerLoading === 'apple' ? '...' : 'Apple'}</span>
                    </button>

                    <button
                      type="button"
                      className="auth-social-btn"
                      disabled={providerLoading !== null}
                      onClick={() => void handleProviderSignIn('microsoft')}
                      aria-label="Continue with Microsoft"
                    >
                      <svg width="16" height="16" viewBox="0 0 21 21" aria-hidden="true">
                        <rect x="1" y="1" width="9" height="9" fill="#F25022" />
                        <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
                        <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
                        <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
                      </svg>
                      <span>{providerLoading === 'microsoft' ? '...' : 'Microsoft'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="auth-guest-btn"
                    disabled={providerLoading !== null}
                    onClick={() => void handleProviderSignIn('guest')}
                  >
                    {providerLoading === 'guest'
                      ? 'Opening Demo...'
                      : 'Continue as Guest / Demo'}
                  </button>

                  <div className="auth-switch-row">
                    <span>
                      {sheet === 'signIn' ? 'New here? ' : 'Already have an account? '}
                    </span>
                    <button
                      type="button"
                      className="auth-switch-link"
                      onClick={() =>
                        openSheet(sheet === 'signIn' ? 'signUpDetails' : 'signIn')
                      }
                    >
                      {sheet === 'signIn' ? 'Sign Up' : 'Sign In'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Forgot Password Email Verification Dialog */}
        {showForgotDialog && (
          <div
            className="dialog-backdrop"
            onClick={() => setShowForgotDialog(false)}
            role="presentation"
          >
            <form
              className="dialog-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSendResetLink}
              noValidate
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-dialog-title"
            >
              <h2 id="reset-dialog-title" className="dialog-title">
                Reset Password
              </h2>
              <p className="dialog-text">Enter your email to get a reset link.</p>
              {resetError && <p className="dialog-error">{resetError}</p>}
              <div className="m3-field">
                <input
                  id="reset-email"
                  type="email"
                  className="m3-field-input no-leading"
                  placeholder=" "
                  value={resetEmail}
                  autoFocus
                  onChange={(e) => {
                    setResetEmail(e.target.value);
                    setResetError(null);
                  }}
                />
                <label htmlFor="reset-email" className="m3-field-label">
                  Email Address
                </label>
              </div>
              <div className="dialog-actions">
                <button
                  type="button"
                  className="dialog-btn-text"
                  onClick={() => setShowForgotDialog(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="dialog-btn-primary">
                  Send Reset Link
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </RoboWorkzBackground>
  );
};
