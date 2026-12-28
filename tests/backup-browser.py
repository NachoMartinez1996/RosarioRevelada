from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
import json,base64,io,zipfile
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
  # Automatic independent download after camera save. Use a fictitious PNG.
  page.evaluate("localStorage.setItem('rr-auto-gps','off')")
  raw=base64.b64decode(photo.split(',',1)[1])
  page.locator('#cameraFile').set_input_files({'name':'camera.png','mimeType':'image/png','buffer':raw})
  expect(page.locator('#quickSave')).to_be_enabled()
  with page.expect_download() as auto:
   page.locator('#quickSave').click()
  assert auto.value.suggested_filename.endswith('.png')
  assert auto.value.path().read_bytes()==raw
  expect(page.locator('#count')).to_have_text('2 fotografías registradas')
  page.locator('#backupZip').evaluate("e=>e.closest('details').open=true")
  def zipped(partial=False):
   page.locator('#backupZip').click()
   with page.expect_download() as info:
    page.locator('#dialogOK').click()
   path=info.value.path()
   assert ('INCOMPLETA' in info.value.suggested_filename)==partial
   content=path.read_bytes()
   with zipfile.ZipFile(io.BytesIO(content)) as z:
    assert z.testzip() is None
    manifest=json.loads(z.read('coleccion.json'))
    assert manifest['incomplete']==partial
    for row in manifest['records']:
     assert z.read(row['photoFile'])==raw
   return content,manifest
  full,manifest=zipped()
  assert len(manifest['records'])==2 and manifest['expectedCount']==2
  # Simulate loss of one record in fictitious browser data; the remembered count remains.
  page.evaluate('''async()=>new Promise((resolve,reject)=>{const q=indexedDB.open('rosario-revelada',1);q.onsuccess=()=>{const db=q.result,t=db.transaction('records','readwrite');t.objectStore('records').delete('test-photo');t.oncomplete=()=>{db.close();resolve()};t.onerror=()=>reject(t.error)};q.onerror=()=>reject(q.error)})''')
  page.reload()
  expect(page.locator('#count')).to_have_text('Colección incompleta: 1 de 2 fotografías esperadas')
  page.locator('#backupZip').evaluate("e=>e.closest('details').open=true")
  page.locator('#backup').click()
  expect(page.locator('#toast')).to_contain_text('colección incompleta')
  partial,manifest=zipped(True)
  assert len(manifest['records'])==1 and manifest['expectedCount']==2
  expect(page.locator('#count')).to_have_text('Colección incompleta: 1 de 2 fotografías esperadas')
  # Restore partial ZIP on a fresh profile; then restore full ZIP without replacing one.
  fresh=browser.new_context(viewport={'width':390,'height':844},accept_downloads=True,service_workers='block')
  fresh.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith('data:') else route.abort())
  other=fresh.new_page()
  other.goto(base)
  other.locator('#backupZip').evaluate("e=>e.closest('details').open=true")
  expect(other.locator('#storageStatus')).to_contain_text('Rosario Revelada',timeout=20000)
  def restore_zip(content):
   other.locator('#zipFile').set_input_files({'name':'restore.zip','mimeType':'application/zip','buffer':content})
   other.locator('#dialogOK').click()
  restore_zip(partial)
  expect(other.locator('#count')).to_have_text('Colección incompleta: 1 de 2 fotografías esperadas')
  restore_zip(full)
  expect(other.locator('#count')).to_have_text('2 fotografías registradas')
  with other.expect_download() as single:
   other.get_by_role('button',name='Descargar original',exact=True).first.click()
  assert single.value.path().read_bytes()==raw
  other.locator('#backupZip').evaluate("e=>e.closest('details').open=true")
  other.locator('#zipFile').set_input_files({'name':'bad.zip','mimeType':'application/zip','buffer':full[:-4]})
  expect(other.locator('#archiveStatus')).to_contain_text('ZIP')
  assert other.locator('#count').inner_text()=='2 fotografías registradas'
  # Opt out survives reload; manually downloading is still supported.
  other.locator('#pwa-settings-open').click()
  other.locator('#autoOriginal').uncheck()
  other.locator('#pwa-settings-close').click()
  other.reload()
  other.locator('#pwa-settings-open').click()
  expect(other.locator('#autoOriginal')).not_to_be_checked()
  other.locator('#pwa-settings-close').click()
  browser.close()
finally:
 server.shutdown()
print('OK: fotografía, metadatos, cancelación, rechazo, deduplicación y persistencia.')
