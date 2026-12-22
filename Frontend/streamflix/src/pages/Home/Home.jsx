import { Link } from 'react-router-dom';
import styles from './Home.module.scss';
import {useContext} from "react";
import {AuthContext} from "../../context/AuthContext.js";
import authApi from "../../api/authApi.js";
import ProfileAvatar from '../../components/ProfileAvatar/ProfileAvatar.jsx';

export default function Home() {

    const { logout, selectedProfile } = useContext(AuthContext);

    const logOutFromWebsite = async () =>{
        await authApi.logout()
        logout()
    }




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
                    {selectedProfile && (
                        <ProfileAvatar
                            key={selectedProfile.id}
                            profile={selectedProfile}
                        />
                    )}
                </Link>
            </header>

            <main className={styles.main}>
                <h1 className={styles.heading}>All movies</h1>

                <div className={styles.grid}>

                </div>
            </main>
            <button onClick={logOutFromWebsite}>
                logout
            </button>
        </div>
    );
}