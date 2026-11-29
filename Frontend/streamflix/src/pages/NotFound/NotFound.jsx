import { Link } from 'react-router-dom';
import styles from './NotFound.module.scss';

export default function NotFound() {
    return (
        <main className={styles.page}>
            <div className={styles.content}>
                <span className={styles.code}>404</span>

                <h1 className={styles.title}>Lost in the credits?</h1>

                <p className={styles.description}>
                    The page you’re looking for doesn’t exist or has been moved.
                    Let’s get you back to the story.
                </p>

                <Link className={styles.button} to="/">
                    Back to home
                </Link>
            </div>
        </main>
    );
}