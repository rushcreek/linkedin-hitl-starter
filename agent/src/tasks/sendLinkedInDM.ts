import { chromium } from 'playwright';

export async function sendLinkedInDM({
  profileUrl,
  text,
  userDataDir,
  onProgress,
  onAwaitApproval,
}: {
  profileUrl: string;
  text: string;
  userDataDir: string;
  onProgress: (b64: string) => Promise<void>;
  onAwaitApproval: (b64: string) => Promise<string | undefined>;
}) {
  const browser = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    viewport: { width: 1366, height: 800 },
  });
  const page = await browser.newPage();

  try {
    await page.goto(profileUrl, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);

    if (page.url().includes('/login') || page.url().includes('/checkpoint')) {
      const b64 = (await page.screenshot({ type: 'png', fullPage: true })).toString('base64');
      await onAwaitApproval(b64);
      await page.waitForTimeout(2000);
    }

    const messageButton = page.getByRole('button', { name: 'Message' });
    await messageButton.first().click({ timeout: 10000 }).catch(()=>{});

    if (await page.locator('[role="dialog"]').count() === 0) {
      const moreBtn = page.getByRole('button', { name: 'More' });
      if (await moreBtn.count()) {
        await moreBtn.first().click();
        await page.locator('div[role="menuitem"]:has-text("Message")').first().click();
      }
    }

    await page.waitForSelector('[role="dialog"]', { timeout: 10000 });
    const dialog = page.locator('[role="dialog"]').first();

    const editor = dialog.locator('[contenteditable="true"]');
    await editor.click();
    await editor.fill('');
    await editor.type(text, { delay: 20 + Math.floor(Math.random()*40) });

    const previewB64 = (await page.screenshot({ type: 'png' })).toString('base64');
    const edited = await onAwaitApproval(previewB64);

    const finalText = edited ?? text;
    if (edited && edited !== text) {
      await editor.click();
      await editor.press('Control+A');
      await editor.type(finalText, { delay: 20 + Math.floor(Math.random()*40) });
    }

    const sendBtn = dialog.getByRole('button', { name: 'Send' });
    await sendBtn.click({ timeout: 10000 });

    const sentB64 = (await page.screenshot({ type: 'png' })).toString('base64');
    await onProgress(sentB64);
  } finally {
    await page.waitForTimeout(1000);
    await page.close();
    await browser.close();
  }
}