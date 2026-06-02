"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import type { Player } from "@/types/player";
import { PlayerForm } from "@/components/player-form";
import { CardPreview } from "@/components/card-preview";
import { Button } from "@/components/ui/button";
import { exportNodeToPng } from "@/lib/export-png";

const defaultPlayer: Player = {
  rarity: "Золото",
  firstName: "Имя",
  lastName: "Фамилия",
  team: "Команда",
  birthDate: "1990-01-01",
  number: 99,
  height: 190,
  weight: 90,
  hand: "Левый хват",
  role: "Вратарь",
  seasons: [
    {
      team: "Команда",
      season: "2024-2025",
      league: "Лига",
      games: 99,
      conceded: 99,
      reliability: 0,
      goals: 0,
      assists: 0,
      points: 99,
      regularPlace: "1",
      playoffPlace: "2"
    }
  ],
  frontPhoto: "",
  backPhoto: ""
};

export default function HomePage() {
  const [player, setPlayer] = useState<Player>(defaultPlayer);
  const [loadingExport, setLoadingExport] = useState<"front" | "back" | null>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const lastSerializedPlayerRef = useRef(JSON.stringify(defaultPlayer));

  const handlePlayerChange = (nextPlayer: Player) => {
    const serialized = JSON.stringify(nextPlayer);
    if (serialized === lastSerializedPlayerRef.current) return;
    lastSerializedPlayerRef.current = serialized;
    setPlayer(nextPlayer);
  };

  const download = async (side: "front" | "back") => {
    const node = side === "front" ? frontRef.current : backRef.current;
    if (!node) return;
    setLoadingExport(side);
    try {
      await exportNodeToPng(node, `${player.lastName}_${side}.png`);
      toast.success(`Скачан ${side.toUpperCase()} PNG`);
    } catch {
      toast.error("Не удалось экспортировать PNG.");
    } finally {
      setLoadingExport(null);
    }
  };

  return (
    <main className="mx-auto max-w-[1700px] p-4 md:p-8">
      <div className="mb-5 rounded-xl border border-[#d0a53b]/40 bg-[#0d0f14] p-5">
        <h1 className="font-bebas text-3xl tracking-wide text-[#f0d07b] md:text-4xl">КАРТОЧКА ХОККЕИСТА</h1>
        <p className="mt-1 text-zinc-300">Создайте свою уникальную карточку</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div>
          <PlayerForm initialValue={player} onChange={handlePlayerChange} />
        </div>

        <div className="space-y-3">
          <CardPreview player={player} frontRef={frontRef} backRef={backRef} />
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => download("front")} disabled={loadingExport !== null}>
              {loadingExport === "front" ? "Экспорт..." : "Скачать карточку (PNG)"}
            </Button>
            <Button variant="outline" onClick={() => download("back")} disabled={loadingExport !== null}>
              {loadingExport === "back" ? "Экспорт..." : "Скачать обратную сторону (PNG)"}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
