from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as driver:
    browser=driver.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h in [(320,640),(390,844),(1440,900)]:
        for src in sys.argv[1:]:
            kwargs = {'user_agent':'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/130.0.0.0 Mobile Safari/537.36'} if w<500 else {}
            page=browser.new_page(viewport=dict(width=w,height=h),**kwargs)
            errors=[]
            page.on("pageerror",lambda err:errors.append(str(err)))
            page.goto('https://box-hibi.github.io/'+('android/' if src=='public-site/android' else 'Nextbox/'))
            page.evaluate('document.fonts.ready')
            assert page.evaluate('document.documentElement.scrollWidth')<=w
            if src=='public-site/android':
                assert page.locator('a[download="Nextbox.apk"]').count()==2
                assert page.locator('a[download]').first.is_visible()
                for i in range(2):
                    assert page.locator("a[download]").nth(i).get_attribute("href")=='https://github.com/Box-Hibi/box-hibi.github.io/releases/download/v2.1.1/Nextbox.apk'
                call=page.locator('#openNextbox')
                if w<500:
                    assert 'Abrir Nextbox' in call.inner_text()
                    assert 'intent://launch#Intent;scheme=nextbox;package=io.github.boxhibi.nyxbox;' in call.get_attribute("href")
                    page.goto('https://box-hibi.github.io/android/#ediciones')
                    page.wait_for_selector('#ediciones[open]')
                else:
                    assert call.get_attribute('href')=='#funciones'
                page.locator('#pair').click()
                assert page.locator('dialog[open]').count()==1
                page.locator('#done').click()
                page.locator('#forward').click()
                assert '02' in page.locator('#count').inner_text()
                assert page.locator('a[href="https://box-hibi.github.io/Nextbox/"]').count()
            else:
                assert page.locator('a.direct[href$="/windows-0.21.2/Nextbox-Setup.exe"]').count()==5
                assert page.locator('a[href$="/windows-0.21.2/Nextbox-Portable.exe"]').count()==1
                page.locator('[data-open="pair"]').click()
                assert page.locator('#pair[open]').count()==1
            assert not errors,errors
            print('PASS',w,src)
            page.close()
    browser.close()
