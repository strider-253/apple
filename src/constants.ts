export type Phone = '二手安卓机' | '全新安卓机' | '顶配iPhone';
export type Housing = '安卓房' | '精装公寓' | '苹果房';
export type Transport = '挤公交' | '安卓车' | '苹果车';

export const PHONES: Record<Phone, { cost: number; purity: number; desc: string; img: string }> = {
  '二手安卓机': { cost: 0, purity: 0, desc: '打字卡顿，接不到高级任务', img: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400&h=300&fit=crop' },
  '全新安卓机': { cost: 3000, purity: 10, desc: '稍微流畅，勉强能用', img: 'https://images.unsplash.com/photo-1598327105666-5b89351cb31b?w=400&h=300&fit=crop' },
  '顶配iPhone': { cost: 10000, purity: 40, desc: '解锁果粉圈入场券，连麦音质变好', img: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=300&fit=crop' }
};

export const HOUSING: Record<Housing, { cost: number; rent: number; sanity: number; purity: number; desc: string; img: string }> = {
  '安卓房': { cost: 0, rent: 50, sanity: -2, purity: 0, desc: '隔音极差，晚上睡觉掉精神', img: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400&h=300&fit=crop' },
  '精装公寓': { cost: 10000, rent: 150, sanity: 5, purity: 20, desc: '带独立卫浴，稍微像个人样', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400&h=300&fit=crop' },
  '苹果房': { cost: 50000, rent: 500, sanity: 15, purity: 50, desc: '高档小区，每天醒来增加自信心', img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&h=300&fit=crop' }
};

export const TRANSPORT: Record<Transport, { cost: number; dailyCost: number; sanity: number; purity: number; desc: string; img: string }> = {
  '挤公交': { cost: 0, dailyCost: 10, sanity: -3, purity: 0, desc: '人挤人，每天掉精神', img: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&h=300&fit=crop' },
  '安卓车': { cost: 20000, dailyCost: 80, sanity: 5, purity: 20, desc: '油耗极高，每天扣大量金钱', img: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop' },
  '苹果车': { cost: 200000, dailyCost: 20, sanity: 10, purity: 60, desc: '特斯拉，解锁高端人脉', img: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=300&fit=crop' }
};

export const JOBS = [
  { name: '发传单', reqPurity: 0, earn: 200, sanity: -10, desc: '风吹日晒，底层安卓活' },
  { name: '流水线', reqPurity: 0, earn: 350, sanity: -20, desc: '机械重复，极度消耗精神' },
  { name: '初级白领', reqPurity: 30, earn: 800, sanity: -15, desc: '高级写字楼的牛马' },
  { name: '高级外企', reqPurity: 80, earn: 2000, sanity: -20, desc: '每天做PPT，需要一定含果量' },
  { name: '果链高管', reqPurity: 130, earn: 6000, sanity: -30, desc: '财富自由之路，压力山大' }
];

export const FOODS = [
  { name: '菜市场买菜', cost: 50, sanity: 30, purity: -1, reqPurity: 0, desc: '增加饱食度但掉含果量', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&h=300&fit=crop' },
  { name: '麦当劳', cost: 120, sanity: 50, purity: 1, reqPurity: 0, desc: '打工人的年夜饭', img: 'https://images.unsplash.com/photo-1619881589316-56c7f9e6b587?w=400&h=300&fit=crop' },
  { name: '山姆会员店', cost: 400, sanity: 100, purity: 3, reqPurity: 0, reqSams: true, desc: '里面的牛肉能大幅恢复精神', img: 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?w=400&h=300&fit=crop' }
];

export const GOAL_COST = 1000000;
export const GOAL_PURITY = 150;

export const MAP_LAYOUT = [
  "TTTTTTTTTTTTTTTTTTTT",
  "TBB..T........T..O.T",
  "T....T........T....T",
  "TT.RTT........TTR.TT",
  "T..R............R..T",
  "RRRRRRRRRRRRRRRRRRRR",
  "T..R............R..T",
  "TT.RTT........TTR.TT",
  "T....T........T....T",
  "T..F.T........T..S.T",
  "T....T........T....T",
  "TTTTTTTTTTTTTTTTTTTT",
];
export const MAP_WIDTH = 20;
export const MAP_HEIGHT = 12;
export const TILE_SIZE = 40;
