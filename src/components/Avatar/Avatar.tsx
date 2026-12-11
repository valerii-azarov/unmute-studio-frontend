import { useState } from 'react';

type AvatarProps = {
  photoUrl: string | null;
  initials: string;
  className: string;
};

const Avatar = ({ photoUrl, initials, className }: AvatarProps) => {
  const [hasBrokenPhoto, setHasBrokenPhoto] = useState(false);

  if (photoUrl && !hasBrokenPhoto) {
    return (
      <img
        className={className}
        src={photoUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setHasBrokenPhoto(true)}
      />
    );
  }

  return (
    <span className={className} data-initials="true" aria-hidden="true">
      {initials}
    </span>
  );
};

export { Avatar };
