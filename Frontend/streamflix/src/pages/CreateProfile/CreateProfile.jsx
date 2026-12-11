import { Link } from 'react-router-dom';
import Input from '../../components/ui/Input/Input.jsx';
import styles from './CreateProfile.module.scss';
import authApi from '../../api/authApi.js';
import {useContext, useRef, useState} from "react";
import { AuthContext } from '../../context/AuthContext.js';
import { useNavigate } from 'react-router-dom';

export default function CreateProfile() {

    const { saveAuth } = useContext(AuthContext);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [profileName, setProfileName] = useState('');
    const [age, setAge] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isCreated, setIsCreated] = useState(false);
    const navigate = useNavigate();

    const [image, setImage] = useState(null);
    const imageInputRef = useRef(null);

    const createProfile = async () => {
        setError('');

        if (!email.trim() || !password || !profileName.trim() || age === '') {
            setError('Please fill in all fields.');
            return;
        }

        const numericAge = Number(age);

        if (!Number.isInteger(numericAge) || numericAge < 0) {
            setError('Please enter a valid age.');
            return;
        }

        setIsLoading(true);

        try {
            const data = await authApi.createProfile(
                email.trim(),
                password,
                profileName.trim(),
                numericAge,
                image
            );

            saveAuth(data.accessToken, data.profileId);
            setIsCreated(true);
            navigate("/")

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
                <section className={styles.card} aria-labelledby="create-profile-title">
                    <h1 className={styles.title} id="create-profile-title">
                        Create a profile
                    </h1>

                    <p className={styles.description}>
                        Add a personal profile for yourself or a family member.
                    </p>

                    <form className={styles.form}>
                        <div className={styles.pictureRow}>
                            <div className={styles.avatar} aria-hidden="true">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                >
                                    <circle cx="12" cy="8" r="3.5" />
                                    <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
                                </svg>
                            </div>

                            <div className={styles.pictureDetails}>
                                <input
                                    ref={imageInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg"
                                    hidden
                                    onChange={event => setImage(event.target.files?.[0] ?? null)}
                                />

                                <button
                                    className={styles.pictureButton}
                                    type="button"
                                    onClick={() => imageInputRef.current?.click()}
                                >
                                    {image ? 'Change picture' : 'Add picture'}
                                </button>

                            </div>
                        </div>

                        <Input
                            id="accountEmail"
                            label="Account email"
                            type="email"
                            placeholder="Enter an account email"
                            autoComplete="email"
                            value={email}
                            onChange={setEmail}
                        />

                        <Input
                            id="accountPassword"
                            label="Account password"
                            type="password"
                            placeholder="Enter an account password"
                            autoComplete="current-password"
                            value={password}
                            onChange={setPassword}
                        />

                        <Input
                            id="profileName"
                            label="Profile name"
                            placeholder="Enter a profile name"
                            autoComplete="off"
                            value={profileName}
                            onChange={setProfileName}
                        />

                        <div className={styles.ageField}>
                            <label className={styles.label} htmlFor="profileAge">
                                Age
                            </label>

                            <input
                                className={styles.ageInput}
                                id="profileAge"
                                name="age"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="Enter age"
                                aria-describedby="age-hint"
                                value={age}
                                onChange={event => setAge(event.target.value)}
                            />

                            <p className={styles.hint} id="age-hint">
                                Age is used to determine which movies and series this
                                profile can see.
                            </p>
                        </div>

                        <button
                            className={styles.createButton}
                            type="button"
                            onClick={createProfile}
                            disabled={isLoading || isCreated}
                        >
                            {isLoading ? 'Creating...' : 'Create profile'}
                        </button>

                        {error && <p role="alert">{error}</p>}

                        {isCreated && (
                            <p role="status">Profile created successfully!</p>
                        )}

                        <Link className={styles.cancelLink} to="/login">
                            Login
                        </Link>
                    </form>
                </section>
            </main>
        </div>
    );
}