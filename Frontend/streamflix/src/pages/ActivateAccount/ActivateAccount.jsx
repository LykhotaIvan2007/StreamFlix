import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import authApi from '../../api/authApi.js';
import styles from './ActivateAccount.module.scss';
import { useNavigate } from 'react-router-dom';

export default function ActivateAccount() {
    const [searchParams] = useSearchParams();

    const token = searchParams.get('token');
    const id = searchParams.get('id');

    const [isLoading, setIsLoading] = useState(false);
    const [isActivated, setIsActivated] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate()

    const activate = async () => {
        if (!token || !id || !/^[1-9]\d*$/.test(id)) {
            setError('Invalid activation link.');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            await authApi.activateAccount(token, id);
            setIsActivated(true);
            navigate("/create-profile")
        } catch (error) {
            setError(error.message);
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <p className={styles.logo}>
                    STREAMFLIX
                </p>
            </header>

            <main className={styles.main}>
                <section
                    className={styles.card}
                    aria-labelledby="activation-title"
                >
                    <span className={styles.eyebrow}>
                        ONE LAST STEP
                    </span>

                    <h1 id="activation-title" className={styles.title}>
                        Activate your account
                    </h1>

                    <p className={styles.description}>
                        Ready to join StreamFlix? Click the button below
                        to confirm your email address and activate your account.
                    </p>

                    {isActivated ? (
                        <p role="status">
                            Your account has been activated successfully!
                        </p>
                    ) : (
                        <button
                            type="button"
                            className={styles.activateButton}
                            onClick={activate}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Activating...' : 'Activate'}
                        </button>
                    )}

                    {error && <p role="alert">{error}</p>}

                    <p className={styles.note}>
                        If you didn’t create a StreamFlix account,
                        you can safely close this page.
                    </p>
                </section>
            </main>
        </div>
    );
}