"use client";

import type { Player } from "@/types/player";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CARD_HEIGHT_PX, CARD_WIDTH_PX, FRONT_PHOTO_ASPECT } from "@/lib/card-layout";

type Props = {
  player: Player;
  frontRef: React.RefObject<HTMLDivElement>;
  backRef: React.RefObject<HTMLDivElement>;
};

const rarityAccent = {
  Золото: {
    border: "border-[#d0a53b]",
    glow: "shadow-[0_0_24px_rgba(214,169,71,0.26)]",
    chip: "bg-[#e8c15d] text-[#6b4a12]"
  },
  Серебро: {
    border: "border-[#9ea7b7]",
    glow: "shadow-[0_0_24px_rgba(173,180,195,0.3)]",
    chip: "bg-[#d9dee7] text-[#4f5a6b]"
  },
  Бронза: {
    border: "border-[#a56a45]",
    glow: "shadow-[0_0_24px_rgba(170,108,71,0.3)]",
    chip: "bg-[#d59a73] text-[#6f3f22]"
  }
} as const;

const medalByPlace = { "": "", "1": "🥇", "2": "🥈", "3": "🥉", "-": "" } as const;
const cupByPlace = { "": "", "1": "🏆", "2": "🏆", "3": "🏆", "-": "" } as const;
const toStat = (value: number | undefined, fallback = "0") => (value === undefined ? fallback : String(value));
const cupColorByPlace = { "": "text-zinc-500", "1": "text-yellow-400", "2": "text-zinc-300", "3": "text-amber-600", "-": "text-zinc-500" } as const;

