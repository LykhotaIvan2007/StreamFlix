import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext.js';
import authApi from '../../api/authApi.js';
import styles from './SelectProfile.module.scss';
import ProfileAvatar from "../../components/ProfileAvatar/ProfileAvatar.jsx";


export default function SelectProfile() {
    const { profiles, setProfiles, selectProfile } = useContext(AuthContext);
    const handleSelectProfile = (profile) => {
        selectProfile(profile);
        navigate('/', { replace: true });
    };

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;

        const loadProfiles = async () => {
            try {
                const data = await authApi.getMyProfiles();

                if (!cancelled) {
                    setProfiles(data);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(error.message);
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadProfiles();

        return () => {
            cancelled = true;
        };
    }, [setProfiles]);


    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <p className={styles.logo}>STREAMFLIX</p>
            </header>

            <main className={styles.main}>
                <section className={styles.content}>
                    <h1 className={styles.title}>
                        Who's watching?
                    </h1>

                    <p className={styles.description}>
                        Choose a profile to continue watching.
                    </p>

                    {isLoading ? (
                        <p className={styles.loading}>
                            Loading profiles...
                        </p>
                    ) : error ? (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    ) : (
                        <div className={styles.profiles}>
                            {profiles.map((profile) => (
                                <button
                                    key={profile.id}
                                    type="button"
                                    className={styles.profileCard}
                                    onClick={() => handleSelectProfile(profile)}
                                >
                                    <ProfileAvatar key={profile.id} profile={profile} />

                                    <span className={styles.profileName}>
                                        {profile.name}
                                    </span>
                                </button>
                            ))}

                            <Link
                                to="/create-profile"
                                className={styles.profileCard}
                            >
                                <div className={styles.addProfile}>
                                    <span className={styles.plus}>
                                        +
                                    </span>
                                </div>

                                <span className={styles.profileName}>
                                    Add profile
                                </span>
                            </Link>
                        </div>
                    )}
                </section>
            </main>

            <footer className={styles.footer}>
                StreamFlix — Your next story awaits.
            </footer>
        </div>
    );
}