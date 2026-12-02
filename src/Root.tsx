import React from 'react';
import {Composition} from 'remotion';
import {KitaUsahakanRumah} from './KitaUsahakanRumah';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="KitaUsahakanRumah"
      component={KitaUsahakanRumah}
      durationInFrames={660} // 22 detik @ 30fps (sesuaikan dengan tempo lagu)
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
