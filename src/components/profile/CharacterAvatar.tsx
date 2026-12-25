import React from 'react';
import { CHARACTER_MAP, type CharacterId } from '@/lib/character-avatars';

export interface CharacterAvatarProps {
  id: CharacterId;
  size?: number;
  title?: string;
  className?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  id,
  size = 40,
  title,
  className,
}) => {
  const character = CHARACTER_MAP[id] ?? CHARACTER_MAP.fox;
  const cells: React.ReactNode[] = [];

  character.rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      const color = character.palette[row[x] ?? ''];
      if (!color) continue;
      cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={color} />);
    }
  });

  return (
    <svg
      viewBox="0 0 8 8"
      width={size}
      height={size}
      role="img"
      aria-label={title ?? character.label}
      shapeRendering="crispEdges"
      className={className}
    >
      {cells}
    </svg>
  );
};
