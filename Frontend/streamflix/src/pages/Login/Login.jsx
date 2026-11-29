import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.js';
import authApi from '../../api/authApi.js';
import Input from '../../components/ui/Input/Input.jsx';
import styles from './Login.module.scss';


export default function Login() {
    const [profileName, setProfileName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const { saveAuth } = useContext(AuthContext);
    const navigate = useNavigate();

    const login = async (event) => {
        event.preventDefault();

        if (isLoading) return;

        setError('');

        if (!profileName.trim() || !email.trim() || !password) {
            setError('Please fill in all fields.');
            return;
        }

        setIsLoading(true);

        try {
            const data = await authApi.login(
                email.trim(),
                password,
                profileName.trim()
            );

            saveAuth(data.accessToken, data.profileId);
            navigate('/', { replace: true });
        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <p className={styles.logo}>STREAMFLIX</p>
            </header>

            <main className={styles.main}>
                <section className={styles.card} aria-labelledby="login-title">
                    <h1 className={styles.title} id="login-title">
                        Sign in
                    </h1>

                    <p className={styles.description}>
                        Welcome back. Your next story awaits.
                    </p>

                    <form className={styles.form} onSubmit={login}>
                        <Input
                            id="profile"
                            label="Profile name"
                            type="text"
                            placeholder="Profile name"
                            value={profileName}
                            onChange={setProfileName}
                        />

                        <Input
                            id="email"
                            label="Email address"
                            type="email"
                            placeholder="name@example.com"
                            autoComplete="email"
                            value={email}
                            onChange={setEmail}
                        />

                        <Input
                            id="password"
                            label="Password"
                            type="password"
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            value={password}
                            onChange={setPassword}
                        />

                        <Link className={styles.forgotPassword} to="/change-password">
                            Forgot password?
                        </Link>

                        {error && <p role="alert">{error}</p>}

                        <button
                            className={styles.submitButton}
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Signing in...' : 'Sign in'}
                        </button>
                    </form>

                    <p className={styles.registerText}>
                        New to StreamFlix?{' '}
                        <Link className={styles.registerLink} to="/register">
                            Create an account
                        </Link>
                    </p>
                </section>
            </main>

            <footer className={styles.footer}>
                StreamFlix — Your next story awaits.
            </footer>
        </div>
    );
}