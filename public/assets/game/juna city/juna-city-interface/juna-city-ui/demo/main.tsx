import { createRoot } from "react-dom/client";
import { useLayoutEffect, useRef } from "react";
import { GameHUD, createJunaBridge } from "../src";
import { developmentAccount } from "./services";
import { startGame, plaza } from "./game";
if (!import.meta.env.DEV)
  throw Error("Demonstração exclusiva do desenvolvimento.");
const account = developmentAccount(),
  bridge = createJunaBridge({
    district: "Distrito da Moda",
    mapImage: plaza,
    dialogue: null,
    markers: [
      { id: "boutique", name: "Boutique Juna", kind: "local", x: 14, y: 29 },
      { id: "atelier", name: "Ateliê da Lia", kind: "missão", x: 63, y: 40 },
    ],
    player: { x: 45, y: 50 },
  });
function Demo() {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const game = startGame(ref.current!, bridge, account.visit);
    return () => game.destroy(true);
  }, []);
  return (
    <div className="jc-stage">
      <div ref={ref} className="jc-world" aria-label="Mundo de Juna City" />
      <GameHUD bridge={bridge} services={account.api} />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Demo />);
