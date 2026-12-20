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
                    <button
                      type="button"
                      className="forgot-password-link"
                      onClick={handleOpenForgotPassword}
                    >
                      Forgot Password?
                    </button>
                  )}

                  <AuthButton text={submitLabel} loading={isLoading} type="submit" />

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
