'use client';

interface User {
    name: string;
    color: string;
    clientId: number;
}

interface Props {
    users: User[];
}

export default function CollaboratorAvatars({ users }: Props) {
    if (users.length === 0) return null;

    return (
        <div className="collab-avatars" title={`${users.length} collaborator${users.length !== 1 ? 's' : ''} online`}>
            {users.slice(0, 5).map((user) => (
                <div
                    key={user.clientId}
                    className="collab-avatar"
                    style={{ backgroundColor: user.color }}
                    title={user.name}
                >
                    {user.name?.[0]?.toUpperCase() || '?'}
                </div>
            ))}
            {users.length > 5 && (
                <div className="collab-avatar collab-avatar-overflow">
                    +{users.length - 5}
                </div>
            )}
        </div>
    );
}
