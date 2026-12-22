import { Link, useNavigate } from 'react-router-dom';
import { useContext, useRef, useState } from 'react';
import Input from '../../components/ui/Input/Input.jsx';
import styles from './CreateProfile.module.scss';
import authApi from '../../api/authApi.js';
import { AuthContext } from '../../context/AuthContext.js';

export default function CreateProfile() {
    const { selectProfile } = useContext(AuthContext);

    const [profileName, setProfileName] = useState('');
    const [age, setAge] = useState('');
    const [image, setImage] = useState(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const imageInputRef = useRef(null);
    const navigate = useNavigate();

    const createProfile = async (event) => {
        event.preventDefault();

        if (isLoading) return;

        setError('');

        if (!profileName.trim() || age === '' || !image) {
            setError('Please fill in all fields and select a picture.');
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
                profileName.trim(),
                numericAge,
                image
            );

            selectProfile(data);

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
                <p className={styles.logo}>
                    STREAMFLIX
                </p>
            </header>

            <main className={styles.main}>
                <section
                    className={styles.card}
                    aria-labelledby="create-profile-title"
                >
                    <h1
                        className={styles.title}
                        id="create-profile-title"
                    >
                        Create a profile
                    </h1>

                    <p className={styles.description}>
                        Add a personal profile for yourself or a family member.
                    </p>

                    <form
                        className={styles.form}
                        onSubmit={createProfile}
                    >
                        <div className={styles.pictureRow}>
                            <div
                                className={styles.avatar}
                                aria-hidden="true"
                            >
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
                                    onChange={event =>
                                        setImage(
                                            event.target.files?.[0] ?? null
                                        )
                                    }
                                />

                                <button
                                    className={styles.pictureButton}
                                    type="button"
                                    onClick={() =>
                                        imageInputRef.current?.click()
                                    }
                                    disabled={isLoading}
                                >
                                    {image
                                        ? 'Change picture'
                                        : 'Add picture'}
                                </button>
                            </div>
                        </div>

                        <Input
                            id="profileName"
                            label="Profile name"
                            placeholder="Enter a profile name"
                            autoComplete="off"
                            value={profileName}
                            onChange={setProfileName}
                        />

                        <div className={styles.ageField}>
                            <label
                                className={styles.label}
                                htmlFor="profileAge"
                            >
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
                                onChange={event =>
                                    setAge(event.target.value)
                                }
                            />

                            <p
                                className={styles.hint}
                                id="age-hint"
                            >
                                Age is used to determine which movies and
                                series this profile can see.
                            </p>
                        </div>

                        <button
                            className={styles.createButton}
                            type="submit"
                            disabled={isLoading}
                        >
                            {isLoading
                                ? 'Creating...'
                                : 'Create profile'}
                        </button>

                        {error && (
                            <p role="alert">{error}</p>
                        )}

                        <Link
                            className={styles.cancelLink}
                            to="/select-profile"
                        >
                            Cancel
                        </Link>
                    </form>
                </section>
            </main>
        </div>
    );
}