import type { Player, Rarity } from "@/types/player";

const rarityColor: Record<Rarity, string> = {
  Золото: "#D4AF37",
  Серебро: "#C0C0C0",
  Бронза: "#CD7F32"
};

type Side = "front" | "back";

export async function renderCard(canvasEl: HTMLCanvasElement, player: Player, side: Side) {
  const fabricModule = await import("fabric");
  const { Canvas, Rect, Text, Gradient, Circle } = fabricModule;

  const canvas = new Canvas(canvasEl, {
    width: 744,
    height: 1039,
    selection: false
  });

  canvas.clear();
  const color = rarityColor[(player.rarity || "Золото") as Rarity];

  canvas.add(
    new Rect({
      left: 0,
      top: 0,
      width: 744,
      height: 1039,
      fill: new Gradient({
        type: "linear",
        gradientUnits: "pixels",
        coords: { x1: 0, y1: 0, x2: 744, y2: 1039 },
        colorStops: [
          { offset: 0, color: "#080c17" },
          { offset: 1, color: "#0d1934" }
        ]
      })
    })
  );

  canvas.add(
    new Rect({
      left: 16,
      top: 16,
      width: 712,
      height: 1007,
      rx: 24,
      ry: 24,
      stroke: color,
      strokeWidth: 6,
      fill: "rgba(255,255,255,0.02)"
    })
  );

  if (side === "front") {
    canvas.add(
      new Circle({ left: 540, top: 60, radius: 110, fill: "rgba(255,255,255,0.08)" }),
      new Text(String(player.number), {
        left: 42,
        top: 46,
        fontFamily: "Arial",
        fill: "#ffffff",
        fontWeight: "bold",
        fontSize: 118
      }),
      new Text(player.rarity, {
        left: 42,
        top: 185,
        fontFamily: "Arial",
        fill: color,
        fontWeight: "bold",
        fontSize: 38
      }),
      new Text(`${player.firstName}`.toUpperCase(), {
        left: 42,
        top: 812,
        fill: "#b9c9f0",
        fontSize: 36,
        fontFamily: "Arial"
      }),
      new Text(`${player.lastName}`.toUpperCase(), {
        left: 42,
        top: 850,
        fill: "#ffffff",
        fontWeight: "bold",
        fontSize: 64,
        fontFamily: "Arial"
      }),
      new Text(`${player.team} • ${player.role}`, {
        left: 42,
        top: 934,
        fill: "#d0d8eb",
        fontSize: 28,
        fontFamily: "Arial"
      }),
      new Text(player.hand, {
        left: 42,
        top: 972,
        fill: color,
        fontSize: 28,
        fontFamily: "Arial"
      })
    );
  } else {
    canvas.add(
      new Text(`${player.firstName} ${player.lastName}`.toUpperCase(), {
        left: 42,
        top: 50,
        fill: "#ffffff",
        fontSize: 48,
        fontWeight: "bold",
        fontFamily: "Arial"
      }),
      new Text(
        `Дата рождения: ${player.birthDate}\nРост: ${player.height} см\nВес: ${player.weight} кг\nКоманда: ${player.team}`,
        {
          left: 42,
          top: 140,
          fill: "#d3ddf9",
          fontSize: 28,
          lineHeight: 1.4,
          fontFamily: "Arial"
        }
      )
    );

    player.seasons.slice(0, 8).forEach((season, idx) => {
      canvas.add(
        new Text(
          `${season.season} ${season.team} (${season.league})  И:${season.games} Г:${season.goals} П:${season.assists} О:${season.points}`,
          {
            left: 42,
            top: 360 + idx * 70,
            fill: "#ffffff",
            fontSize: 24,
            fontFamily: "Arial"
          }
        )
      );
    });
  }

  if (side === "front" && player.frontPhoto) {
    const image = await fabricModule.FabricImage.fromURL(player.frontPhoto);
    image.set({
      left: 122,
      top: 230,
      scaleX: Math.min(1.1, 500 / image.width!),
      scaleY: Math.min(1.1, 500 / image.width!)
    });
    canvas.add(image);
  }

  if (side === "back" && player.backPhoto) {
    const image = await fabricModule.FabricImage.fromURL(player.backPhoto);
    image.set({
      left: 510,
      top: 110,
      scaleX: Math.min(0.85, 180 / image.width!),
      scaleY: Math.min(0.85, 180 / image.width!)
    });
    canvas.add(image);
  }

  canvas.renderAll();
  return canvas;
}
