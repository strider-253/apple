import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ShoppingCart, Briefcase, Coffee, Home, Car, Smartphone, Trophy, Skull, Map, Clock, Heart, Star } from 'lucide-react';
import { PHONES, HOUSING, TRANSPORT, JOBS, FOODS, GOAL_COST, GOAL_PURITY, MAP_LAYOUT, MAP_WIDTH, MAP_HEIGHT, TILE_SIZE, Phone, Housing, Transport } from './constants';

interface GameState {
  day: number;
  money: number;
  basePurity: number;
  sanity: number;
  phone: Phone;
  housing: Housing;
  transport: Transport;
  samsMembership: boolean;
  logs: string[];
  status: 'playing' | 'gameover' | 'victory';
  failReason?: string;
}

const getInitialState = (): GameState => ({
  day: 1,
  money: 1000,
  basePurity: 0,
  sanity: 80,
  phone: '二手安卓机',
  housing: '安卓房',
  transport: '挤公交',
  samsMembership: false,
  logs: ['游戏开始。你醒来，发现自己是一个100%的“安卓人”。', '目标：攒够100万，含果量达到150，搬到“真正的宜居城市”！'],
  status: 'playing'
});

const getTotalPurity = (state: GameState) => {
  return Math.max(0, state.basePurity 
    + PHONES[state.phone].purity 
    + HOUSING[state.housing].purity 
    + TRANSPORT[state.transport].purity
    + (state.samsMembership ? 5 : 0));
};

const EVENTS = [
  {
    name: '你被切麦了！',
    condition: (state: GameState) => state.phone !== '顶配iPhone',
    effect: (state: GameState) => {
      state.basePurity = Math.max(0, state.basePurity - 5);
      state.sanity -= 15;
      return '系统检测到你使用了“安卓麦”，你在高端辩论中被踢出。含果量-5，精神-15。';
    }
  },
  {
    name: '消费刺客',
    condition: (state: GameState) => state.samsMembership,
    effect: (state: GameState) => {
      state.money -= 800;
      state.sanity -= 20;
      return '强行分期购买山姆的瑞士卷，信用卡逾期。金钱-800，精神-20。';
    }
  },
  {
    name: '虚荣心暴涨',
    condition: (state: GameState) => state.transport !== '苹果车',
    effect: (state: GameState) => {
      if (Math.random() > 0.5) {
        state.basePurity += 10;
        return '在朋友圈发了租来的特斯拉方向盘照片，含果量临时+10！';
      } else {
        state.basePurity = Math.max(0, state.basePurity - 20);
        state.sanity -= 30;
        return '发特斯拉方向盘照片被发现是租的！社会性死亡，含果量大跌，精神-30！';
      }
    }
  },
  {
    name: '房东涨租',
    condition: (state: GameState) => state.housing === '安卓房',
    effect: (state: GameState) => {
      state.money -= 300;
      state.sanity -= 10;
      return '安卓房的房东突然要涨租金，你被迫交了300元，精神-10。';
    }
  },
  {
    name: '苹果发布会',
    condition: () => true,
    effect: (state: GameState) => {
      if (state.phone === '顶配iPhone') {
        state.sanity += 15;
        return '观看了凌晨的苹果发布会，作为尊贵的iPhone用户，你感到无比自豪，精神+15。';
      } else {
        state.sanity -= 10;
        return '观看了凌晨的苹果发布会，看着手里卡顿的安卓机，你感到一阵失落，精神-10。';
      }
    }
  },
  {
    name: '拼夕夕砍一刀',
    condition: (state: GameState) => state.phone === '二手安卓机',
    effect: (state: GameState) => {
      state.basePurity = Math.max(0, state.basePurity - 2);
      state.sanity -= 5;
      return '为了省钱在群里发拼夕夕砍一刀，被高端群友鄙视。含果量-2，精神-5。';
    }
  }
];

const getRandomEvent = (state: GameState) => {
  const availableEvents = EVENTS.filter(e => e.condition(state));
  if (availableEvents.length === 0) return null;
  return availableEvents[Math.floor(Math.random() * availableEvents.length)];
};

