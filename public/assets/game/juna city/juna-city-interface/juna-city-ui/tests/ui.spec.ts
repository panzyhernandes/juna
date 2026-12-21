import { test, expect } from "@playwright/test";
test("HUD, compra, inventário, mapa e preferências", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("canvas")).toBeVisible();
  await page.getByRole("button", { name: "Loja", exact: true }).click();
  await page.getByRole("button", { name: /Comprar Lenço/ }).click();
  await expect(page.getByRole("dialog")).toContainText("85");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Inventário", exact: true }).click();
  await page.getByRole("button", { name: "Acessórios", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Lenço de seda");
  await page.getByRole("button", { name: "Sapatos", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("Nenhuma peça");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Mapa", exact: true }).click();
  await page.getByRole("button", { name: "Ateliê da Lia" }).click();
  await page.getByRole("button", { name: "Marcar destino" }).click();
  await page.getByRole("button", { name: "Ajustes", exact: true }).click();
  await page.getByLabel("Reduzir animações").check();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Perfil", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText("85");
});
test("missão via Phaser, resgate e HUD móvel", async ({ page }) => {
  await page.setViewportSize({ width: 960, height: 640 });
  await page.goto("/");
  await expect(page.locator("canvas")).toBeVisible();
  // Move toward Lia via touch/click then use the scene keyboard binding.
  await page.waitForFunction(
    () => document.querySelector("canvas")?.width === 960,
  );
  await page.waitForTimeout(700);
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(1150);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Conhecer a coleção" }).click();
  await page.setViewportSize({ width: 390, height: 760 });
  await page.getByRole("button", { name: "Missões", exact: true }).click();
  await page.getByRole("button", { name: "Resgatar recompensa" }).click();
  await expect(page.getByRole("dialog")).toContainText("Resgatada");
  await expect(page.getByRole("dialog")).toContainText("20 moedas");
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Abrir perfil e carteira" }),
  ).toContainText("140");
  await expect(
    page.getByRole("button", { name: "Inventário", exact: true }),
  ).toBeInViewport();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});
test("resposta sem confirmação mantém saldo e permite repetir com a mesma chave", async ({
  page,
}) => {
  await page.route("**/demo/services.ts", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
 export function developmentAccount(){return {visit(){},api:{
 read:async()=>({player:{name:'Teste'},balance:50,inventory:[],quests:[],offers:[{id:'item',name:'Teste',price:10,category:'Bolsas'}]}),
 transact:async(a,k)=>{window.keysUsed=[...(window.keysUsed||[]),k];return {confirmed:false,id:'',message:'compra aceita'}}
 }}}
 `,
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Loja", exact: true }).click();
  const buy = page.getByRole("button", { name: "Comprar Teste por 10 moedas" });
  await buy.click();
  await expect(page.getByRole("dialog")).toContainText(
    "Operação sem confirmação",
  );
  await buy.click();
  const keys: string[] = await page.evaluate(() =>
    Reflect.get(window, "keysUsed"),
  );
  expect(keys).toHaveLength(2);
  expect(keys[0]).toBe(keys[1]);
  await expect(page.getByRole("dialog").locator(".jc-money")).toHaveText("✦50");
});
