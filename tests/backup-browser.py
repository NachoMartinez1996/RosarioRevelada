from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
import json
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(args=['--no-sandbox'])
  ctx=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True,service_workers='block')
  ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith('data:') else route.abort())
  page=ctx.new_page()
  page.goto(base)
  expect(page.locator('#pwa-dock')).to_be_visible()
  assert page.locator('#pwa-dock').evaluate('e=>getComputedStyle(e).position')=='fixed'
  expect(page.locator('#pwa-settings-open')).to_be_visible()
  page.locator('#pwa-settings-open').click()
  expect(page.locator('#pwa-settings-menu[open]')).to_be_visible()
  page.locator('#pwa-settings-close').click()
  assert abs(page.locator('.rr-camera-dock').evaluate('e=>e.getBoundingClientRect().bottom')-page.locator('#pwa-dock').evaluate('e=>e.getBoundingClientRect().top'))<2
  page.locator('#share').click()
  expect(page.locator('#dialog[open]')).to_be_visible()
  page.locator('#dialogOK').click()
  page.locator('#backup').evaluate("e=>e.closest('details').open=true")
  expect(page.locator('#storageStatus')).to_contain_text('Rosario Revelada',timeout=20000)
  photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg=='
  record={'id':'test-photo','date':1797120000000,'photo':photo,'title':'Foto ficticia','notes':'Nota ficticia','address':'Domicilio ficticio','category':'Arquitectura','geo':{'lat':-32.95,'lon':-60.66,'source':'import'}}
  def upload(records):
   page.locator('#backupFile').set_input_files({'name':'test.json','mimeType':'application/json','buffer':json.dumps({'format':'rosario-revelada','version':1,'records':records}).encode()})
  def export():
   with page.expect_download() as info:
    page.locator('#backup').click()
   return json.loads(info.value.path().read_text())['records']
  upload([record])
  page.locator('#dialogCancel').click()
  assert export()==[]
  upload([record,{'id':'invalid'}])
  expect(page.locator('#toast')).to_contain_text('Registro inválido')
  assert export()==[]
  upload([record])
  page.locator('#dialogOK').click()
  expect(page.locator('#toast')).to_contain_text('1 fotografías importadas')
  rows=export()
  assert len(rows)==1 and rows[0]['photo']==photo and rows[0]['notes']=='Nota ficticia' and rows[0]['geo']['lat']==-32.95,rows
  upload([dict(record,title='No sobrescribir')])
  page.locator('#dialogOK').click()
  expect(page.locator('#toast')).to_contain_text('0 fotografías importadas')
  page.reload()
  page.locator('#backup').evaluate("e=>e.closest('details').open=true")
  expect(page.locator('#storageStatus')).to_contain_text('Rosario Revelada',timeout=20000)
  assert export()[0]['title']=='Foto ficticia'
  browser.close()
finally:
 server.shutdown()
print('OK: fotografía, metadatos, cancelación, rechazo, deduplicación y persistencia.')