export function CardPreview({ player, frontRef, backRef }: Props) {
  const isGoalie = player.role === "Вратарь";
  const accent = rarityAccent[(player.rarity || "Золото") as keyof typeof rarityAccent];
  const showGoalieGoals = player.seasons.some((season) => season.goals !== undefined);
  const showGoalieAssists = player.seasons.some((season) => season.assists !== undefined);
  const showGoaliePoints = player.seasons.some((season) => season.points !== undefined);
  const goalieColumnCount = 6 + Number(showGoalieGoals) + Number(showGoalieAssists) + Number(showGoaliePoints);
  const goalieGridStyle = { gridTemplateColumns: `repeat(${goalieColumnCount}, minmax(0, 1fr))` };

  const totalGames = player.seasons.reduce((acc, season) => acc + season.games, 0);
  const totalGoals = player.seasons.reduce((acc, season) => acc + (season.goals ?? 0), 0);
  const totalAssists = player.seasons.reduce((acc, season) => acc + (season.assists ?? 0), 0);
  const totalPoints = player.seasons.reduce((acc, season) => acc + (season.points ?? 0), 0);
  const totalConceded = player.seasons.reduce((acc, season) => acc + (season.conceded ?? 0), 0);
  const avgReliability = player.seasons.length
    ? (player.seasons.reduce((acc, season) => acc + (season.reliability ?? 0), 0) / player.seasons.length).toFixed(2)
    : "0.00";

  return (
    <Card className="overflow-hidden border-slate-200 bg-white">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Предпросмотр карточки</CardTitle>
          <div className="flex gap-2 text-xs font-semibold">
            <span className={`rounded px-3 py-1 ${rarityAccent.Золото.chip}`}>Золото</span>
            <span className={`rounded px-3 py-1 ${rarityAccent.Серебро.chip}`}>Серебро</span>
            <span className={`rounded px-3 py-1 ${rarityAccent.Бронза.chip}`}>Бронза</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <div ref={frontRef} className={`mx-auto overflow-hidden rounded-[28px] border-2 ${accent.border} ${accent.glow} bg-[#0b0c10] p-[6px]`} style={{ width: CARD_WIDTH_PX, height: CARD_HEIGHT_PX }}>
            <div className="relative grid h-full grid-rows-[auto_auto_auto_auto_auto_auto] gap-1 rounded-[22px] border border-[#efc968] p-3 text-white" style={{ background: "linear-gradient(160deg,#121418 0%,#090b10 58%,#0f0f0f 100%)" }}>
              <div className="pointer-events-none absolute inset-0 rounded-[22px] opacity-35" style={{ backgroundImage: "repeating-linear-gradient(140deg, rgba(214,169,71,0.26) 0 2px, transparent 2px 22px)" }} />
              <div className="relative z-10 mb-1 flex justify-end">
                <div className="text-right">
                  <p className="font-bebas text-[48px] leading-[0.9] text-[#f6df9d]">{player.number}</p>
                  <p className="font-bebas mt-0 text-[12px] uppercase leading-none tracking-wide text-[#e2c889]">{player.role}</p>
                </div>
              </div>
              <div className="relative z-10 w-full rounded-[16px] border border-[#c89e3d]/70 bg-black/45 p-[3px]">
                <div className="w-full overflow-hidden rounded-[12px]" style={{ aspectRatio: `${FRONT_PHOTO_ASPECT}` }}>
                  {player.frontPhoto ? (
                    <img src={player.frontPhoto} alt="Лицевое фото" className="h-full w-full scale-[1.04] object-cover object-top" />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[radial-gradient(circle,#2f2f2f_0%,#0f0f10_60%)] text-sm text-zinc-300">Лицевое фото</div>
                  )}
                </div>
              </div>
              <div className="relative z-10 mx-1 rounded-[24px] border-2 border-[#d0a53b] bg-[#090b0ff0] px-3 py-2 text-center">
                <p className="font-bebas text-[27px] uppercase leading-[0.95] text-[#f6e1a0]">{player.firstName}</p>
                <p className="font-bebas text-[27px] uppercase leading-[0.95] text-[#f6e1a0]">{player.lastName}</p>
                <p className="font-bebas text-[10px] uppercase tracking-wide text-[#d8c89a]">{player.team}</p>
              </div>
              <div className="relative z-10 grid grid-cols-4 gap-1 text-center">
                <div><p className="font-bebas text-[9px] uppercase text-[#d5b669]">Игры</p><p className="font-bebas text-[23px] leading-none">{totalGames}</p></div>
                {isGoalie ? (<><div><p className="font-bebas text-[9px] uppercase text-[#d5b669]">Надёжность</p><p className="font-bebas text-[23px] leading-none">{avgReliability}</p></div><div><p className="font-bebas text-[9px] uppercase text-[#d5b669]">Пропущено</p><p className="font-bebas text-[23px] leading-none">{totalConceded}</p></div><div><p className="font-bebas text-[9px] uppercase text-[#d5b669]">Очки</p><p className="font-bebas text-[23px] leading-none">{totalPoints}</p></div></>) : (<><div><p className="font-bebas text-[9px] uppercase text-[#d5b669]">Голы</p><p className="font-bebas text-[23px] leading-none">{totalGoals}</p></div><div><p className="font-bebas text-[9px] uppercase text-[#d5b669]">Передачи</p><p className="font-bebas text-[23px] leading-none">{totalAssists}</p></div><div><p className="font-bebas text-[9px] uppercase text-[#d5b669]">Очки</p><p className="font-bebas text-[23px] leading-none">{totalPoints}</p></div></>)}
              </div>
              <div className="relative z-10 grid grid-cols-4 rounded-[12px] border border-[#d0a53b] bg-[#090b0ff0] p-1 text-center">
                <div className="border-r border-[#d0a53b]/40 px-1"><p className="font-bebas text-[7px] uppercase text-[#d5b669]">Дата рождения</p><p className="font-bebas text-[12px]">{player.birthDate || "-"}</p></div>
                <div className="border-r border-[#d0a53b]/40 px-1"><p className="font-bebas text-[7px] uppercase text-[#d5b669]">Рост</p><p className="font-bebas text-[12px]">{player.height}</p></div>
                <div className="border-r border-[#d0a53b]/40 px-1"><p className="font-bebas text-[7px] uppercase text-[#d5b669]">Вес</p><p className="font-bebas text-[12px]">{player.weight}</p></div>
                <div className="px-1"><p className="font-bebas text-[7px] uppercase text-[#d5b669]">Хват</p><p className="font-bebas text-[12px]">{player.hand.replace(" хват", "")}</p></div>
              </div>
              <div className="relative z-10 mx-auto w-[82px] rounded-[10px] border border-[#d0a53b] bg-[#0a0d12] py-[1px] text-center">
                <p className="font-bebas text-[15px] leading-none text-[#f6df9d]">№ {player.number}</p>
              </div>
            </div>
          </div>

          <div ref={backRef} className={`mx-auto overflow-hidden rounded-[28px] border-2 ${accent.border} ${accent.glow} bg-[#0b0c10] p-[6px]`} style={{ width: CARD_WIDTH_PX, height: CARD_HEIGHT_PX }}>
            <div className="relative h-full rounded-[22px] border border-[#efc968] p-3 text-white" style={{ background: "linear-gradient(160deg,#121418 0%,#090b10 58%,#0f0f0f 100%)" }}>
              <div className="pointer-events-none absolute inset-0 rounded-[22px] opacity-28" style={{ backgroundImage: "repeating-linear-gradient(140deg, rgba(214,169,71,0.22) 0 2px, transparent 2px 20px)" }} />
              {player.backPhoto ? <img src={player.backPhoto} alt="Фон обратной стороны" className="absolute inset-0 h-full w-full object-cover opacity-15" /> : null}
              <div className="relative z-10 mb-2 flex items-start justify-between">
                <div>
                  <p className="font-bebas text-[17px] uppercase leading-tight text-[#f6df9d]">{player.firstName} {player.lastName}</p>
                  <p className="font-bebas text-[12px] uppercase tracking-wide text-[#d8c89a]">{player.team}</p>
                </div>
                <p className="font-bebas text-[18px] text-[#f6df9d]">№ {player.number}</p>
              </div>
              <div className="relative z-10 rounded-lg border border-white/15 bg-[#090b0fe8] text-[9px]">
                <div className={`grid ${isGoalie ? "" : "grid-cols-7"} border-b border-[#d0a53b]/40 px-2 py-2 font-semibold uppercase tracking-wide text-[#d5b669]`} style={isGoalie ? goalieGridStyle : undefined}>
                  <span>Сезон</span><span>Команда</span><span>Лига</span><span>Игры</span>
                  {isGoalie ? null : <span>Голы</span>}
                  {isGoalie ? null : <span>Передачи</span>}
                  {isGoalie ? null : <span>Очки</span>}
                  {isGoalie ? <span>Пропущено</span> : null}
                  {isGoalie ? <span>Надёжность</span> : null}
                  {isGoalie && showGoalieGoals ? <span>Голы</span> : null}
                  {isGoalie && showGoalieAssists ? <span>Передачи</span> : null}
                  {isGoalie && showGoaliePoints ? <span>Очки</span> : null}
                </div>
                {player.seasons.map((season, index) => (
                  <div key={`${season.season}-${index}`} className={`grid ${isGoalie ? "" : "grid-cols-7"} border-b border-white/5 px-2 py-2 last:border-b-0 text-zinc-200`} style={isGoalie ? goalieGridStyle : undefined}>
                    <span>{season.season}</span><span>{season.team}</span><span>{season.league}</span><span>{season.games}</span>
                    {isGoalie ? null : <span>{toStat(season.goals)}</span>}
                    {isGoalie ? null : <span>{toStat(season.assists)}</span>}
                    {isGoalie ? null : <span>{toStat(season.points)}</span>}
                    {isGoalie ? <span>{toStat(season.conceded)}</span> : null}
                    {isGoalie ? <span>{(season.reliability ?? 0).toFixed(2)}</span> : null}
                    {isGoalie && showGoalieGoals ? <span>{toStat(season.goals)}</span> : null}
                    {isGoalie && showGoalieAssists ? <span>{toStat(season.assists)}</span> : null}
                    {isGoalie && showGoaliePoints ? <span>{toStat(season.points)}</span> : null}
                  </div>
                ))}
              </div>
              <div className="relative z-10 mt-3 rounded-lg border border-[#d0a53b]/45 bg-[#090b0fe8]">
                <p className="font-bebas py-1 text-center text-[16px] uppercase text-[#f0d07b]">Достижения</p>
                <div className="font-bebas grid grid-cols-3 border-t border-[#d0a53b]/35 text-[10px] uppercase tracking-wide text-[#d5b669]">
                  <p className="px-2 py-1">Сезон</p>
                  <p className="border-l border-[#d0a53b]/30 px-2 py-1">Место в регулярном чемпионате</p>
                  <p className="border-l border-[#d0a53b]/30 px-2 py-1">Место в плей-офф</p>
                </div>
                {player.seasons.map((season, index) => (
                  <div key={`${season.team}-${index}`} className="grid grid-cols-3 border-t border-white/10 text-[12px]">
                    <p className="px-2 py-1">{season.season}</p>
                    <p className="font-bebas border-l border-white/10 px-2 py-1"><span className="mr-1">{medalByPlace[season.regularPlace]}</span><span>{season.regularPlace === "-" ? "" : season.regularPlace}</span></p>
                    <p className={`font-bebas border-l border-white/10 px-2 py-1 ${cupColorByPlace[season.playoffPlace]}`}><span className="mr-1">{cupByPlace[season.playoffPlace]}</span><span className="text-white">{season.playoffPlace === "-" ? "" : season.playoffPlace}</span></p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
