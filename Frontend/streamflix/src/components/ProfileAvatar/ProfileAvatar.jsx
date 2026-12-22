import { useState } from 'react';
import styles from './ProfileAvatar.module.scss';

const PROFILE_URL = 'http://localhost:8080/api/profile';

export default function ProfileAvatar({ profile }) {
    const [imageError, setImageError] = useState(false);

    return (
        <div className={styles.avatar}>
            {imageError ? (
                <span className={styles.avatarFallback}>
                    {profile.profileName.charAt(0).toUpperCase()}
                </span>
            ) : (
                <img
                    src={`${PROFILE_URL}/${profile.id}/image`}
                    alt={`${profile.profileName}'s avatar`}
                    onError={() => setImageError(true)}
                />
            )}
        </div>
    );
}