const formatTime = (mins: number) => {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const Tile = ({ type, x, y, housing, ...props }: { type: string, x: number, y: number, housing: Housing, [key: string]: any }) => {
  let bgClass = 'tile-grass';
  let content = '';
  let border = '';

  switch(type) {
    case 'T': bgClass = 'tile-grass'; content = '🌲'; break;
    case 'R': bgClass = 'tile-dirt'; break;
    case 'B':
      bgClass = 'tile-wood';
      content = housing === '安卓房' ? '🛏️' : housing === '精装公寓' ? '🛋️' : '👑';
      break;
    case 'O': bgClass = 'tile-office'; content = '🏢'; break;
    case 'F': bgClass = 'tile-factory'; content = '🏭'; break;
    case 'S': bgClass = 'tile-store'; content = '🏪'; break;
  }

  return (
    <div
      {...props}
      className={`absolute flex items-center justify-center text-2xl ${bgClass} ${border} shadow-inner`}
      style={{ width: TILE_SIZE, height: TILE_SIZE, left: x * TILE_SIZE, top: y * TILE_SIZE }}
    >
      {content}
    </div>
  );
};

const CHEN_FENG_SVG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' shape-rendering='crispEdges'%3E%3Crect x='5' y='1' width='6' height='2' fill='%232d3748'/%3E%3Crect x='4' y='2' width='1' height='4' fill='%232d3748'/%3E%3Crect x='11' y='2' width='1' height='4' fill='%232d3748'/%3E%3Crect x='5' y='3' width='6' height='5' fill='%23ffdbac'/%3E%3Crect x='5' y='5' width='1' height='1' fill='%231a202c'/%3E%3Crect x='10' y='5' width='1' height='1' fill='%231a202c'/%3E%3Crect x='4' y='5' width='2' height='2' fill='none' stroke='%231a202c' stroke-width='1'/%3E%3Crect x='10' y='5' width='2' height='2' fill='none' stroke='%231a202c' stroke-width='1'/%3E%3Crect x='6' y='5' width='4' height='1' fill='%231a202c'/%3E%3Crect x='5' y='8' width='6' height='5' fill='%234a5568'/%3E%3Crect x='4' y='8' width='1' height='4' fill='%234a5568'/%3E%3Crect x='11' y='8' width='1' height='4' fill='%234a5568'/%3E%3Crect x='5' y='13' width='2' height='2' fill='%231a202c'/%3E%3Crect x='9' y='13' width='2' height='2' fill='%231a202c'/%3E%3C/svg%3E";

const Player = ({ x, y, facing }: { x: number, y: number, facing: string }) => {
  return (
    <div
      className="absolute flex items-center justify-center transition-all duration-150 z-20"
      style={{ width: TILE_SIZE, height: TILE_SIZE, left: x * TILE_SIZE, top: y * TILE_SIZE }}
    >
      <img 
        src={CHEN_FENG_SVG} 
        alt="Player" 
        className={`w-10 h-10 relative ${facing === 'left' ? 'scale-x-[-1]' : ''} drop-shadow-md`} 
      />
    </div>
  );
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(getInitialState());
  const [pos, setPos] = useState({ x: 2, y: 2 });
  const [facing, setFacing] = useState('down');
  const [time, setTime] = useState(360); // 6:00 AM
  const [showModal, setShowModal] = useState<string | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.logs]);

  const passOut = () => {
    setGameState(s => {
      let newState = { ...s };
      newState.sanity -= 30;
      newState.money -= 100;
      newState.day += 1;
      newState.logs = [`【晕倒】你熬夜太晚晕倒了！被送回家，扣除¥100，精神-30。`, ...newState.logs];

      if (newState.sanity <= 0 || newState.money < 0) {
        newState.status = 'gameover';
        newState.failReason = newState.sanity <= 0 ? '精神崩溃！' : '破产！';
      }
      return newState;
    });
    setTime(360);
    setPos({ x: 2, y: 2 });
    setShowModal(null);
  };

  const advanceTime = (mins: number) => {
    setTime(t => {
      let newTime = t + mins;
      if (newTime >= 1560) { // 2:00 AM
        passOut();
        return 360;
      }
      return newTime;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      
      if (showModal || gameState.status !== 'playing') return;

      let dx = 0, dy = 0;
      if (e.key === 'ArrowUp' || e.key === 'w') { dy = -1; setFacing('up'); }
      else if (e.key === 'ArrowDown' || e.key === 's') { dy = 1; setFacing('down'); }
      else if (e.key === 'ArrowLeft' || e.key === 'a') { dx = -1; setFacing('left'); }
      else if (e.key === 'ArrowRight' || e.key === 'd') { dx = 1; setFacing('right'); }

      if (dx !== 0 || dy !== 0) {
        const nx = pos.x + dx;
        const ny = pos.y + dy;

        if (nx >= 0 && nx < MAP_WIDTH && ny >= 0 && ny < MAP_HEIGHT) {
          const tile = MAP_LAYOUT[ny][nx];
          if (tile === 'T') return; // Wall

          if (tile === 'B') { setShowModal('sleep'); return; }
          if (tile === 'O') { setShowModal('office'); return; }
          if (tile === 'F') { setShowModal('factory'); return; }
          if (tile === 'S') { setShowModal('store'); return; }

          setPos({ x: nx, y: ny });
          advanceTime(2); // 2 mins per step
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pos, showModal, gameState.status, time]);

  const handleWork = (job: typeof JOBS[0]) => {
    setGameState(s => {
      if (getTotalPurity(s) < job.reqPurity) return s;
      let newState = { ...s };
      newState.money += job.earn;
      newState.sanity += job.sanity;
      newState.logs = [`打工：${job.name}，赚取 ¥${job.earn}，精神 ${job.sanity}`, ...newState.logs];
      
      if (newState.sanity <= 0) {
        newState.status = 'gameover';
        newState.failReason = '精神崩溃！';
      }
      return newState;
    });
    advanceTime(120);
    setShowModal(null);
  };

  const handleSleep = () => {
    setGameState(s => {
      let newState = { ...s };
      const housingData = HOUSING[newState.housing];
      const transportData = TRANSPORT[newState.transport];

      newState.money -= housingData.rent;
      newState.money -= transportData.dailyCost;
      newState.sanity += housingData.sanity;
      newState.sanity += transportData.sanity;

      let dailyLogs = [`睡觉：房租 -¥${housingData.rent}，交通 -¥${transportData.dailyCost}`];

      if (Math.random() < 0.2) {
        const event = getRandomEvent(newState);
        if (event) {
          const eventLog = event.effect(newState);
          dailyLogs.unshift(`【夜间事件】${event.name}: ${eventLog}`);
        }
      }

      newState.logs = [...dailyLogs, ...newState.logs];
      newState.sanity = Math.min(100, Math.max(0, newState.sanity));
      newState.day += 1;

      if (newState.sanity <= 0 || newState.money < 0) {
        newState.status = 'gameover';
        newState.failReason = newState.sanity <= 0 ? '精神崩溃！' : '破产！';
      }

      return newState;
    });
    setTime(360);
    setPos({ x: 2, y: 2 });
    setShowModal(null);
  };

  const handleBuyFood = (food: typeof FOODS[0]) => {
    setGameState(s => {
      if (food.reqSams && !s.samsMembership) return s;
      if (s.money < food.cost) return s;

      let newState = { ...s };
      newState.money -= food.cost;
      newState.sanity = Math.min(100, newState.sanity + food.sanity);
      newState.basePurity += food.purity;
      newState.logs = [`消费：${food.name}，花费 ¥${food.cost}`, ...newState.logs];
      return newState;
    });
    advanceTime(30);
  };

  const handleUpgradePhone = (phone: Phone) => {
    setGameState(s => {
      const data = PHONES[phone];
      if (s.money < data.cost || s.phone === phone) return s;
      let newState = { ...s };
      newState.money -= data.cost;
      newState.phone = phone;
      newState.logs = [`升级装备：购买了 ${phone}，花费 ¥${data.cost}`, ...newState.logs];
      return newState;
    });
  };

  const handleUpgradeHousing = (housing: Housing) => {
    setGameState(s => {
      const data = HOUSING[housing];
      if (s.money < data.cost || s.housing === housing) return s;
      let newState = { ...s };
      newState.money -= data.cost;
      newState.housing = housing;
      newState.logs = [`阶层跃迁：搬入了 ${housing}，花费 ¥${data.cost}`, ...newState.logs];
      return newState;
    });
  };

  const handleUpgradeTransport = (transport: Transport) => {
    setGameState(s => {
      const data = TRANSPORT[transport];
      if (s.money < data.cost || s.transport === transport) return s;
      let newState = { ...s };
      newState.money -= data.cost;
      newState.transport = transport;
      newState.logs = [`阶层跃迁：购买了 ${transport}，花费 ¥${data.cost}`, ...newState.logs];
      return newState;
    });
  };

  const buySams = () => {
    setGameState(s => {
      if (s.money < 260 || s.samsMembership) return s;
      let newState = { ...s };
      newState.money -= 260;
      newState.samsMembership = true;
      newState.basePurity += 5;
      newState.logs = [`购买了山姆会员卡，花费 ¥260`, ...newState.logs];
      return newState;
    });
  };

  const handleVictory = () => {
    setGameState(s => {
      if (s.money < GOAL_COST || getTotalPurity(s) < GOAL_PURITY) return s;
      let newState = { ...s };
      newState.money -= GOAL_COST;
      newState.status = 'victory';
      return newState;
    });
  };

  const StoreModal = () => {
    const [tab, setTab] = useState('food');
    return (
      <div className="stardew-panel p-6 max-w-2xl w-full text-stone-800 relative">
        <h2 className="text-3xl font-bold mb-4 flex items-center gap-2 text-amber-900 border-b-4 border-amber-900/20 pb-2">
          <ShoppingCart size={32} /> 杂货铺与升级中心
        </h2>
        
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {['food', 'phone', 'housing', 'transport', 'goal'].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-t-lg font-bold border-2 border-b-0 transition-colors ${tab === t ? 'bg-amber-100 border-amber-700 text-amber-900' : 'bg-stone-200 border-stone-400 text-stone-600 hover:bg-stone-100'}`}>
              {t === 'food' ? '食物' : t === 'phone' ? '手机' : t === 'housing' ? '住房' : t === 'transport' ? '交通' : '终极目标'}
            </button>
          ))}
        </div>

        <div className="h-[280px] overflow-y-auto pr-2 bg-amber-50/50 p-4 rounded-lg border-2 border-amber-900/10">
          {tab === 'food' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FOODS.map(food => (
                <button key={food.name} disabled={gameState.money < food.cost || (food.reqSams && !gameState.samsMembership)} onClick={() => handleBuyFood(food)} className="stardew-btn p-3 text-left flex flex-col gap-2 h-full">
                  <div className="flex justify-between font-bold text-lg">
                    <span>{food.name}</span>
                    <span className="text-red-700">-¥{food.cost}</span>
                  </div>
                  <img src={food.img} alt={food.name} className="w-full h-24 object-cover rounded border-2 border-amber-900/20" referrerPolicy="no-referrer" />
                  <div className="text-sm text-stone-700 flex-1">
                    {food.desc}
                  </div>
                  <div className="text-sm font-bold text-green-700 bg-green-100 px-2 py-1 rounded inline-block self-start">
                    精神 +{food.sanity}
                  </div>
                  {food.reqSams && !gameState.samsMembership && <div className="text-xs text-red-600 font-bold bg-red-100 px-2 py-1 rounded">需要山姆会员卡</div>}
                </button>
              ))}
              {!gameState.samsMembership && (
                <button disabled={gameState.money < 260} onClick={buySams} className="stardew-btn p-3 text-left flex flex-col gap-2 h-full border-blue-600 bg-blue-100">
                  <div className="flex justify-between font-bold text-lg text-blue-900">
                    <span>办理山姆会员卡</span>
                    <span className="text-red-700">-¥260</span>
                  </div>
                  <div className="text-sm text-blue-800 flex-1">解锁高端消费，含果量 +5</div>
                </button>
              )}
            </div>
          )}
          {tab === 'phone' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(PHONES) as Phone[]).map(p => (
                <button key={p} disabled={gameState.money < PHONES[p].cost || gameState.phone === p} onClick={() => handleUpgradePhone(p)} className="stardew-btn p-3 text-left flex flex-col gap-2 h-full">
                  <div className="flex justify-between font-bold text-lg">
                    <span>{p} {gameState.phone === p ? '(已装备)' : ''}</span>
                    {gameState.phone !== p && <span className="text-red-700">-¥{PHONES[p].cost}</span>}
                  </div>
                  <img src={PHONES[p].img} alt={p} className="w-full h-24 object-cover rounded border-2 border-amber-900/20" referrerPolicy="no-referrer" />
                  <div className="text-sm text-stone-700 flex-1">{PHONES[p].desc}</div>
                  <div className="text-sm font-bold text-blue-700 bg-blue-100 px-2 py-1 rounded self-start">含果量 +{PHONES[p].purity}</div>
                </button>
              ))}
            </div>
          )}
          {tab === 'housing' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(HOUSING) as Housing[]).map(h => (
                <button key={h} disabled={gameState.money < HOUSING[h].cost || gameState.housing === h} onClick={() => handleUpgradeHousing(h)} className="stardew-btn p-3 text-left flex flex-col gap-2 h-full">
                  <div className="flex justify-between font-bold text-lg">
                    <span>{h} {gameState.housing === h ? '(已装备)' : ''}</span>
                    {gameState.housing !== h && <span className="text-red-700">-¥{HOUSING[h].cost}</span>}
                  </div>
                  <img src={HOUSING[h].img} alt={h} className="w-full h-24 object-cover rounded border-2 border-amber-900/20" referrerPolicy="no-referrer" />
                  <div className="text-sm text-stone-700 flex-1">{HOUSING[h].desc}</div>
                  <div className="flex gap-2 text-sm font-bold">
                    <span className="bg-stone-200 px-2 py-1 rounded text-stone-700">日租 ¥{HOUSING[h].rent}</span>
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">含果量 +{HOUSING[h].purity}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
          {tab === 'transport' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(TRANSPORT) as Transport[]).map(t => (
                <button key={t} disabled={gameState.money < TRANSPORT[t].cost || gameState.transport === t} onClick={() => handleUpgradeTransport(t)} className="stardew-btn p-3 text-left flex flex-col gap-2 h-full">
                  <div className="flex justify-between font-bold text-lg">
                    <span>{t} {gameState.transport === t ? '(已装备)' : ''}</span>
                    {gameState.transport !== t && <span className="text-red-700">-¥{TRANSPORT[t].cost}</span>}
                  </div>
                  <img src={TRANSPORT[t].img} alt={t} className="w-full h-24 object-cover rounded border-2 border-amber-900/20" referrerPolicy="no-referrer" />
                  <div className="text-sm text-stone-700 flex-1">{TRANSPORT[t].desc}</div>
                  <div className="flex gap-2 text-sm font-bold">
                    <span className="bg-stone-200 px-2 py-1 rounded text-stone-700">日耗 ¥{TRANSPORT[t].dailyCost}</span>
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">含果量 +{TRANSPORT[t].purity}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
          {tab === 'goal' && (
            <div className="flex flex-col gap-4 h-full justify-center items-center text-center bg-yellow-50 rounded-xl p-8 border-4 border-yellow-200">
              <Trophy size={64} className="text-yellow-500 mb-2 drop-shadow-md" />
              <h3 className="text-2xl font-bold text-yellow-900">购买机票与资产证明</h3>
              <p className="text-stone-700 mb-4 max-w-sm">搬到“真正的宜居城市”，彻底摆脱安卓人的命运。这是你最终的梦想。</p>
              <button 
                disabled={gameState.money < GOAL_COST || getTotalPurity(gameState) < GOAL_PURITY}
                onClick={handleVictory}
                className="stardew-btn px-8 py-4 text-xl flex flex-col items-center gap-2"
              >
                <span>达成阶层跃迁</span>
                <span className="text-sm font-normal">需要: ¥{GOAL_COST.toLocaleString()} & 🍎 {GOAL_PURITY}</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-between items-center pt-4 border-t-4 border-amber-900/20">
          <div className="text-xl font-bold text-amber-900 bg-amber-100 px-4 py-2 rounded-lg border-2 border-amber-900/20">
            当前资金: ¥{gameState.money}
          </div>
          <button onClick={() => setShowModal(null)} className="stardew-btn px-6 py-2 text-lg">离开</button>
        </div>
      </div>
    );
  };

  const WorkModal = ({ type }: { type: 'factory' | 'office' }) => {
    const jobs = type === 'factory' ? JOBS.slice(0, 2) : JOBS.slice(2);
    const title = type === 'factory' ? '🏭 进厂打工' : '🏢 高级写字楼';

    return (
      <div className="stardew-panel p-6 max-w-md w-full text-stone-800">
        <h2 className="text-3xl font-bold mb-6 text-amber-900 border-b-4 border-amber-900/20 pb-2">{title}</h2>
        <div className="flex flex-col gap-4 mb-6">
          {jobs.map(job => (
            <button
              key={job.name}
              disabled={getTotalPurity(gameState) < job.reqPurity}
              onClick={() => handleWork(job)}
              className="stardew-btn p-4 text-left flex flex-col gap-2"
            >
              <div className="flex justify-between font-bold text-xl">
                <span>{job.name}</span>
                <span className="text-green-700">+¥{job.earn}</span>
              </div>
              <div className="text-sm text-stone-700">{job.desc}</div>
              <div className="flex justify-between items-center mt-1">
                <span className="bg-stone-200 px-2 py-1 rounded text-xs font-bold text-stone-600">消耗 2 小时 | 精神 {job.sanity}</span>
                {getTotalPurity(gameState) < job.reqPurity && <span className="text-red-600 font-bold text-xs bg-red-100 px-2 py-1 rounded">需含果量 {job.reqPurity}</span>}
              </div>
            </button>
          ))}
        </div>
        <div className="flex justify-end pt-4 border-t-4 border-amber-900/20">
          <button onClick={() => setShowModal(null)} className="stardew-btn px-6 py-2 text-lg">离开</button>
        </div>
      </div>
    );
  };

  const SleepModal = () => (
    <div className="stardew-panel p-6 max-w-sm w-full text-stone-800 text-center">
      <h2 className="text-3xl font-bold mb-4 flex items-center justify-center gap-2 text-amber-900"><Home size={32} /> 休息</h2>
      <p className="mb-6 text-lg text-stone-700">结束这一天并睡觉？<br/><span className="text-sm text-stone-500 block mt-2">(将扣除房租和交通费，并恢复精神)</span></p>
      <div className="flex gap-4 justify-center">
        <button onClick={() => setShowModal(null)} className="stardew-btn px-6 py-2 text-lg bg-stone-300 border-stone-500 text-stone-700 hover:bg-stone-200">取消</button>
        <button onClick={handleSleep} className="stardew-btn px-6 py-2 text-lg bg-green-500 border-green-700 text-white hover:bg-green-400">睡觉</button>
      </div>
    </div>
  );

  if (gameState.status === 'gameover') {
    return (
      <div className="min-h-screen bg-stone-900 text-red-500 p-8 flex flex-col items-center justify-center game-container">
        <div className="stardew-panel p-12 flex flex-col items-center max-w-2xl w-full text-center border-red-900 bg-red-50">
          <Skull size={80} className="mb-6 animate-pulse text-red-700" />
          <h1 className="text-6xl font-bold mb-4 text-red-900">GAME OVER</h1>
          <p className="text-2xl mb-8 text-red-800">{gameState.failReason}</p>
          <div className="bg-red-100 p-6 mb-8 rounded-xl border-4 border-red-200 text-red-900 w-full text-xl font-bold">
            <p className="mb-2">存活天数: <span className="text-red-600">{gameState.day}</span></p>
            <p className="mb-2">最终含果量: <span className="text-red-600">{getTotalPurity(gameState)}</span></p>
            <p>最终资产: <span className="text-red-600">¥{gameState.money}</span></p>
          </div>
          <button 
            className="stardew-btn px-10 py-4 text-2xl bg-red-600 border-red-800 text-white hover:bg-red-500"
            onClick={() => { setGameState(getInitialState()); setTime(360); setPos({x:2, y:2}); }}
          >
            重新投胎
          </button>
        </div>
      </div>
    );
  }

  if (gameState.status === 'victory') {
    return (
      <div className="min-h-screen bg-stone-900 text-yellow-400 p-8 flex flex-col items-center justify-center game-container">
        <div className="stardew-panel p-12 flex flex-col items-center max-w-2xl w-full text-center">
          <Trophy size={80} className="mb-6 animate-bounce text-yellow-500 drop-shadow-lg" />
          <h1 className="text-6xl font-bold mb-4 text-amber-900">阶层跃迁成功！</h1>
          <p className="text-xl mb-8 text-stone-700 leading-relaxed">
            你成功攒够了机票和资产证明，带着顶配iPhone、特斯拉和山姆会员卡，
            搬到了“真正的宜居城市”。你站在城市之巅，俯视着底下的“安卓人”，
            发出了纯正的“苹果笑声”。
          </p>
          <div className="bg-amber-100 p-6 mb-8 rounded-xl border-4 border-amber-200 text-amber-900 w-full text-xl font-bold">
            <p className="mb-2">耗费天数: <span className="text-amber-700">{gameState.day}</span></p>
            <p>最终含果量: <span className="text-amber-700">{getTotalPurity(gameState)}</span></p>
          </div>
          <button 
            className="stardew-btn px-10 py-4 text-2xl"
            onClick={() => { setGameState(getInitialState()); setTime(360); setPos({x:2, y:2}); }}
          >
            再玩一次
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center p-4 font-sans game-container">
      <div className="stardew-panel overflow-hidden flex flex-col p-0 relative" style={{ width: 800, height: 600 }}>
        
        {/* Top Bar */}
        <div className="bg-amber-800 text-amber-50 p-3 flex justify-between items-center shadow-md z-10 border-b-4 border-amber-950">
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-1 bg-amber-950/60 px-3 py-1.5 rounded-lg border-2 border-amber-900/50 shadow-inner" title="金钱">
              <span className="text-yellow-400 font-bold">¥</span> <span className="font-bold text-lg">{gameState.money}</span>
            </div>
            <div className="flex items-center gap-2 bg-amber-950/60 px-3 py-1.5 rounded-lg border-2 border-amber-900/50 shadow-inner" title="精神状态">
              <span>🧠</span>
              <div className="w-24 h-4 bg-stone-900 rounded-full overflow-hidden border-2 border-stone-700">
                <div className={`h-full transition-all ${gameState.sanity < 30 ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`} style={{ width: `${gameState.sanity}%` }} />
              </div>
            </div>
            <div className="flex items-center gap-1 bg-amber-950/60 px-3 py-1.5 rounded-lg border-2 border-amber-900/50 shadow-inner" title="含果量">
              <span>🍎</span> <span className="font-bold text-lg">{getTotalPurity(gameState)}</span>
            </div>
          </div>
          <div className="text-right bg-amber-950/60 px-4 py-1.5 rounded-lg font-bold tracking-wider flex items-center gap-2 border-2 border-amber-900/50 shadow-inner text-lg">
            <Clock size={20} className="text-amber-300" /> DAY {gameState.day} | {formatTime(time)}
          </div>
        </div>

        {/* Game Area */}
        <div className="flex-1 relative bg-stone-800 overflow-hidden flex items-center justify-center shadow-inner">
          <div className="relative shadow-2xl border-4 border-stone-900" style={{ width: MAP_WIDTH * TILE_SIZE, height: MAP_HEIGHT * TILE_SIZE, backgroundColor: '#4ade80' }}>
            {/* Render Tiles */}
            {MAP_LAYOUT.map((row, y) => row.split('').map((tile, x) => (
              <Tile key={`${x}-${y}`} type={tile} x={x} y={y} housing={gameState.housing} />
            )))}
            {/* Render Player */}
            <Player x={pos.x} y={pos.y} facing={facing} />
          </div>
        </div>

        {/* Bottom Log Bar */}
        <div className="h-32 bg-stone-900 text-stone-300 p-4 overflow-y-auto text-sm border-t-4 border-amber-950 flex flex-col gap-1 shadow-inner">
          <div ref={logEndRef} />
          {gameState.logs.slice(0, 15).map((log, i) => (
            <div key={i} className={`${i === 0 ? 'text-white font-bold text-base' : 'opacity-70'} ${log.includes('【') ? 'text-amber-400' : ''}`}>
              {i === 0 ? '> ' : '  '}{log}
            </div>
          ))}
        </div>

        {/* Modals Overlay */}
        {showModal && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
             {showModal === 'sleep' && <SleepModal />}
             {showModal === 'factory' && <WorkModal type="factory" />}
             {showModal === 'office' && <WorkModal type="office" />}
             {showModal === 'store' && <StoreModal />}
          </div>
        )}
      </div>
      
      {/* Instructions */}
      <div className="fixed bottom-4 right-4 text-amber-900 text-sm stardew-panel p-4 pointer-events-none shadow-xl">
        <p className="font-bold mb-2 text-base border-b-2 border-amber-900/20 pb-1">操作指南：</p>
        <p className="flex items-center gap-2 mb-1"><span className="bg-amber-100 px-1 rounded border border-amber-900/30">WASD</span> 移动</p>
        <p className="flex items-center gap-2"><span className="bg-amber-100 px-1 rounded border border-amber-900/30">撞击建筑</span> 互动</p>
      </div>
    </div>
  );
}