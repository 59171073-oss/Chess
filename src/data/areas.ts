import type { AreaData, CharacterLevel } from '@/types';

export const AREAS: AreaData[] = [
  {
    id: 'village',
    name: '新手村',
    description: '认识每个棋子，学会基本走法',
    color: '#52B788',
    icon: '🏠',
    levelRange: [1, 8],
  },
  {
    id: 'forest',
    name: '冒险森林',
    description: '掌握兵的走法与特殊规则',
    color: '#8D6E63',
    icon: '🌲',
    levelRange: [9, 13],
  },
  {
    id: 'twin-towers',
    name: '双子塔',
    description: '两种棋子配合使用',
    color: '#7986CB',
    icon: '🏰',
    levelRange: [14, 18],
  },
  {
    id: 'dragon-lair',
    name: '龙之巢穴',
    description: '综合实战与将军概念',
    color: '#FF7043',
    icon: '🐉',
    levelRange: [19, 22],
  },
  {
    id: 'champion-city',
    name: '冠军之城',
    description: '进阶谜题与完整对弈',
    color: '#F4C430',
    icon: '👑',
    levelRange: [23, 25],
  },
];

export const CHARACTER_LEVELS: CharacterLevel[] = [
  { level: 1, title: '小兵', icon: '♙', unlockCondition: 0 },
  { level: 2, title: '骑士', icon: '♘', unlockCondition: 5 },
  { level: 3, title: '主教', icon: '♗', unlockCondition: 10 },
  { level: 4, title: '城堡', icon: '♖', unlockCondition: 15 },
  { level: 5, title: '王后', icon: '♕', unlockCondition: 20 },
  { level: 6, title: '国王', icon: '♔', unlockCondition: 25 },
];
