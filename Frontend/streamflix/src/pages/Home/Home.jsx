import { Link } from 'react-router-dom';
import FilmCard from '../../components/FilmCard/FilmCard.jsx';
import poster from '../../assets/images/poster.jpg';
import styles from './Home.module.scss';
import {useContext, useEffect, useState, useRef} from "react";
import {AuthContext} from "../../context/AuthContext.js";
import { fetchWithAuth } from '../../api/fetchWithAuth.js';
import authApi from "../../api/authApi.js";

export default function Home() {

    const { accessToken, saveAuth, profileId } = useContext(AuthContext);
    const [films, setFilms] = useState([]);
    const [avatar, setAvatar] = useState(null);

    const tokenRef = useRef(accessToken);
    const isAuthenticated = Boolean(accessToken);

    const logOutFromWebsite = async () =>{
        const res = await authApi.logout()
        saveAuth(null ,null)
    }


    useEffect(() => {
        tokenRef.current = accessToken;
    }, [accessToken]);

    useEffect(() => {
        if (!isAuthenticated) return;

        let cancelled = false;

        const getFilms = async () => {
            try {
                const response = await fetchWithAuth(
                    'http://localhost:8080/film',
                    {},
                    tokenRef.current,
                    (newToken) => {
                        if (!cancelled) {
                            tokenRef.current = newToken;
                            saveAuth(newToken, profileId);
                        }
                    },
                );

                if (!response.ok) {
                    throw new Error(
                        `Failed to load films: ${response.status}`,
                    );
                }

                const data = await response.json();

                if (!cancelled) {
                    setFilms(data);
                }
            } catch (error) {
                if (!cancelled) {
                    console.error(error);
                }
            }
        };

        getFilms();

        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, profileId, saveAuth]);

    useEffect(() => {
        if (!isAuthenticated || profileId == null) return;

        let cancelled = false;
        let objectUrl;

        const loadAvatar = async () => {
            try {
                const response = await fetchWithAuth(
                    `http://localhost:8080/api/profile/${profileId}/image`,
                    {},
                    tokenRef.current,
                    (newToken) => {
                        if (!cancelled) {
                            tokenRef.current = newToken;
                            saveAuth(newToken, profileId);
                        }
                    },
                );

                if (response.status === 404) return;

                if (!response.ok) {
                    throw new Error(`Failed to load avatar: ${response.status}`);
                }

                const image = await response.blob();

                if (!cancelled) {
                    objectUrl = URL.createObjectURL(image);
                    setAvatar({ profileId, url: objectUrl });
                }
            } catch (error) {
                if (!cancelled) console.error(error);
            }
        };

        loadAvatar();

        return () => {
            cancelled = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            setAvatar(null);
        };
    }, [isAuthenticated, profileId, saveAuth]);

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <Link className={styles.logo} to="/" aria-label="StreamFlix home">
                    STREAMFLIX
                </Link>

                <div className={styles.searchArea}>
                    <div className={styles.searchField} role="search">
                        <svg
                            className={styles.searchIcon}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <circle cx="10.5" cy="10.5" r="6.5" />
                            <path d="m16 16 4.5 4.5" />
                        </svg>

                        <input
                            className={styles.searchInput}
                            type="search"
                            placeholder="Search movies..."
                            aria-label="Search movies"
                        />
                    </div>

                    <button className={styles.filtersButton} type="button">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <path d="M4 7h16M4 17h16" />
                            <circle cx="9" cy="7" r="2" />
                            <circle cx="15" cy="17" r="2" />
                        </svg>

                        Filters
                    </button>
                </div>

                <Link
                    className={styles.profileLink}
                    to="/profile"
                    aria-label="Go to profile"
                >
                    {isAuthenticated && avatar?.url && avatar.profileId === profileId ? (
                        <img className={styles.profileAvatar} src={avatar.url} alt="" />
                    ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                            <circle cx="12" cy="8" r="3.5" />
                            <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
                        </svg>
                    )}
                </Link>
            </header>

            <main className={styles.main}>
                <h1 className={styles.heading}>All movies</h1>

                <div className={styles.grid}>
                    {films.map((film) => (
                        <FilmCard
                            key={film.id}
                            id={film.id}
                            image={poster}
                            title={film.name}
                            genre={film.genre}
                        />
                    ))}
                </div>
            </main>
            <button onClick={logOutFromWebsite}>
                logout
            </button>
        </div>
    );
}