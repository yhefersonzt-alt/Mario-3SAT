import { expect, test, type Page } from '@playwright/test';
import { route } from '../routes.ts';

async function open(page: Page) {
  await page.goto('./');
  await expect(page.locator('#game')).toHaveAttribute('data-state','menu');
  await expect(page.locator('#game canvas')).toBeVisible();
}

for (const [width,height] of [[1366,768],[1920,1080]]) {
  test('Menú, ayuda y controles a '+width+'×'+height,async ({page},info)=>{
    await page.setViewportSize({width,height});
    await open(page);
    const bounds=await page.locator('#game canvas').boundingBox();
    expect(bounds!.width/bounds!.height).toBeCloseTo(400/224,2);
    await page.screenshot({path:info.outputPath('menu.png')});
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await page.getByRole('button',{name:/1-2/}).click();
    const game=page.locator('#game');
    await expect(game).toHaveAttribute('data-world','2');
    await expect(game).toHaveAttribute('data-state','play');
    await page.keyboard.down('ArrowRight');
    await expect.poll(async()=>Number(await game.getAttribute('data-x'))).toBeGreaterThan(55);
    await page.keyboard.up('ArrowRight');
    await page.keyboard.press('Escape');
    await expect(game).toHaveAttribute('data-state','paused');
    await page.getByRole('button',{name:'CONTINUAR'}).click();
    await page.keyboard.press('Tab');
    await page.keyboard.press('r');
    await expect(game).toHaveAttribute('data-values','-----');
    await expect(game).toHaveAttribute('data-x','40');
  });
}

test('Laboratorio, caso UNSAT y exposición',async ({page},info)=>{
  await open(page);
  await page.getByRole('button',{name:/LABORATORIO/}).click();
  await expect(page.locator('#lab-results')).toContainText('DPLL');
  await page.screenshot({path:info.outputPath('laboratorio.png')});
  await page.locator('#lab-unsat').click();
  await expect(page.locator('#lab-results')).toContainText('UNSAT');
  await page.locator('#lab-close').click();
  await page.keyboard.press('p');
  await page.locator('#lab-world2').click();
  await page.locator('#lab-apply').click();
  await page.screenshot({path:info.outputPath('exposicion.png')});
  await page.locator('#lab-play').click();
  await expect(page.locator('#game')).toHaveAttribute('data-values','-----');
});

test('Campaña por teclado desde el inicio hasta la segunda bandera',async ({page},info)=>{
  test.setTimeout(160000);
  const errors:string[]=[];
  page.on('console',message=>{ if(message.type()==='error') errors.push(message.text()); });
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{ if(response.status()>=400) errors.push(response.url()); });
  await open(page);
  await page.evaluate(routes=>{
    const pressed = new Set<string>();
    const keys = {left:'ArrowLeft',right:'ArrowRight',run:'KeyX',down:'ArrowDown',jump:'Space'};
    window.addEventListener('sat3:step',event=>{
      const {index,frame} = (event as CustomEvent<{index:0|1;frame:number}>).detail;
      if (!frame) pressed.clear();
      const input=routes[index][frame];
      if (!input) return;
      for (const name of Object.keys(keys) as (keyof typeof keys)[]) {
        const code=keys[name];
        if (pressed.has(code)===input[name]) continue;
        if (input[name]) pressed.add(code);
        else pressed.delete(code);
        window.dispatchEvent(new KeyboardEvent(input[name]?'keydown':'keyup',{code,bubbles:true}));
      }
    });
  },[route(0),route(1)]);
  await page.keyboard.press('Enter');
  const game=page.locator('#game');
  for(const [index,frames] of [[1,[2,180,545,705,1339]],[2,[2,75,620,1540,1650]]] as const) {
    await expect(game).toHaveAttribute('data-world',String(index),{timeout:15000});
    for(const frame of frames) {
      await expect.poll(async()=>Number(await game.getAttribute('data-frame')),{timeout:35000}).toBeGreaterThanOrEqual(frame);
      await page.screenshot({path:info.outputPath('mundo-'+index+'-'+frame+'.png')});
    }
    await expect(game).toHaveAttribute('data-gates',index===1?'3':'8');
    await expect(game).toHaveAttribute('data-state','cleared');
  }
  await expect(game).toHaveAttribute('data-state','finished',{timeout:10000});
  expect(errors).toEqual([]);
});
